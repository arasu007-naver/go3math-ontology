import { kgPool } from "@/lib/p2c/server/db";
import { PROMPT_VERSIONS } from "@/lib/c2w/prompt";
import { editScript, reviewPublish, reviewScript, runScriptStage, GateError, type RunCtx } from "@/lib/c2w/runner";
import { C2W, KG } from "@/lib/c2w/schema-names";
import { loadRawConcept, resolveLegacyId } from "@/lib/c2w/server/kg";
import { syncConceptFromLegacy } from "@/lib/c2w/server/legacySync";
import { mockModels, textModels } from "@/lib/c2w/server/models";
import { createJobRun, finishJobRun, loadConfig, pgStore, toJob, toScript } from "@/lib/c2w/server/store";
import { ensureC2wColumns } from "@/lib/c2w/server/ensureColumns";
import { createLogger } from "@/lib/c2w/mask";
import { AFTER_SCRIPT_GATE, type Status } from "@/lib/c2w/types";
import { bigTitle, plainLines } from "@/lib/c2w/beats";
import { conceptStatementView } from "@/lib/server/legacyDb";

// /concept2webtoon 검토 화면과 개념 목록 카툰 버튼용(dev DB). 웹에서 시작한 작업은 묶음 → 개요 → 스크립트 → 검증까지만 돌고
// script_review 에서 사람 승인을 기다린다. 이미지 생성(render)은 웹에서 호출하지 않는다.
const db = () => kgPool("dev");
const readyDb = async () => {
  const pool = db();
  await ensureC2wColumns(pool);
  return pool;
};
const log = createLogger();
export { GateError };

// 실행 모드: 모킹(C2W_MOCK_MODELS=1) → 실제 호출(C2W_WEB_CALL_MODELS=1) → 그 외 dry-run(묶음만, 모델 호출 0)
export type RunMode = "mock" | "models" | "dry_run";
export const runMode = (env: Record<string, string | undefined> = process.env): RunMode => (mockModels(env) ? "mock" : env.C2W_WEB_CALL_MODELS === "1" ? "models" : "dry_run");

// HMR 로 모듈이 다시 읽혀도 실행 중 작업을 잃지 않게 globalThis 에 둔다
const g = globalThis as unknown as { __c2wRunners?: Map<number, string> };
const runners = (g.__c2wRunners ??= new Map<number, string>());
// 렌더·합성(c2wImageService)도 같은 실행 표시를 쓴다(한 개념에 동시 실행 하나)
export const isRunning = (conceptId: number) => runners.has(conceptId);
export function markRunning(conceptId: number, jobRunId: string | null) {
  if (jobRunId) runners.set(conceptId, jobRunId);
  else runners.delete(conceptId);
}

export type JobView = {
  conceptId: number;
  legacyId: number | null;
  title: string | null;
  status: Status | "none";
  reasons: string[];
  running: boolean;
  scriptId: number | null;
  version: number;
  jobRunId: string | null;
  runStatus: string | null;
  mode: RunMode | null;
  costUsd: number;
  updatedAt: string | null;
  error: string | null;
};

export async function getJobView(conceptId: number): Promise<JobView | null> {
  const r = await (await readyDb()).query(
    `SELECT c.id AS cid, c.source_id, c.title, j.*, jr.status AS run_status, jr.dry_run, jr.call_models, jr.error AS run_error, jr.versions,
            (SELECT coalesce(sum(cost_usd), 0)::float FROM ${C2W.modelCall} m WHERE m.concept_id = c.id) AS cost
       FROM ${KG.concepts} c LEFT JOIN ${C2W.conceptJob} j ON j.concept_id = c.id LEFT JOIN ${C2W.jobRun} jr ON jr.id = j.last_job_run_id
      WHERE c.id = $1`,
    [conceptId]
  );
  const x = r.rows[0];
  if (!x) return null;
  const mode: RunMode | null = !x.run_status ? null : x.versions?.mode ?? (x.dry_run ? "dry_run" : "models");
  return {
    conceptId, legacyId: x.source_id ?? null, title: x.title, status: x.status ?? "none", reasons: x.review_reasons ?? [], running: runners.has(conceptId),
    scriptId: x.current_script_id == null ? null : Number(x.current_script_id), version: Number(x.current_version ?? 0), jobRunId: x.last_job_run_id ?? null,
    runStatus: x.run_status ?? null, mode, costUsd: Number(x.cost ?? 0), updatedAt: x.updated_at ? new Date(x.updated_at).toISOString() : null, error: x.run_error ?? null,
  };
}

export async function conceptIdOf(input: { conceptId?: number; legacyId?: number }): Promise<number | null> {
  if (input.conceptId) {
    const r = await db().query(`SELECT id FROM ${KG.concepts} WHERE id = $1`, [input.conceptId]);
    return r.rows[0] ? Number(r.rows[0].id) : null;
  }
  return input.legacyId ? resolveLegacyId(db(), input.legacyId) : null;
}

// 카툰 FAB·as Webtoon Source: concept2webtoon 목록에 pending 행만 넣는다(작업·모델 호출 없음). 이미 있으면 아무것도 바꾸지 않는다.
export async function addConceptToList(conceptId: number): Promise<{ item: { conceptId: number; legacyId: number | null; title: string | null; status: string }; added: boolean; message: string }> {
  const pool = await readyDb();
  const r = await pool.query(`INSERT INTO ${C2W.conceptJob} (concept_id, status, updated_at) VALUES ($1, 'pending', now()) ON CONFLICT (concept_id) DO NOTHING`, [conceptId]);
  const added = (r.rowCount ?? 0) > 0;
  const v = await getJobView(conceptId);
  if (!v) throw new GateError("KG 개념이 없습니다.", 404);
  return {
    item: { conceptId: v.conceptId, legacyId: v.legacyId, title: v.title, status: v.status },
    added,
    message: added ? "concept2webtoon 목록에 추가했습니다." : "이미 concept2webtoon 목록에 있습니다.",
  };
}

// 카툰 버튼: 이 개념으로 c2w 를 시작한다(백그라운드). 사람 게이트를 지난 개념은 다시 돌리지 않는다.
export async function startConceptJob(conceptId: number, actor: string, env: Record<string, string | undefined> = process.env, opts: { manuscript?: string } = {}): Promise<{ job: JobView; started: boolean; message: string }> {
  const manuscript = opts.manuscript;
  const cur = await getJobView(conceptId);
  if (!cur) throw new GateError("KG 개념이 없습니다.", 404);
  if (runners.has(conceptId)) return { job: cur, started: false, message: "이미 실행 중입니다." };
  if (!manuscript && cur.status !== "none" && AFTER_SCRIPT_GATE.includes(cur.status as Status)) return { job: cur, started: false, message: `이미 스크립트가 승인되었습니다(${cur.status}). 검토 화면에서 이어 가세요.` };
  const mode = runMode(env);
  const pool = await readyDb();
  const cfg = await loadConfig(pool);
  const jobRunId = await createJobRun(pool, {
    kind: "script", env: "dev", dryRun: mode === "dry_run", callModels: mode === "models", scope: { scope: "ids", ids: [conceptId], source: "web" },
    versions: { prompts: PROMPT_VERSIONS, mode }, total: 1, createdBy: actor,
  });
  runners.set(conceptId, jobRunId);
  const { writer, verifier } = textModels(env);
  const ctx: RunCtx = { jobRunId, env: "dev", store: pgStore(pool), writer, verifier, image: null, pricing: cfg.pricing, budgetUsd: Number(env.C2W_BUDGET_USD) || null, spentUsd: 0 };
  // 응답은 바로 돌려주고, 단계 진행은 화면이 폴링한다
  void (async () => {
    try {
      const sync = await syncConceptFromLegacy(pool, conceptId);
      if (sync.error) log.error(`c2w ${conceptId}: legacy 동기화 실패 — ${sync.error}`);
      const raw = await loadRawConcept(pool, conceptId);
      if (!raw) throw new Error("개념 원본을 읽지 못했습니다.");
      const r = await runScriptStage(ctx, raw, { bundleOnly: mode === "dry_run", manuscript, force: !!manuscript });
      await finishJobRun(pool, jobRunId, { status: r.status === "paused" ? "paused" : "done", processed: 1, failed: r.status === "error" ? 1 : 0, costUsd: r.costUsd });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      log.error(`c2w ${conceptId}: ${msg}`);
      await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: msg.slice(0, 300) }).catch(() => undefined);
    } finally {
      runners.delete(conceptId);
    }
  })();
  const job = (await getJobView(conceptId))!;
  return { job: { ...job, running: true, jobRunId, mode }, started: true, message: manuscript ? (mode === "dry_run" ? "dry-run: 개념 묶음만 만듭니다(모델 호출 없음). 원고 스크립트는 모델 호출 모드에서만 쓰입니다." : mode === "mock" ? "모킹 모델로 원고 스크립트를 반영해 스크립트까지 만듭니다." : "원고 스크립트로 웹툰 스크립트 생성을 시작했습니다.") : mode === "dry_run" ? "dry-run: 개념 묶음만 만듭니다(모델 호출 없음)." : mode === "mock" ? "모킹 모델로 스크립트까지 만듭니다." : "스크립트 생성을 시작했습니다." };
}

// 검토 목록(§19): 상태·사유 필터
export async function listJobs(f: { status?: string; reason?: string } = {}) {
  const args: unknown[] = [];
  const where: string[] = [];
  if (f.status) {
    args.push(f.status);
    where.push(`j.status = $${args.length}`);
  }
  if (f.reason) {
    args.push(f.reason);
    where.push(`$${args.length} = ANY (j.review_reasons)`);
  }
  const r = await (await readyDb()).query(
    `SELECT j.concept_id, j.status, j.review_reasons, j.current_version, j.updated_at, c.source_id, c.title,
            e.unit_id, u.props->>'name' AS unit_name,
            (SELECT coalesce(sum(cost_usd), 0)::float FROM ${C2W.modelCall} m WHERE m.concept_id = j.concept_id) AS cost
       FROM ${C2W.conceptJob} j JOIN ${KG.concepts} c ON c.id = j.concept_id
       LEFT JOIN ${KG.conceptUnit} e ON e.concept_id = c.id AND e.is_active AND e.is_primary
       LEFT JOIN ${KG.nodes} u ON u.id = e.unit_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY j.updated_at DESC LIMIT 500`,
    args
  );
  return r.rows.map((x) => ({
    conceptId: Number(x.concept_id), legacyId: x.source_id, title: x.title, unitId: x.unit_id, unitName: x.unit_name, status: x.status, reasons: x.review_reasons ?? [],
    version: x.current_version, costUsd: Number(x.cost), updatedAt: new Date(x.updated_at).toISOString(), running: runners.has(Number(x.concept_id)),
  }));
}

export async function getDetail(conceptId: number, scriptId?: number) {
  const pool = await readyDb();
  const legacySync = await syncConceptFromLegacy(pool, conceptId);
  const [view, job, scripts, reviews, assets, concept] = await Promise.all([
    getJobView(conceptId),
    pool.query(`SELECT * FROM ${C2W.conceptJob} WHERE concept_id = $1`, [conceptId]),
    pool.query(`SELECT * FROM ${C2W.script} WHERE concept_id = $1 ORDER BY version DESC`, [conceptId]),
    pool.query(`SELECT id, script_id, gate, decision, reason, actor, created_at FROM ${C2W.review} WHERE concept_id = $1 ORDER BY id DESC LIMIT 50`, [conceptId]),
    // 뷰어 편집 그림·편집 게시 파일(…/edits/…)은 작업 화면 목록에 넣지 않는다(500개 상한을 잡아먹지 않게)
    pool.query(`SELECT id, script_id, kind, panel_id, storage_key, stale FROM ${C2W.asset} WHERE concept_id = $1 AND storage_key NOT LIKE '%/edits/%' ORDER BY id DESC LIMIT 500`, [conceptId]),
    pool.query(`SELECT statement, html_statement, img_path FROM ${KG.concepts} WHERE id = $1`, [conceptId]),
  ]);
  if (!view) return null;
  const row = concept.rows[0];
  const all = scripts.rows.map(toScript);
  const current = scriptId !== undefined ? (all.find((s) => s.id === scriptId) ?? null) : (all.find((s) => s.id === view.scriptId) ?? all[0] ?? null);
  return {
    view,
    bundle: job.rows[0] ? toJob(job.rows[0]).bundle : null,
    script: current,
    versions: all.map((s) => ({ id: s.id, version: s.version, manualEdit: s.manualEdit, approvedBy: s.approvedBy, approvedAt: s.approvedAt, writerModel: s.writerModel, verifierModel: s.verifierModel })),
    reviews: reviews.rows,
    assets: assets.rows,
    legacySync,
    statementView: row ? conceptStatementView(row.statement, row.html_statement, row.img_path) : null,
  };
}

// 원고 제목: [대제목] 이 있으면 그 값, 없으면 앞뒤 공백을 뺀 줄 가운데 '[' 로 시작하지 않는 첫 줄(없으면 첫 비어 있지 않은 줄), 최대 60자
export function manuscriptTitle(text: string): string {
  const lines = plainLines(text).map((l) => l.trim()).filter(Boolean);
  const t = bigTitle(text) ?? lines.find((l) => !l.startsWith("[")) ?? lines[0] ?? "";
  return t.length > 60 ? `${t.slice(0, 60)}…` : t;
}

// 원고로 만든 스크립트(원고 + 생성된 스크립트 쌍)를 최신순으로 페이지 조회
export async function listManuscripts({ page, pageSize }: { page: number; pageSize: number }) {
  const pool = await readyDb();
  const [rows, cnt] = await Promise.all([
    pool.query(
      `SELECT s.id, s.concept_id, s.version, s.manuscript, s.storyboard->>'title' AS script_title, s.manual_edit, s.created_at,
              c.title AS concept_title, (j.current_script_id = s.id) AS is_current, s.storyboard
         FROM ${C2W.script} s LEFT JOIN ${KG.concepts} c ON c.id = s.concept_id LEFT JOIN ${C2W.conceptJob} j ON j.concept_id = s.concept_id
        WHERE s.manuscript IS NOT NULL ORDER BY s.created_at DESC, s.id DESC LIMIT $1 OFFSET $2`,
      [pageSize, (page - 1) * pageSize],
    ),
    pool.query(`SELECT count(*)::int AS n FROM ${C2W.script} WHERE manuscript IS NOT NULL`),
  ]);
  const items = rows.rows.map((r) => {
    const eps: { panels?: unknown[] }[] = Array.isArray(r.storyboard?.episodes) ? r.storyboard.episodes : [];
    return {
      scriptId: Number(r.id), conceptId: Number(r.concept_id), conceptTitle: r.concept_title ?? "", version: Number(r.version),
      manuscriptTitle: manuscriptTitle(r.manuscript), manuscript: r.manuscript as string, scriptTitle: (r.script_title as string | null) ?? null,
      episodeCount: eps.length, panelCount: eps.reduce((n, e) => n + (Array.isArray(e.panels) ? e.panels.length : 0), 0),
      manualEdit: !!r.manual_edit, isCurrent: !!r.is_current, createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    };
  });
  return { items, total: (cnt.rows[0]?.n as number) ?? 0, page, pageSize };
}

// 사람 게이트: 모든 동작은 c2w.review 에 남는다
export async function review(conceptId: number, action: { gate: "script" | "publish"; decision: "approve" | "reject" | "edit"; reason?: string; storyboard?: unknown }, actor: string) {
  if (runners.has(conceptId)) throw new GateError("실행 중에는 검토할 수 없습니다.");
  const store = pgStore(await readyDb());
  if (action.decision === "edit") {
    if (action.gate !== "script") throw new GateError("수정은 스크립트 단계에서만 합니다.", 400);
    const r = await editScript(store, conceptId, action.storyboard, actor, action.reason);
    return { status: r.job.status, scriptId: r.script.id, issues: r.issues };
  }
  const job = action.gate === "script" ? await reviewScript(store, conceptId, action.decision, actor, action.reason) : await reviewPublish(store, conceptId, action.decision, actor, action.reason);
  return { status: job.status, scriptId: job.currentScriptId, issues: [] };
}

// 앱 읽기 API(§14.3): 활성 버전의 manifest·텍스트 레이어·alt text
export async function activeWebtoon(conceptId: number) {
  const r = await db().query(
    `SELECT id, concept_id, version, manifest_key, thumbnail_key, episode_count, panel_count, alt_texts, text_layer, published_at FROM kg.concept_webtoons WHERE concept_id = $1 AND is_active`,
    [conceptId]
  );
  return r.rows[0] ?? null;
}
