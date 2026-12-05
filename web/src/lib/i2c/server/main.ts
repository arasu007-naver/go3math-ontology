import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Semaphore } from "../../e2c/semaphore.ts";
import { createClaudeBinder } from "../adapters/claude.ts";
import { createGeminiBinder } from "../adapters/gemini.ts";
import { createJevAdapter } from "../adapters/jev.ts";
import type { JevAdapter } from "../adapters/types.ts";
import { runApply } from "../apply.ts";
import { pickCandidates } from "../candidates.ts";
import { jobKind, type CliOpts } from "../cli.ts";
import { estimateCost, estimateInputTokens } from "../../p2c/cost.ts";
import { bundleText, candidateSetHash } from "../input.ts";
import { createLogger } from "../../p2c/mask.ts";
import { memoryStore, readThroughStore } from "../memoryStore.ts";
import { BIND_SYSTEM, PROMPT_VERSIONS, optionsBlock, itemBlock } from "../prompt.ts";
import { renderBias, renderReport } from "../report.ts";
import { runJob, type JobCounters, type RunCtx } from "../runner.ts";
import type { BindAdapter } from "../types.ts";
import { closeAll, kgPool } from "./db.ts";
import { loadConceptPool, saveOrderSnapshot, type ConceptPool } from "./kg.ts";
import { biasData, reportData } from "./report.ts";
import {
  cachedBindCalls, createJob, embedder, getRawBundles, idsByStatus, listIndexIds, loadConfig, memoizeTexts, pgEdgeBackend, pgStore, pilotIds, prepareAll, updateJob, type I2cConfig,
} from "./store.ts";
import { I2C } from "../schema-names.ts";

const log = createLogger(undefined, !!process.env.I2C_DEBUG);
const REPORTS = path.resolve(process.cwd(), "reports");
const today = () => new Date().toISOString().slice(0, 10);
const conc = (name: string) => Number(process.env[`I2C_CONCURRENCY_${name}`] || process.env[`P2C_CONCURRENCY_${name}`]) || 4;

function writeReport(name: string, body: string): string {
  fs.mkdirSync(REPORTS, { recursive: true });
  const file = path.join(REPORTS, name);
  fs.writeFileSync(file, body);
  return file;
}

async function targetIds(o: CliOpts): Promise<number[]> {
  const db = kgPool(o.env);
  let ids: number[];
  if (o.command === "retry-pending") ids = await idsByStatus(db, "pending");
  else if (o.command === "judge") ids = await idsByStatus(db, "needs_review");
  else if (o.scope === "pilot") ids = await pilotIds(db);
  else if (o.scope === "ids") ids = o.ids;
  else ids = await listIndexIds(db, { scope: o.scope === "all" ? "all" : "bundled", book: o.book, domain: o.domain });
  ids = [...new Set(ids)].sort((a, b) => a - b);
  return o.limit ? ids.slice(0, o.limit) : ids;
}

// 비용 추정(§13): 묶음 글자 수 + 후보 수 × 토큰 + 시스템 300. 불일치율 초깃값은 p2c 실측 23%.
async function estimate(o: CliOpts, ids: number[], pool: ConceptPool, cfg: I2cConfig) {
  const db = kgPool(o.env);
  let chars = 0, n = 0, skipped = 0, incomplete = 0, truncated = 0;
  for (let i = 0; i < ids.length; i += 500) {
    for (const { input, skip } of prepareAll(await getRawBundles(db, ids.slice(i, i + 500)))) {
      if (skip) {
        skipped++;
        continue;
      }
      n++;
      chars += bundleText(input).length;
      if (input.bundleIncomplete) incomplete++;
      if (input.truncated) truncated++;
    }
  }
  const cands = Math.min(pool.rows.length, cfg.max_candidates);
  const avgInput = n ? Math.round(estimateInputTokens(chars / n, cands)) : 0;
  const cachedCalls = await cachedBindCalls(db, ids);
  const est = estimateCost({ problems: n, avgInputTokens: avgInput, cachedCalls, pricing: cfg.pricing, disagreeRate: 0.23 });
  return { targets: n, skipped, incomplete, truncated, avgInput, cands, pool: pool.rows.length, cachedCalls, est };
}

function printEstimate(e: Awaited<ReturnType<typeof estimate>>, budget: number | null) {
  console.log(`대상 ${e.targets}건 (용어 없음 제외 ${e.skipped}) / 묶음 불완비 ${e.incomplete}건, 잘림 ${e.truncated}건`);
  console.log(`후보 ${e.pool}개 중 색인당 ${e.cands}개 / 색인당 입력 약 ${e.avgInput}토큰 / 기존 성공 호출 ${e.cachedCalls}건 재사용`);
  console.log(`예상 비용(불일치율 23% 가정): Gemini $${e.est.byModel.gemini.toFixed(2)} + Claude $${e.est.byModel.claude.toFixed(2)} + JEV $${e.est.byModel.jev.toFixed(4)} = $${e.est.total.toFixed(2)}`);
  if (budget != null) console.log(`예산 $${budget} → ${e.est.total > budget ? "초과(실행 거부)" : "범위 안"}`);
}

function limited<T extends BindAdapter>(a: T, n: number): T {
  const s = new Semaphore(n);
  return { ...a, bind: (i, sig) => s.run(() => a.bind(i, sig)) };
}
function limitedJev(a: JevAdapter, n: number): JevAdapter {
  const s = new Semaphore(n);
  return { ...a, choose: (i, sig) => s.run(() => a.choose(i, sig)) };
}

export async function main(o: CliOpts): Promise<number> {
  try {
    return await dispatch(o);
  } catch (e) {
    log.error(e instanceof Error ? e.stack ?? e.message : String(e));
    return 1;
  } finally {
    await closeAll();
  }
}

async function dispatch(o: CliOpts): Promise<number> {
  const db = kgPool(o.env);

  if (o.command === "p2c-bias") {
    const md = renderBias(await biasData(db));
    if (o.writeReport) console.log(`리포트: ${writeReport(`i2c-p2c-bias-${today()}.md`, md)}`);
    else console.log(md);
    return 0;
  }

  if (o.command === "apply") {
    const client = await db.connect();
    try {
      const sum = await runApply(pgEdgeBackend(client, { actor: `i2c:${os.userInfo().username}` }), { write: o.write });
      console.log(`${sum.dryRun ? "dry-run(엣지를 만들지 않았습니다)" : "반영 완료"}: 대상 ${sum.targets}건 / 변경 없음 ${sum.unchanged} / 바인딩 없음 ${sum.unbound} / 비활성화 ${sum.deactivated} / 추가 ${sum.inserted} / applied ${sum.applied}`);
      if (sum.dryRun) console.log("실제 반영: npm run i2c -- apply --write  (운영은 --env prod --write --confirm-prod)");
    } finally {
      client.release();
    }
    return 0;
  }

  const cfg = await loadConfig(db);

  if (o.command === "report") {
    const pool = await loadConceptPool(db);
    const data = await reportData(db, o.run!, pool.missing);
    console.log(`리포트: ${writeReport(`i2c-${data.job.kind}-${today()}.md`, renderReport(data))}`);
    return 0;
  }

  const pool = await loadConceptPool(db);
  if (pool.missing.length) log.info(`순서 필드 누락 개념 ${pool.missing.length}개: ${pool.missing.slice(0, 20).join(", ")}`);

  // 재개: 같은 job 의 cursor 다음부터(성공 호출은 멱등 캐시라 API 호출 없이 건너뛴다)
  let resumeJob: { id: string; cursor: number | null; cost: number } | null = null;
  if (o.resume) {
    const j = (await db.query(`SELECT * FROM ${I2C.jobRun} WHERE id = $1`, [o.resume])).rows[0];
    if (!j) throw new Error(`job_run 이 없습니다: ${o.resume}`);
    const scope = j.scope as { scope: CliOpts["scope"]; ids: number[]; book?: string; domain?: CliOpts["domain"]; limit?: number };
    Object.assign(o, { scope: scope.scope, ids: scope.ids ?? [], book: scope.book, domain: scope.domain, limit: scope.limit });
    resumeJob = { id: j.id, cursor: j.cursor_index_id == null ? null : Number(j.cursor_index_id), cost: Number(j.cost_usd) };
  }
  let ids = await targetIds(o);
  if (resumeJob?.cursor != null) ids = ids.filter((x) => x > resumeJob!.cursor!);

  if (o.command === "plan") {
    printEstimate(await estimate(o, ids, pool, cfg), o.budgetUsd);
    return 0;
  }
  if (o.batch) log.info("--batch: i2c 는 아직 Batch API 를 쓰지 않고 realtime 으로 처리합니다.");

  const embed = memoizeTexts(embedder(db, !o.callModels), new Set(pool.rows.map((r) => r.text)));
  const loadSem = new Semaphore(Number(process.env.I2C_LOAD_CONCURRENCY) || 8);
  const load = async (batch: number[]) =>
    Promise.all(
      prepareAll(await getRawBundles(db, batch)).map((prep) =>
        loadSem.run(async () => ({ prep, cand: prep.skip ? null : await pickCandidates(prep.input, pool.rows, { max: cfg.max_candidates }, embed) }))
      )
    );

  // 기본 dry-run: 프롬프트만 만들어 JSONL 로 남긴다(DB 쓰기 0건, API 호출 0건)
  if (!o.callModels) {
    const lines: string[] = [];
    let noEmbed = 0;
    for (let i = 0; i < ids.length; i += 200) {
      for (const { prep, cand } of await load(ids.slice(i, i + 200))) {
        if (cand && !cand.embedded) noEmbed++;
        lines.push(JSON.stringify({
          indexId: prep.input.indexId, skip: prep.skip, candidateSetHash: cand ? candidateSetHash(cand.candidates) : null, candidates: cand?.candidates.length ?? 0,
          poolSize: cand?.poolSize ?? 0, embedded: cand?.embedded ?? null, promptVersion: PROMPT_VERSIONS.bind, system: BIND_SYSTEM,
          options: cand ? optionsBlock(cand.candidates) : null, item: itemBlock(prep.input),
        }));
      }
    }
    const file = writeReport(`i2c-prompts-${o.command}-${today()}.jsonl`, lines.join("\n") + "\n");
    console.log(`dry-run: ${ids.length}건 프롬프트 → ${file}`);
    if (noEmbed) console.log(`  임베딩 캐시가 없어 후보를 전체로 둔 항목 ${noEmbed}개(--call-models 실행 때는 임베딩 상위 ${cfg.max_candidates}개)`);
    return 0;
  }

  const e = await estimate(o, ids, pool, cfg);
  printEstimate(e, o.budgetUsd);
  if (o.budgetUsd != null && e.est.total > o.budgetUsd && !resumeJob) {
    console.error("예상 비용이 예산을 넘어 시작하지 않습니다(I2C_BUDGET_USD / --budget).");
    return 4;
  }

  const binders = { gemini: limited(createGeminiBinder(), conc("GEMINI")), claude: limited(createClaudeBinder(), conc("CLAUDE")) };
  const jev = o.skipJev ? null : limitedJev(createJevAdapter(), conc("JEV"));
  const modelVersions = { gemini: binders.gemini.model, claude: binders.claude.model, jev: jev?.model ?? null };
  const store = o.write ? pgStore(db) : readThroughStore(pgStore(db));
  const snapshot = o.write ? await saveOrderSnapshot(db, pool) : null;
  const scope = { scope: o.scope, ids: o.scope === "ids" ? o.ids : undefined, book: o.book, domain: o.domain, limit: o.limit };
  const jobId = o.write
    ? resumeJob?.id ?? (await createJob(db, {
        mode: "realtime", kind: jobKind(o), env: o.env, dryRun: false, callModels: true, scope, promptVersions: PROMPT_VERSIONS, modelVersions,
        total: ids.length, orderSnapshotId: snapshot, createdBy: os.userInfo().username,
      }))
    : null;
  if (jobId && resumeJob) await db.query(`UPDATE ${I2C.jobRun} SET status='running', order_snapshot_id=$2 WHERE id=$1`, [jobId, snapshot]);

  const ctx: RunCtx = {
    jobRunId: jobId, store, binders, jev, order: pool.order, textOf: (id) => pool.text.get(id) ?? id, orderSnapshotId: snapshot, pricing: cfg.pricing,
    cfg: { jevMinConfidence: cfg.jev_min_confidence, maxIndexRetries: cfg.max_index_retries },
  };
  let stop = false;
  process.once("SIGINT", () => {
    stop = true;
    log.info("중단 요청: 현재 묶음을 끝내고 멈춥니다(--resume 으로 재개).");
  });
  const t0 = Date.now();
  const res = await runJob(ctx, ids, {
    load,
    async progress(c: JobCounters, cursor) {
      log.info(`${c.processed}/${c.total} 처리, 일치 ${c.autoConfirmed}, JEV ${c.jevCalls}, 사람 확인 ${c.humanReview}, 재시도 대기 ${c.failed}, $${c.costUsd.toFixed(4)} (${Math.round((Date.now() - t0) / 1000)}s)`);
      if (jobId) await updateJob(db, jobId, c, cursor);
    },
    shouldStop: async () => stop,
  }, { chunk: Math.max(conc("GEMINI"), conc("CLAUDE")), budgetUsd: o.budgetUsd, startCost: resumeJob?.cost });
  const status = res.status === "cancelled" ? "paused" : res.status;
  if (jobId) {
    await updateJob(db, jobId, res.counters, null, status);
    const file = writeReport(`i2c-${jobKind(o)}-${today()}.md`, renderReport(await reportData(db, jobId, pool.missing)));
    console.log(`job ${jobId} ${status}. 리포트: ${file}`);
    if (status === "paused") console.log(`재개: npm run i2c -- run --resume ${jobId} --call-models --write`);
  } else {
    const mem = (store as ReturnType<typeof readThroughStore>).mem ?? memoryStore();
    const file = writeReport(`i2c-results-${jobKind(o)}-${today()}.jsonl`, [...mem.results.values()].map((r) => JSON.stringify(r)).join("\n") + "\n");
    const callsFile = writeReport(`i2c-calls-${jobKind(o)}-${today()}.jsonl`, mem.calls.map((c) => JSON.stringify({ ...c, rawResponse: undefined })).join("\n") + "\n");
    console.log(`${status}: DB 에 쓰지 않았습니다(--write 없음). 결과 → ${file}, 호출 → ${callsFile}`);
  }
  return 0;
}
