import { kgPool } from "@/lib/p2c/server/db";
import { loadBibleForRender } from "@/lib/c2w/bibleRunner";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError, runCompose, runPublish, runRender, type ObjectStorage, type RunCtx } from "@/lib/c2w/runner";
import { C2W } from "@/lib/c2w/schema-names";
import { pgBibleStore } from "@/lib/c2w/server/bibleStore";
import { imageModel, mockModels, textDetector, textModels } from "@/lib/c2w/server/models";
import { memoryStorage, s3Storage } from "@/lib/c2w/server/s3";
import { createJobRun, finishJobRun, loadConfig, pgStore } from "@/lib/c2w/server/store";
import { createLogger } from "@/lib/c2w/mask";
import { getJobView, isRunning, markRunning, type JobView } from "@/lib/server/c2wService";

// 검토 화면의 렌더·합성 버튼(dev 전용). 렌더는 유료 이미지 호출이라 다음을 모두 지킨다.
// - 스크립트 승인(script_approved)된 개념만. 게이트는 러너(runRender)가 다시 확인한다.
// - 실제 호출은 C2W_WEB_RENDER=1 일 때만(기본 꺼짐). C2W_MOCK_MODELS=1 이면 모킹(유료 호출 0, 저장은 서버 메모리).
// - 사람이 예상 비용을 보고 확인(confirm)해야 시작. 1회 예산 C2W_WEB_RENDER_BUDGET_USD(기본 $2)에 닿으면 남은 패널은 다음 실행으로.
// - 실제 호출이면 승인된 캐릭터 바이블이 있어야 한다(CLI 와 같음).
// 합성(compose)은 모델을 부르지 않는다: rendered 개념만.
const db = () => kgPool("dev");
const log = createLogger();

export type ImageMode = "mock" | "models" | "off";
export const imageMode = (env: Record<string, string | undefined> = process.env): ImageMode => (mockModels(env) ? "mock" : env.C2W_WEB_RENDER === "1" ? "models" : "off");
export const webRenderBudget = (env: Record<string, string | undefined> = process.env) => Number(env.C2W_WEB_RENDER_BUDGET_USD) || 2;
// 장당 예상(이미지 출력만, 재생성·글자 검사 별도). 기본은 Gemini 2K 공식 단가.
export const perImageEstimate = (env: Record<string, string | undefined> = process.env) => Number(env.C2W_WEB_IMAGE_EST_USD) || 0.0504;

// 모킹 모드의 그림은 서버 메모리에 둔다(dev S3 에 가짜 그림을 올리지 않음). HMR 에도 유지.
const g = globalThis as unknown as { __c2wMemStorage?: ReturnType<typeof memoryStorage> };
export const mockStorage = () => (g.__c2wMemStorage ??= memoryStorage());
export const webStorage = (env: Record<string, string | undefined> = process.env): ObjectStorage => (imageMode(env) === "mock" ? mockStorage() : s3Storage(env));

export type StepPlan = {
  step: "render" | "compose";
  allowed: boolean;
  reason: string | null; // 버튼을 막는 이유
  mode: ImageMode;
  panels: number;
  toRender: number; // 아직 원본 그림이 없는 패널
  boards: number; // toRender 중 판서(칠판) 패널(이미지 모델 비용 없음)
  estimateUsd: number;
  budgetUsd: number;
  imageProvider: string | null;
  bibleVersion: number | null;
};

async function panelCounts(conceptId: number, scriptId: number) {
  const pool = db();
  const s = await pool.query(`SELECT storyboard FROM ${C2W.script} WHERE id = $1`, [scriptId]);
  const sb = s.rows[0]?.storyboard as { episodes: { panels: { id: string; board?: unknown }[] }[] } | undefined;
  const panels = sb?.episodes.flatMap((e) => e.panels) ?? [];
  const a = await pool.query(`SELECT DISTINCT panel_id FROM ${C2W.asset} WHERE concept_id = $1 AND script_id = $2 AND kind = 'panel_raw' AND NOT stale AND (panel_hash IS NULL OR panel_hash NOT LIKE '%:unavailable')`, [conceptId, scriptId]); // 이미지를 못 받은 판서는 다시 그릴 대상
  const done = new Set(a.rows.map((r) => r.panel_id as string));
  const todo = panels.filter((p) => !done.has(p.id));
  // 판서(칠판) 패널은 코드로 그려 이미지 모델 비용이 없다
  return { panels: panels.length, toRender: todo.length, boards: todo.filter((p) => p.board).length };
}

export async function planStep(conceptId: number, step: "render" | "compose", env: Record<string, string | undefined> = process.env): Promise<StepPlan> {
  const view = await getJobView(conceptId);
  if (!view) throw new GateError("KG 개념이 없습니다.", 404);
  const mode = imageMode(env);
  const plan: StepPlan = { step, allowed: false, reason: null, mode, panels: 0, toRender: 0, boards: 0, estimateUsd: 0, budgetUsd: webRenderBudget(env), imageProvider: null, bibleVersion: null };
  if (view.scriptId) Object.assign(plan, await panelCounts(conceptId, view.scriptId));
  if (isRunning(conceptId)) return { ...plan, reason: "실행 중입니다." };
  if (step === "compose") {
    if (view.status !== "rendered") return { ...plan, reason: "패널 렌더가 끝난(rendered) 개념만 합성합니다." };
    return { ...plan, allowed: true };
  }
  if (view.status !== "script_approved") return { ...plan, reason: "스크립트가 승인된(script_approved) 개념만 렌더합니다." };
  if (mode === "off") return { ...plan, reason: "웹 렌더가 꺼져 있습니다(.env 에 C2W_WEB_RENDER=1, 또는 모킹 C2W_MOCK_MODELS=1)." };
  plan.imageProvider = mode === "mock" ? "mock" : env.C2W_IMAGE_PROVIDER || "gemini";
  plan.estimateUsd = mode === "mock" ? 0 : Number(((plan.toRender - plan.boards) * perImageEstimate(env)).toFixed(4));
  if (mode === "models") {
    const b = await pgBibleStore(db()).approved();
    if (!b) return { ...plan, reason: "승인된 캐릭터 바이블이 없습니다(/concept2webtoon/bible)." };
    plan.bibleVersion = b.version;
  }
  if (plan.toRender === 0) return { ...plan, reason: "그릴 패널이 없습니다." };
  return { ...plan, allowed: true };
}

// 시작(백그라운드). 화면은 GET /api/c2w/jobs/[id] 를 폴링한다.
export async function startStep(
  conceptId: number,
  step: "render" | "compose",
  opts: { confirmedUsd?: number },
  actor: string,
  env: Record<string, string | undefined> = process.env
): Promise<{ job: JobView; plan: StepPlan; message: string }> {
  const plan = await planStep(conceptId, step, env);
  if (!plan.allowed) throw new GateError(plan.reason ?? "실행할 수 없습니다.");
  // 사람이 본 예상 비용 이상으로 확인해야 시작(화면의 확인 대화상자)
  if (step === "render" && plan.mode === "models" && !(opts.confirmedUsd != null && opts.confirmedUsd >= plan.estimateUsd)) {
    throw new GateError(`예상 비용 $${plan.estimateUsd.toFixed(2)} 을 확인해야 시작합니다.`, 400);
  }
  const pool = db();
  const cfg = await loadConfig(pool);
  const jobRunId = await createJobRun(pool, {
    kind: step, env: "dev", dryRun: false, callModels: step === "render" && plan.mode === "models", scope: { scope: "ids", ids: [conceptId], source: "web", confirmedUsd: opts.confirmedUsd ?? null },
    versions: { mode: plan.mode, imageProvider: plan.imageProvider, bibleVersion: plan.bibleVersion }, total: 1, createdBy: actor,
  });
  markRunning(conceptId, jobRunId);
  const storage = webStorage(env);
  const { writer, verifier } = textModels(env);
  const ctx: RunCtx = {
    jobRunId, env: "dev", store: pgStore(pool), writer, verifier, storage, rasterizer: sharpRasterizer(), pricing: cfg.pricing,
    image: step === "render" ? imageModel(env) : null, detectText: step === "render" ? textDetector(env) : null,
    budgetUsd: step === "render" ? plan.budgetUsd : null, spentUsd: 0,
  };
  void (async () => {
    try {
      if (step === "render" && plan.mode === "models") ctx.bible = (await loadBibleForRender(pgBibleStore(pool), s3Storage(env))) ?? undefined;
      if (step === "compose") ctx.bibleVersion = (await pgBibleStore(pool).approved())?.version; // 매니페스트에 적을 승인 바이블 버전
      const r = step === "render" ? await runRender(ctx, conceptId) : await runCompose(ctx, conceptId);
      const failed = "failedPanels" in r ? (r.failedPanels as unknown[]).length : r.refused ? 1 : 0;
      await finishJobRun(pool, jobRunId, { status: r.refused ? "failed" : "done", processed: 1, failed, costUsd: r.costUsd, error: r.refused ?? null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      log.error(`c2w ${step} ${conceptId}: ${msg}`);
      await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: msg.slice(0, 300) }).catch(() => undefined);
    } finally {
      markRunning(conceptId, null);
    }
  })();
  const job = (await getJobView(conceptId))!;
  const message = step === "compose" ? "합성을 시작했습니다." : plan.mode === "mock" ? `모킹으로 패널 ${plan.toRender}장을 그립니다(유료 호출 0).` : `패널 ${plan.toRender}장 렌더를 시작했습니다(예산 $${plan.budgetUsd}).`;
  return { job: { ...job, running: true, jobRunId }, plan, message };
}

// 게시(웹): 게시 승인(approved)된 개념의 합성 결과를 활성 웹툰으로 올린다(kg.concept_webtoons, 이전 활성 버전은 내린다).
// 모킹 결과(서버 메모리)는 앱이 읽는 게시 표에 올리지 않는다. 합성 매니페스트가 저장소(S3)에 있어야 한다.
export async function publishNow(conceptId: number, actor: string, env: Record<string, string | undefined> = process.env): Promise<{ status: string; version: number | null }> {
  if (isRunning(conceptId)) throw new GateError("실행 중에는 게시할 수 없습니다.");
  if (imageMode(env) === "mock") throw new GateError("모킹 결과는 게시하지 않습니다(게시 승인 상태로 둡니다).");
  const pool = db();
  const store = pgStore(pool);
  const job = await store.getJob(conceptId);
  if (!job || job.status !== "approved" || !job.currentScriptId) throw new GateError(`게시 승인(approved)된 개념만 게시합니다(현재 ${job?.status ?? "없음"}).`);
  const manifest = (await store.listAssets(job.currentScriptId)).find((a) => a.kind === "manifest" && !a.stale);
  const storage = s3Storage(env);
  if (!manifest || !(await storage.get?.(manifest.storageKey))) throw new GateError("합성 결과(매니페스트)가 저장소에 없습니다. 합성을 다시 해 주세요.");
  const cfg = await loadConfig(pool);
  const jobRunId = await createJobRun(pool, { kind: "publish", env: "dev", dryRun: false, callModels: false, scope: { scope: "ids", ids: [conceptId], source: "web" }, versions: {}, total: 1, createdBy: actor });
  markRunning(conceptId, jobRunId);
  try {
    const { writer, verifier } = textModels(env); // 게시는 모델을 부르지 않는다(RunCtx 자리 채움)
    const ctx: RunCtx = { jobRunId, env: "dev", store, writer, verifier, image: null, storage, rasterizer: sharpRasterizer(), pricing: cfg.pricing, bibleVersion: (await pgBibleStore(pool).approved())?.version };
    const r = await runPublish(ctx, conceptId, actor);
    await finishJobRun(pool, jobRunId, { status: r.refused ? "failed" : "done", processed: 1, failed: r.refused ? 1 : 0, costUsd: 0, error: r.refused ?? null });
    if (r.refused) throw new GateError(r.refused);
    return { status: r.status, version: r.webtoon?.version ?? null };
  } catch (e) {
    if (!(e instanceof GateError)) await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: (e instanceof Error ? e.message : String(e)).slice(0, 300) }).catch(() => undefined);
    throw e;
  } finally {
    markRunning(conceptId, null);
  }
}
