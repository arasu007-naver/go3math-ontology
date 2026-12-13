import fs from "node:fs";
import path from "node:path";
import { closeAll, kgPool } from "../../p2c/server/db.ts";
import { buildBundle } from "../bundle.ts";
import { jobKind, type CliOpts } from "../cli.ts";
import { createLogger } from "../mask.ts";
import { readThroughStore } from "../memoryStore.ts";
import { BIBLE_PROMPT_VERSION, DEFAULT_BIBLE, sheetSpecs, validateBible, type Bible } from "../bible.ts";
import { loadBibleForRender, memoryBibleStore, runBible } from "../bibleRunner.ts";
import { pgBibleStore } from "./bibleStore.ts";
import { loadProvidedImages } from "./bibleImages.ts";
import { sharpRasterizer } from "../raster.ts";
import { outlineRequest, PROMPT_VERSIONS } from "../prompt.ts";
import { runCompose, runPublish, runRender, runScriptStage, type C2wStore, type Outcome, type RenderOutcome, type RunCtx } from "../runner.ts";
import { PANEL_RANGE } from "../validate.ts";
import { C2W } from "../schema-names.ts";
import { listConceptIds, loadRawConcept } from "./kg.ts";
import { imageModel, mockModels, textDetector, textModels } from "./models.ts";
import { memoryStorage, s3Storage } from "./s3.ts";
import { createJobRun, defaultConfig, finishJobRun, loadConfig, pgStore } from "./store.ts";

// npm run c2w -- <명령>. 기본 dry-run: 묶음·프롬프트만 reports/ 에 JSONL 로 남긴다(DB 쓰기 0, 모델 호출 0).
const log = createLogger();
const REPORTS = path.resolve(process.cwd(), "reports");
const today = () => new Date().toISOString().slice(0, 10);
// 파일럿(§20): 고등 개념에서 과목별로 고르게 10개. 확정 전까지는 앞에서부터.
const PILOT_SIZE = 10;

function writeReport(name: string, body: string): string {
  fs.mkdirSync(REPORTS, { recursive: true });
  const file = path.join(REPORTS, name);
  fs.writeFileSync(file, body);
  return file;
}

async function targets(o: CliOpts): Promise<number[]> {
  const db = kgPool(o.env);
  if (o.scope === "ids") return o.ids;
  if (o.scope === "unit") return listConceptIds(db, { unit: o.unit });
  const all = await listConceptIds(db, { highOnly: true }); // D14: 고등 개념
  return o.scope === "pilot" ? all.slice(0, PILOT_SIZE) : all;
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
  if (o.command === "bible") return bibleCommand(o);
  const db = kgPool(o.env);
  if (o.command === "report") {
    const j = (await db.query(`SELECT * FROM ${C2W.jobRun} WHERE id = $1`, [o.run])).rows[0];
    if (!j) throw new Error(`job_run 이 없습니다: ${o.run}`);
    const calls = await db.query(`SELECT stage, provider, count(*)::int n, sum(cost_usd)::float cost, count(*) FILTER (WHERE error IS NOT NULL)::int errors FROM ${C2W.modelCall} WHERE job_run_id = $1 GROUP BY 1, 2 ORDER BY 1, 2`, [o.run]);
    const body = [`# c2w ${j.kind} ${j.id}`, `- env ${j.env}, dry_run ${j.dry_run}, call_models ${j.call_models}, 상태 ${j.status}`, `- 대상 ${j.total}, 처리 ${j.processed}, 실패 ${j.failed}, 비용 $${Number(j.cost_usd).toFixed(4)}`, "", "| 단계 | 공급자 | 호출 | 오류 | 비용 |", "|---|---|---|---|---|",
      ...calls.rows.map((r) => `| ${r.stage} | ${r.provider} | ${r.n} | ${r.errors} | $${(r.cost ?? 0).toFixed(4)} |`)].join("\n");
    console.log(`리포트: ${writeReport(`c2w-${j.kind}-${today()}.md`, body + "\n")}`);
    return 0;
  }

  const ids = await targets(o);
  const cfg = await loadConfig(db);

  if (o.command === "plan") {
    let n = 0, skipped = 0, noIndex = 0, noProblem = 0, chars = 0;
    for (const id of ids) {
      const raw = await loadRawConcept(db, id, { withProblem: true });
      if (!raw) continue;
      const { bundle, skip } = buildBundle(raw);
      if (skip) skipped++;
      else n++;
      if (bundle.flags.includes("no_index_bundle")) noIndex++;
      if (bundle.flags.includes("no_problem")) noProblem++;
      chars += JSON.stringify(bundle).length;
    }
    const panels = Math.round((PANEL_RANGE.min + PANEL_RANGE.max) / 2);
    const image = n * panels * 0.0504;
    console.log(`대상 ${n}개 개념 (본문 없음 제외 ${skipped}) / 색인 묶음 없음 ${noIndex} / 대표 문제 없음 ${noProblem} / 묶음 평균 ${n ? Math.round(chars / (n + skipped)) : 0}자`);
    console.log(`예상 패널 ${n * panels}컷(개념당 ${panels}) / 이미지 출력 비용 약 $${image.toFixed(2)}(2K 장당 $0.0504, 재생성·텍스트·QA 별도, §16)`);
    return 0;
  }

  // 기본 dry-run: 묶음 + 개요 프롬프트만 JSONL 로(DB 쓰기 0, 모델 호출 0)
  if (!o.callModels && ["bundle", "script", "verify"].includes(o.command) && !o.write) {
    const lines: string[] = [];
    for (const id of ids) {
      const raw = await loadRawConcept(db, id);
      if (!raw) continue;
      const { bundle, skip } = buildBundle(raw);
      const req = outlineRequest(bundle);
      lines.push(JSON.stringify({ conceptId: id, skip, flags: bundle.flags, inputHash: bundle.inputHash, promptVersion: PROMPT_VERSIONS.outline, system: req.system, user: req.user }));
    }
    console.log(`dry-run ${lines.length}건: ${writeReport(`c2w-dryrun-${o.command}-${today()}.jsonl`, lines.join("\n") + "\n")}`);
    return 0;
  }

  const base = pgStore(db);
  const store: C2wStore = o.write ? base : readThroughStore(base);
  const jobRunId = o.write
    ? await createJobRun(db, { kind: jobKind(o), env: o.env, dryRun: false, callModels: o.callModels, scope: { scope: o.scope, ids: o.ids, unit: o.unit }, versions: { prompts: PROMPT_VERSIONS, mock: mockModels() }, total: ids.length, createdBy: "cli" })
    : null;
  const { writer, verifier } = textModels();
  // 렌더는 승인된 캐릭터 바이블의 시트를 참조로 넣는다(§9.1). 실제 이미지 호출인데 승인본이 없으면 시작하지 않는다.
  let bible: RunCtx["bible"] = undefined;
  if (o.command === "render" && o.callModels) {
    bible = (await loadBibleForRender(pgBibleStore(db), s3Storage())) ?? undefined;
    if (!bible && !mockModels()) {
      console.error("승인된 캐릭터 바이블이 없습니다. npm run c2w -- bible --call-models --write 로 시트를 만들고 /concept2webtoon/bible 에서 승인하세요.");
      return 2;
    }
    if (bible) console.log(`캐릭터 바이블 v${bible.version} (시트 ${bible.sheets?.length ?? 0}장)`);
  }
  // 합성·게시는 시트 바이트 없이 승인된 바이블 버전만 매니페스트·게시 행에 적는다
  const bibleVersion = o.command === "compose" || o.command === "qa" || o.command === "publish" ? (await pgBibleStore(db).approved())?.version : undefined;
  const ctx: RunCtx = {
    jobRunId, env: o.env, store, writer, verifier, image: o.callModels ? imageModel() : null, storage: o.write ? s3Storage() : memoryStorage(), rasterizer: sharpRasterizer(), pricing: cfg.pricing,
    budgetUsd: o.budgetUsd, spentUsd: 0, bible, bibleVersion,
    detectText: o.command === "render" && o.callModels ? textDetector() : null,
  };
  let processed = 0, failed = 0, cost = 0;
  let paused = false;
  for (const id of ids) {
    let r: Outcome;
    if (o.command === "bundle" || o.command === "script" || o.command === "verify") {
      const raw = await loadRawConcept(db, id);
      if (!raw) {
        log.info(`개념 없음: ${id}`);
        continue;
      }
      r = await runScriptStage(ctx, raw, { bundleOnly: o.command === "bundle" });
    } else if (o.command === "render") r = await runRender(ctx, id);
    else if (o.command === "compose" || o.command === "qa") r = await runCompose(ctx, id);
    else r = await runPublish(ctx, id, "cli");
    processed++;
    cost += r.costUsd;
    ctx.spentUsd = cost;
    if (r.status === "error" || r.refused) failed++;
    console.log(`${id}\t${r.status}${r.refused ? `\t거부: ${r.refused}` : ""}${r.reasons.length ? `\t${r.reasons.join(",")}` : ""}\t호출 ${r.apiCalls}\t$${r.costUsd.toFixed(4)}`);
    if ("failedPanels" in r) {
      const rr = r as RenderOutcome;
      for (const f of rr.failedPanels) console.log(`  패널 실패\t${f.panelId}\t${f.error}`);
      for (const f of rr.detectFailed) console.log(`  글자 검출 못 함(사람 확인)\t${f.panelId}\t${f.error}`);
    }
    if (r.status === "paused") {
      paused = true;
      break;
    }
  }
  if (jobRunId) await finishJobRun(db, jobRunId, { status: paused ? "paused" : "done", processed, failed, costUsd: cost, cursor: String(ids[processed - 1] ?? "") });
  if (!o.write) console.log(`(--write 없음: DB 에 쓰지 않았습니다. 메모리 결과 ${(store as ReturnType<typeof readThroughStore>).mem?.calls.length ?? 0}건 호출 기록)`);
  console.log(`처리 ${processed}, 실패·거부 ${failed}, 비용 $${cost.toFixed(4)}${jobRunId ? `, job ${jobRunId}` : ""}`);
  return 0;
}

// §8 bible: 기본 dry-run 은 시트 프롬프트만 JSONL 로. --call-models 만이면 PNG 를 reports/ 에 저장(DB·S3 쓰기 0).
// --write 면 S3 + c2w.character_bible 새 버전(미승인). 승인은 검토 화면(/concept2webtoon/bible)에서만.
async function bibleCommand(o: CliOpts): Promise<number> {
  let bible: Bible = DEFAULT_BIBLE;
  if (o.bibleFile) bible = JSON.parse(fs.readFileSync(path.resolve(o.bibleFile), "utf8")) as Bible;
  const errors = validateBible(bible);
  if (errors.length) {
    console.error(`바이블 형식 오류:\n- ${errors.join("\n- ")}`);
    return 2;
  }
  const specs = sheetSpecs(bible);
  if (!o.callModels) {
    const lines = specs.map((s) => JSON.stringify({ key: s.key, kind: s.kind, aspect: s.aspect, dependsOn: s.dependsOn, provided: s.provided ?? null, promptVersion: BIBLE_PROMPT_VERSION, prompt: s.prompt }));
    console.log(`dry-run 시트 ${specs.length}장: ${writeReport(`c2w-dryrun-bible-${today()}.jsonl`, lines.join("\n") + "\n")}`);
    const drawn = specs.filter((s) => !s.provided).length; // 사람이 준 그림은 호출 없음
    console.log(`예상 이미지 출력 비용 약 $${(drawn * 0.0504).toFixed(2)}(그릴 시트 ${drawn}장, 2K 장당 $0.0504, 재생성 별도)`);
    return 0;
  }
  const db = o.write ? kgPool(o.env) : null;
  const cfg = db ? await loadConfig(db) : defaultConfig();
  const store = db ? pgBibleStore(db) : memoryBibleStore();
  const storage = o.write ? s3Storage() : memoryStorage();
  const jobRunId = db
    ? await createJobRun(db, { kind: jobKind(o), env: o.env, dryRun: false, callModels: true, scope: { bible: true, regen: o.regen }, versions: { bible: BIBLE_PROMPT_VERSION, mock: mockModels() }, total: specs.length, createdBy: "cli" })
    : null;
  const r = await runBible({ jobRunId, env: o.env, store, image: imageModel(), storage, rasterizer: sharpRasterizer(), detectText: textDetector(), pricing: cfg.pricing }, bible, { regen: o.regen, provided: loadProvidedImages(bible) });
  if (db && jobRunId) await finishJobRun(db, jobRunId, { status: r.refused ? "failed" : "done", processed: r.generated.length + r.reused.length + r.provided.length, failed: r.failed.length, costUsd: r.costUsd, error: r.refused ?? null });
  if (r.refused) {
    console.error(`거부: ${r.refused}`);
    return 2;
  }
  for (const f of r.failed) console.log(`실패\t${f.key}\t${f.error}`);
  for (const f of r.needsReview) console.log(`글자 검출 못 함(사람 확인)\t${f.key}\t${f.error}`);
  if (!o.write) {
    // 로컬 확인용: 메모리 저장소의 PNG 를 reports/ 에 쓴다
    const dir = path.join(REPORTS, `c2w-bible-${today()}`);
    fs.mkdirSync(dir, { recursive: true });
    const row = (await store.get(r.version!))!;
    for (const s of row.sheets) {
      const b = await storage.get!(s.storageKey);
      if (b) fs.writeFileSync(path.join(dir, `${s.key.replace(":", "-")}.png`), b);
    }
    console.log(`(--write 없음: DB·S3 에 쓰지 않았습니다) 시트 PNG: ${dir}`);
  }
  console.log(`바이블 v${r.version}: 생성 ${r.generated.length}, 재사용 ${r.reused.length}, 제공 그림 ${r.provided.length}, 실패 ${r.failed.length}, 호출 ${r.apiCalls}, 비용 $${r.costUsd.toFixed(4)}${jobRunId ? `, job ${jobRunId}` : ""}`);
  if (o.write && !r.failed.length) console.log("다음: /concept2webtoon/bible 에서 시트를 보고 승인하세요.");
  return r.failed.length ? 1 : 0;
}
