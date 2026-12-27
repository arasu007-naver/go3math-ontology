import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Semaphore } from "../../e2c/semaphore.ts";
import { subjectPrefixes, unitInPrefixes } from "../../e2c/subjectMap.ts";
import { refreshKgCache } from "../../../../scripts/lib/refreshKgCache.mjs";
import { SKIP_LABELS, runApply, type SkipReason } from "../apply.ts";
import { createClaudeExtractor } from "../adapters/claude.ts";
import { createGeminiExtractor } from "../adapters/gemini.ts";
import { createJevAdapter } from "../adapters/jev.ts";
import { createClaudeBatch, createGeminiBatch } from "../adapters/batch.ts";
import { prefillBatch, type BatchState } from "../batchRun.ts";
import { pickCandidates } from "../candidates.ts";
import { jobKind, type CliOpts } from "../cli.ts";
import { estimateCost, estimateInputTokens } from "../cost.ts";
import { buildProblemInput, candidateSetHash } from "../input.ts";
import { createLogger } from "../mask.ts";
import { memoryStore, readThroughStore } from "../memoryStore.ts";
import { EXTRACT_SYSTEM, PROMPT_VERSIONS, optionsBlock, problemBlock } from "../prompt.ts";
import { renderReport } from "../report.ts";
import { runJob, type JobCounters, type RunCtx } from "../runner.ts";
import type { ExtractorAdapter, JevAdapter } from "../types.ts";
import { applySchemaReady, pgApplyBackend } from "./apply.ts";
import { closeAll, kgPool } from "./db.ts";
import { loadConceptPool, saveOrderSnapshot, type ConceptPool } from "./kg.ts";
import { getApplySources, getRawProblems, listProblemIds } from "./legacy.ts";
import { reportData } from "./report.ts";
import {
  cachedExtractCalls, createJob, embedder, idsByStatus, loadConfig, memoizeTexts, pgStore, pilotIds, saveBatchState, updateJob, type P2cConfig,
} from "./store.ts";

const log = createLogger();
const REPORTS = path.resolve(process.cwd(), "reports");
const today = () => new Date().toISOString().slice(0, 10);
const conc = (name: string) => Number(process.env[`P2C_CONCURRENCY_${name}`]) || 4;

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
  else ids = await listProblemIds({ subject: o.subject, year: o.year });
  ids = [...new Set(ids)].sort((a, b) => a - b);
  return o.limit ? ids.slice(0, o.limit) : ids;
}

const poolSizeFor = (subject: string | undefined, pool: ConceptPool, cfg: P2cConfig) => {
  const pre = subjectPrefixes(subject ?? null, cfg.subject_map);
  const n = pre ? pool.rows.filter((r) => unitInPrefixes(r.unitId, pre)).length : 0;
  return Math.min(n || pool.rows.length, cfg.max_candidates);
};

// 비용 추정(§13): 문제·해답 글자 수 + 후보 수 × 토큰 + 시스템 300
async function estimate(o: CliOpts, ids: number[], pool: ConceptPool, cfg: P2cConfig) {
  let chars = 0, cands = 0, n = 0, skipped = 0;
  const sizes = new Map<number, number>();
  for (let i = 0; i < ids.length; i += 500) {
    for (const raw of await getRawProblems(ids.slice(i, i + 500))) {
      const { input, skip } = buildProblemInput(raw);
      if (skip) {
        skipped++;
        continue;
      }
      n++;
      chars += input.problemText.length + input.steps.join("\n").length;
      const k = poolSizeFor(input.meta.subject, pool, cfg);
      cands += k;
      sizes.set(k, (sizes.get(k) ?? 0) + 1);
    }
  }
  const avgInput = n ? Math.round(estimateInputTokens(chars / n, cands / n)) : 0;
  const cachedCalls = await cachedExtractCalls(kgPool(o.env), ids);
  const est = estimateCost({ problems: n, avgInputTokens: avgInput, cachedCalls, pricing: cfg.pricing });
  const estBatch = estimateCost({ problems: n, avgInputTokens: avgInput, cachedCalls, pricing: cfg.pricing, batch: true });
  return { targets: n, skipped, avgInput, sizes, cachedCalls, est, estBatch };
}

function printEstimate(e: Awaited<ReturnType<typeof estimate>>, budget: number | null, batch: boolean) {
  console.log(`대상 ${e.targets}문항 (입력 부족 제외 ${e.skipped}) / 문제당 입력 약 ${e.avgInput}토큰, 출력 Gemini 800·Claude 350토큰 가정(파일럿 실측) / 기존 성공 호출 ${e.cachedCalls}건 재사용`);
  console.log(`후보 크기 분포: ${[...e.sizes.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}개 ${v}문항`).join(", ")}`);
  for (const [label, x] of [["realtime", e.est], ["batch", e.estBatch]] as const)
    console.log(`예상 비용 ${label}(불일치율 30% 가정): Gemini $${x.byModel.gemini.toFixed(2)} + Claude $${x.byModel.claude.toFixed(2)} + JEV $${x.byModel.jev.toFixed(4)} = $${x.total.toFixed(2)}`);
  const total = batch ? e.estBatch.total : e.est.total;
  if (budget != null) console.log(`예산 $${budget} → ${batch ? "batch" : "realtime"} 기준 ${total > budget ? "초과(실행 거부)" : "범위 안"}`);
}

function limited<T extends ExtractorAdapter>(a: T, n: number): T {
  const s = new Semaphore(n);
  return { ...a, extract: (i, sig) => s.run(() => a.extract(i, sig)) };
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

async function applyCommand(o: CliOpts): Promise<number> {
  const client = await kgPool(o.env).connect();
  try {
    if (!(await applySchemaReady(client))) {
      console.error("이 DB 에 kg.problems 계열 테이블이 없어 apply 를 거부합니다. 먼저 db/problems-schema.sql 을 적용하세요(dev: npm run db:setup-problems).");
      return 3;
    }
    let ids = o.ids.length ? o.ids : undefined;
    if (o.subject || o.year) {
      const match = new Set(await listProblemIds({ subject: o.subject, year: o.year }));
      ids = (ids ?? [...match]).filter((id) => match.has(id));
    }
    const s = await runApply(pgApplyBackend(client, getApplySources, `p2c:${os.userInfo().username}`), { write: o.write, ids, limit: o.limit }).finally(async () => {
      if (o.write) await refreshKgCache(); // 묶음마다 커밋하므로 중간에 실패해도 비운다
    });
    console.log(`${s.dryRun ? "dry-run(KG 에 쓰지 않았습니다)" : "반영 완료"}: 대상 ${s.targets}문항 / 새 문제 ${s.created} / 개념 연결 추가 ${s.edgesInserted}, 비활성화 ${s.edgesDeactivated}, 변경 없음 ${s.unchanged} / applied ${s.applied}`);
    for (const [reason, list] of Object.entries(s.skipped)) console.log(`  건너뜀 - ${SKIP_LABELS[reason as SkipReason]} ${list.length}문항: ${list.slice(0, 20).join(", ")}${list.length > 20 ? " …" : ""}`);
    if (s.dryRun) console.log("실제 반영: npm run p2c -- apply --write  (운영은 --env prod --write --confirm-prod)");
    else if (s.applied && o.env === "prod") console.log("캐시는 이 환경의 REDIS_* 설정이 가리키는 곳만 비웠습니다. 운영 Redis 가 다르면 운영 화면의 Cache KG 로 갱신하세요.");
    return 0;
  } finally {
    client.release();
  }
}

async function dispatch(o: CliOpts): Promise<number> {
  if (o.command === "apply") return applyCommand(o);
  const db = kgPool(o.env);
  const cfg = await loadConfig(db);

  if (o.command === "report") {
    const pool = await loadConceptPool(db);
    const data = await reportData(db, o.run!, pool.missing);
    const file = writeReport(`p2c-${data.job.kind}-${today()}.md`, renderReport(data));
    console.log(`리포트: ${file}`);
    return 0;
  }

  const pool = await loadConceptPool(db);
  if (pool.missing.length) log.info(`순서 필드 누락 개념 ${pool.missing.length}개: ${pool.missing.slice(0, 20).join(", ")}`);

  // 재개: 같은 job 의 cursor 다음부터(Batch 모드면 진행 중인 batch 를 다시 기다린다)
  let resumeJob: { id: string; cursor: number | null; cost: number; batchState: BatchState | null } | null = null;
  if (o.resume) {
    const j = (await db.query(`SELECT * FROM p2c.job_run WHERE id = $1`, [o.resume])).rows[0];
    if (!j) throw new Error(`job_run 이 없습니다: ${o.resume}`);
    const scope = j.scope as { scope: CliOpts["scope"]; ids: number[]; subject?: string; year?: number; limit?: number };
    Object.assign(o, { scope: scope.scope, ids: scope.ids ?? [], subject: scope.subject, year: scope.year, limit: scope.limit });
    resumeJob = { id: j.id, cursor: j.cursor_problem_id == null ? null : Number(j.cursor_problem_id), cost: Number(j.cost_usd), batchState: j.batch_state ?? null };
    if (j.mode === "batch") o.batch = true;
  }
  let ids = await targetIds(o);
  if (resumeJob?.cursor != null) ids = ids.filter((x) => x > resumeJob!.cursor!);

  if (o.command === "plan") {
    printEstimate(await estimate(o, ids, pool, cfg), o.budgetUsd, o.batch);
    return 0;
  }

  const readOnlyEmbed = !o.callModels;
  // 개념 후보 벡터는 메모리에 한 번만 두고, 문제 로드는 동시 수를 제한한다(임베딩 API·DB, 2026-11-29 OOM)
  const embed = memoizeTexts(embedder(db, readOnlyEmbed), new Set(pool.rows.map((r) => r.text)));
  const loadSem = new Semaphore(Number(process.env.P2C_LOAD_CONCURRENCY) || 8);
  const load = async (batch: number[]) =>
    Promise.all(
      (await getRawProblems(batch)).map((raw) =>
        loadSem.run(async () => {
          const prep = buildProblemInput(raw);
          const cand = prep.skip ? null : await pickCandidates(prep.input, pool.rows, { subjectMap: cfg.subject_map, max: cfg.max_candidates }, embed);
          return { prep, cand };
        })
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
          problemId: prep.input.problemId, skip: prep.skip, candidateSetHash: cand ? candidateSetHash(cand.candidates) : null,
          candidates: cand?.candidates.length ?? 0, poolSize: cand?.poolSize ?? 0, embedded: cand?.embedded ?? null, fallback: cand?.fallback ?? null,
          promptVersion: PROMPT_VERSIONS.extract, system: EXTRACT_SYSTEM, options: cand ? optionsBlock(cand.candidates) : null, problem: problemBlock(prep.input),
        }));
      }
    }
    const file = writeReport(`p2c-prompts-${o.command}-${today()}.jsonl`, lines.join("\n") + "\n");
    console.log(`dry-run: ${ids.length}문항 프롬프트 → ${file}`);
    if (noEmbed) console.log(`  임베딩 캐시가 없어 후보를 범위 전체로 둔 문항 ${noEmbed}개(--call-models 실행 때는 임베딩 상위 ${cfg.max_candidates}개)`);
    return 0;
  }

  const e = await estimate(o, ids, pool, cfg);
  printEstimate(e, o.budgetUsd, o.batch);
  if (o.budgetUsd != null && (o.batch ? e.estBatch : e.est).total > o.budgetUsd && !resumeJob) {
    console.error("예상 비용이 예산을 넘어 시작하지 않습니다(P2C_BUDGET_USD / --budget).");
    return 4;
  }

  const extractors = {
    gemini: limited(createGeminiExtractor(), conc("GEMINI")),
    claude: limited(createClaudeExtractor(), conc("CLAUDE")),
  };
  const jev = o.skipJev ? null : limitedJev(createJevAdapter(), conc("JEV"));
  const modelVersions = { gemini: extractors.gemini.model, claude: extractors.claude.model, jev: jev?.model ?? null };
  const store = o.write ? pgStore(db) : readThroughStore(pgStore(db));
  const snapshot = o.write ? await saveOrderSnapshot(db, pool) : null;
  const scope = { scope: o.scope, ids: o.scope === "ids" ? o.ids : undefined, subject: o.subject, year: o.year, limit: o.limit };
  const jobId = o.write
    ? resumeJob?.id ?? (await createJob(db, {
        mode: o.batch ? "batch" : "realtime", kind: jobKind(o), env: o.env, dryRun: false, callModels: true, scope, promptVersions: PROMPT_VERSIONS, modelVersions,
        total: ids.length, orderSnapshotId: snapshot, createdBy: os.userInfo().username,
      }))
    : null;
  if (jobId && resumeJob) await db.query(`UPDATE p2c.job_run SET status='running', order_snapshot_id=$2 WHERE id=$1`, [jobId, snapshot]);

  const ctx: RunCtx = {
    jobRunId: jobId, store, extractors, jev, order: pool.order, unitOf: pool.unitOf, textOf: (id) => pool.text.get(id) ?? id,
    orderSnapshotId: snapshot, pricing: cfg.pricing, cfg: { jevMinConfidence: cfg.jev_min_confidence, maxProblemRetries: cfg.max_problem_retries },
  };
  let stop = false;
  process.once("SIGINT", () => {
    stop = true;
    log.info("중단 요청: 현재 묶음을 끝내고 멈춥니다(--resume 으로 재개).");
  });
  const chunk = o.batch ? Number(process.env.P2C_BATCH_SIZE) || 500 : Math.max(conc("GEMINI"), conc("CLAUDE"));
  const batchers = o.batch ? { gemini: createGeminiBatch(), claude: createClaudeBatch() } : null;
  let batchState: BatchState | null = resumeJob?.batchState ?? null;
  const t0 = Date.now();
  const res = await runJob(ctx, ids, {
    load,
    async progress(c: JobCounters, cursor) {
      log.info(`${c.processed}/${c.total} 처리, 일치 ${c.autoConfirmed}, JEV ${c.jevCalls}, 사람 확인 ${c.humanReview}, 재시도 대기 ${c.failed}, $${c.costUsd.toFixed(4)} (${Math.round((Date.now() - t0) / 1000)}s)`);
      if (jobId) await updateJob(db, jobId, c, cursor);
    },
    shouldStop: async () => stop,
    prefill: batchers
      ? async (loaded) => {
          const r = await prefillBatch(ctx, loaded, batchers, {
            state: batchState,
            async saveState(st) {
              batchState = st;
              if (jobId) await saveBatchState(db, jobId, st);
            },
            shouldStop: async () => stop,
            pollMs: Number(process.env.P2C_BATCH_POLL_MS) || 30_000,
            log: (m) => log.info(m),
          });
          return { costUsd: r.costUsd, stopped: r.stopped };
        }
      : undefined,
  }, { chunk, budgetUsd: o.budgetUsd, startCost: resumeJob?.cost });
  const status = res.status === "cancelled" ? "paused" : res.status;
  if (jobId) {
    await updateJob(db, jobId, res.counters, null, status);
    const file = writeReport(`p2c-${jobKind(o)}-${today()}.md`, renderReport(await reportData(db, jobId, pool.missing)));
    console.log(`job ${jobId} ${status}. 리포트: ${file}`);
    if (status === "paused") console.log(`재개: npm run p2c -- run --resume ${jobId} --call-models --write`);
  } else {
    const mem = (store as ReturnType<typeof readThroughStore>).mem ?? memoryStore();
    const file = writeReport(`p2c-results-${jobKind(o)}-${today()}.jsonl`, [...mem.results.values()].map((r) => JSON.stringify(r)).join("\n") + "\n");
    const callsFile = writeReport(`p2c-calls-${jobKind(o)}-${today()}.jsonl`, mem.calls.map((c) => JSON.stringify({ ...c, rawResponse: undefined })).join("\n") + "\n");
    console.log(`${status}: DB 에 쓰지 않았습니다(--write 없음). 결과 → ${file}, 호출 → ${callsFile}`);
  }
  return 0;
}
