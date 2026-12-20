import { randomUUID } from "node:crypto";
import type { Pricing } from "../e2c/config.ts";
import type { Bible } from "../c2w/bible.ts";
import type { RawConceptData } from "../c2w/bundle.ts";
import { memoryStore } from "../c2w/memoryStore.ts";
import type { Rasterizer } from "../c2w/raster.ts";
import { reviewScript, runCompose, runRender, runScriptStage, type Manifest, type ObjectStorage, type RunCtx } from "../c2w/runner.ts";
import type { ImageModel, TextDetector, TextModel } from "../c2w/types.ts";
import { copyManifestTo, publishRowOf, type CartoonMeta, type MdCartoonRepo } from "./publish.ts";
import { evictJobs, isSafeAssetKey, needsCostConfirm, prefixStorage } from "../md2cartoonJobs.ts";

// md2cartoon 개념 없는 웹툰 작업(메모리). DB·환경·모델은 M2cDeps 로 주입받는다.
export type M2cMode = "mock" | "models" | "dry_run";
export type ImageMode = "mock" | "models" | "off";
export type M2cDeps = {
  mode: M2cMode;
  imageMode: ImageMode;
  writer: TextModel;
  verifier: TextModel;
  image: () => ImageModel;
  detectText?: TextDetector | null;
  rasterizer: Rasterizer;
  storage: ObjectStorage;
  pricing: Record<string, Pricing>;
  scriptBudgetUsd: number | null;
  renderBudgetUsd: number;
  perImageUsd: number;
  loadBible: () => Promise<{ bible: NonNullable<RunCtx["bible"]>; version: number } | null>;
  approvedBibleVersion?: () => Promise<number | null>; // plan 계산용 가벼운 조회(없으면 loadBible 사용)
  now?: () => Date;
  newId?: () => string;
};
export type M2cResp<T> = { status: number; body: T | { error: string } };

export const MAX_JOBS = 20;
export const DRY_RUN_MSG = "모델 호출이 꺼져 있습니다(C2W_WEB_CALL_MODELS=1).";
export type { Bible };

export type M2cStatus = "scripting" | "ready_to_render" | "rendering" | "composing" | "done" | "failed";
export type M2cPlan = { allowed: boolean; reason: string | null; mode: ImageMode; panels: number; toRender: number; boards: number; estimateUsd: number; budgetUsd: number; imageProvider: string | null; bibleVersion: number | null };
export type M2cResultData = { segments: { episodeNo: number; no: number; key: string; width: number; height: number }[]; thumbnailKey: string | null; panelCount: number };
export type M2cJobView = {
  jobId: string; title: string; status: M2cStatus; c2wStatus: string | null; mode: "mock" | "models"; running: boolean;
  plan: M2cPlan | null; result: M2cResultData | null; costUsd: number; error: string | null; createdAt: string; publishedCartoonId: number | null;
};
type M2cJob = M2cJobView & { conceptId: number; store: ReturnType<typeof memoryStore>; manifest: Manifest | null; done: Promise<void> };

const g = globalThis as unknown as { __m2cJobs?: Map<string, M2cJob>; __m2cSeq?: number };
const jobs = () => (g.__m2cJobs ??= new Map<string, M2cJob>());
const nextConceptId = () => -(g.__m2cSeq = (g.__m2cSeq ?? 0) + 1) - 1_000_000;
export const resetJobsForTest = () => { jobs().clear(); };

export const toView = (j: M2cJob): M2cJobView => ({
  jobId: j.jobId, title: j.title, status: j.status, c2wStatus: j.c2wStatus, mode: j.mode, running: j.running, plan: j.plan, result: j.result, costUsd: j.costUsd, error: j.error, createdAt: j.createdAt, publishedCartoonId: j.publishedCartoonId,
});
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));
export const waitIdle = async (id: string): Promise<void> => { await jobs().get(id)?.done; };

export async function computePlan(deps: M2cDeps, j: M2cJob): Promise<M2cPlan> {
  const mode = deps.imageMode;
  const plan: M2cPlan = { allowed: false, reason: null, mode, panels: 0, toRender: 0, boards: 0, estimateUsd: 0, budgetUsd: deps.renderBudgetUsd, imageProvider: null, bibleVersion: null };
  const job = await j.store.getJob(j.conceptId);
  const script = job?.currentScriptId ? await j.store.getScript(job.currentScriptId) : null;
  if (script) {
    const sb = script.storyboard as { episodes: { panels: { id: string; board?: unknown }[] }[] };
    const panels = sb.episodes.flatMap((e) => e.panels);
    const done = new Set((await j.store.listAssets(script.id)).filter((a) => a.kind === "panel_raw" && !a.stale && !(a.panelHash ?? "").endsWith(":unavailable")).map((a) => a.panelId));
    const todo = panels.filter((p) => !done.has(p.id));
    Object.assign(plan, { panels: panels.length, toRender: todo.length, boards: todo.filter((p) => p.board).length });
  }
  if (mode === "off") return { ...plan, reason: "웹 렌더가 꺼져 있습니다(.env 에 C2W_WEB_RENDER=1, 또는 모킹 C2W_MOCK_MODELS=1)." };
  plan.imageProvider = mode === "mock" ? "mock" : "gemini";
  plan.estimateUsd = mode === "mock" ? 0 : Number(((plan.toRender - plan.boards) * deps.perImageUsd).toFixed(4));
  if (mode === "models") {
    const v = deps.approvedBibleVersion ? await deps.approvedBibleVersion() : ((await deps.loadBible())?.version ?? null);
    if (v == null) return { ...plan, reason: "승인된 캐릭터 바이블이 없습니다(/concept2webtoon/bible)." };
    plan.bibleVersion = v;
  }
  if (plan.toRender === 0) return { ...plan, reason: "그릴 패널이 없습니다." };
  return { ...plan, allowed: true };
}

export function createJob(deps: M2cDeps, input: { title: string; md: string; script: string; actor: string }): M2cResp<{ job: M2cJobView }> {
  if (deps.mode === "dry_run") return { status: 409, body: { error: DRY_RUN_MSG } };
  const jobId = (deps.newId ?? randomUUID)();
  const j: M2cJob = {
    jobId, title: input.title, status: "scripting", c2wStatus: null, mode: deps.mode, running: true, plan: null, result: null, costUsd: 0, error: null, publishedCartoonId: null,
    createdAt: (deps.now ?? (() => new Date()))().toISOString(), conceptId: nextConceptId(), store: memoryStore(), manifest: null, done: Promise.resolve(),
  };
  jobs().set(jobId, j);
  evictJobs(jobs(), MAX_JOBS);
  j.done = (async () => {
    try {
      const ctx: RunCtx = { jobRunId: null, env: "dev", store: j.store, writer: deps.writer, verifier: deps.verifier, image: null, pricing: deps.pricing, budgetUsd: deps.scriptBudgetUsd, spentUsd: 0 };
      const raw: RawConceptData = {
        concept: { id: j.conceptId, title: input.title, statement: input.md, html_statement: null },
        unit: null, achievements: [], prerequisites: [], next: [], indexBundles: [], problem: null,
      };
      const r = await runScriptStage(ctx, raw, { manuscript: input.script, force: true });
      j.costUsd += r.costUsd;
      j.c2wStatus = r.status;
      if (r.status === "script_review") {
        await reviewScript(j.store, j.conceptId, "approve", input.actor, "md2cartoon 자동 승인");
        j.c2wStatus = (await j.store.getJob(j.conceptId))?.status ?? "script_approved";
        j.plan = await computePlan(deps, j);
        j.status = "ready_to_render";
      } else {
        const cj = await j.store.getJob(j.conceptId);
        const sc = cj?.currentScriptId ? await j.store.getScript(cj.currentScriptId) : null;
        const issues = r.status === "verify_failed" ? (sc?.verification?.issues ?? []).map((i) => i.detail).filter(Boolean).slice(0, 3) : [];
        j.error = `${issues.length ? `${issues.join("; ")} — ` : ""}${r.status}: ${r.reasons.join(", ")}`;
        j.status = "failed";
      }
    } catch (e) {
      j.status = "failed";
      j.error = msg(e).slice(0, 300);
    } finally {
      j.running = false;
    }
  })();
  return { status: 202, body: { job: toView(j) } };
}

export function getJob(id: string): M2cResp<{ job: M2cJobView }> {
  const j = jobs().get(id);
  return j ? { status: 200, body: { job: toView(j) } } : { status: 404, body: { error: "작업이 없습니다." } };
}

export async function startRender(deps: M2cDeps, id: string, opts: { confirmedUsd?: number }): Promise<M2cResp<{ job: M2cJobView; message: string }>> {
  const j = jobs().get(id);
  if (!j) return { status: 404, body: { error: "작업이 없습니다." } };
  if (j.running) return { status: 409, body: { error: "실행 중입니다." } };
  if (j.status !== "ready_to_render") return { status: 409, body: { error: `렌더할 수 없는 상태입니다(${j.status}).` } };
  j.running = true; // plan 계산 중 중복 호출 방지
  let plan: M2cPlan;
  try {
    plan = await computePlan(deps, j);
  } catch (e) {
    j.running = false;
    return { status: 500, body: { error: msg(e).slice(0, 300) } };
  }
  j.plan = plan;
  if (!plan.allowed) { j.running = false; return { status: 409, body: { error: plan.reason ?? "실행할 수 없습니다." } }; }
  if (needsCostConfirm(plan, opts.confirmedUsd)) { j.running = false; return { status: 400, body: { error: `예상 비용 $${plan.estimateUsd.toFixed(2)} 을 확인해야 시작합니다.` } }; }
  j.status = "rendering";
  j.error = null;
  j.done = (async () => {
    try {
      const ctx: RunCtx = {
        jobRunId: null, env: "dev", store: j.store, writer: deps.writer, verifier: deps.verifier, storage: prefixStorage(deps.storage, id), rasterizer: deps.rasterizer, pricing: deps.pricing,
        image: deps.image(), detectText: deps.detectText ?? null, budgetUsd: plan.budgetUsd, spentUsd: 0,
      };
      if (plan.mode === "models") ctx.bible = (await deps.loadBible())?.bible;
      const r = await runRender(ctx, j.conceptId);
      j.costUsd += r.costUsd;
      j.c2wStatus = r.status;
      if (r.failedPanels.length) {
        j.status = "failed";
        j.error = `image_failed: ${r.failedPanels.map((f) => `${f.panelId}: ${f.error}`).join(", ")}`;
      } else if (r.status !== "rendered") {
        j.plan = await computePlan(deps, j);
        j.status = "ready_to_render";
      } else {
        j.status = "composing";
        ctx.image = null;
        ctx.detectText = null;
        ctx.bibleVersion = plan.bibleVersion ?? undefined;
        const c = await runCompose(ctx, j.conceptId);
        j.costUsd += c.costUsd;
        j.c2wStatus = c.status;
        if (c.refused || !c.manifest) {
          j.status = "failed";
          j.error = c.refused ?? "합성 결과(manifest)가 없습니다.";
        } else {
          const m = c.manifest;
          j.manifest = m;
          j.result = {
            segments: m.episodes.flatMap((e) => e.segments.map((s) => ({ episodeNo: e.no, no: s.no, key: s.key, width: m.width, height: s.height }))),
            thumbnailKey: m.thumbnailKey,
            panelCount: m.panels.length,
          };
          j.status = "done";
        }
      }
    } catch (e) {
      j.status = "failed";
      j.error = msg(e).slice(0, 300);
    } finally {
      j.running = false;
    }
  })();
  const message = plan.mode === "mock" ? `모킹으로 패널 ${plan.toRender}장을 그립니다(유료 호출 0).` : `패널 ${plan.toRender}장 렌더를 시작했습니다(예산 $${plan.budgetUsd}).`;
  return { status: 202, body: { job: toView(j), message } };
}

// asset: 그 작업의 manifest 에 있는 키만
export async function readAsset(deps: M2cDeps, id: string, key: string): Promise<M2cResp<{ bytes: Uint8Array; contentType: string }>> {
  if (!key || !isSafeAssetKey(key)) return { status: 400, body: { error: "잘못된 key 입니다." } };
  const j = jobs().get(id);
  if (!j) return { status: 404, body: { error: "작업이 없습니다." } };
  const m = j.manifest;
  const allowed = new Set<string>();
  if (m) {
    if (m.thumbnailKey) allowed.add(m.thumbnailKey);
    for (const e of m.episodes) {
      if (e.stripKey) allowed.add(e.stripKey);
      for (const s of e.segments) allowed.add(s.key);
    }
    for (const p of m.panels) {
      if (p.rawKey) allowed.add(p.rawKey);
      if (p.composedKey) allowed.add(p.composedKey);
    }
  }
  if (!allowed.has(key)) return { status: 404, body: { error: "파일이 없습니다." } };
  const bytes = await prefixStorage(deps.storage, id).get(key);
  if (!bytes) return { status: 404, body: { error: "파일이 없습니다." } };
  return { status: 200, body: { bytes, contentType: key.endsWith(".png") ? "image/png" : "image/webp" } };
}

// 게시: 작업 접두사의 결과 파일을 md2cartoon/cartoons/{id}/v1/ 로 복사하고 version 1 을 넣는다.
export type PublishMeta = Omit<CartoonMeta, "jobId" | "createdBy"> & { actor: string };
export async function publishJob(deps: M2cDeps, repo: MdCartoonRepo, id: string, meta: PublishMeta): Promise<M2cResp<{ cartoonId: number; version: number }>> {
  const j = jobs().get(id);
  if (!j) return { status: 404, body: { error: "작업이 없습니다." } };
  if (j.status !== "done" || !j.manifest) return { status: 409, body: { error: "게시할 수 있는 웹툰 결과가 없습니다." } };
  if (j.publishedCartoonId != null) return { status: 409, body: { error: "이미 게시한 작업입니다." } };
  if (j.running) return { status: 409, body: { error: "실행 중입니다." } };
  j.running = true;
  let cartoonId: number | null = null;
  try {
    const { actor, ...rest } = meta;
    cartoonId = await repo.createCartoon({ ...rest, jobId: id, createdBy: actor });
    const { manifest, manifestKey } = await copyManifestTo(prefixStorage(deps.storage, id), deps.storage, cartoonId, j.manifest);
    await repo.publish(publishRowOf(cartoonId, meta.title, manifestKey, manifest, actor), { expectActiveVersion: null });
    j.publishedCartoonId = cartoonId;
    return { status: 201, body: { cartoonId, version: 1 } };
  } catch (e) {
    if (cartoonId != null) await repo.discardCartoon(cartoonId).catch(() => undefined);
    const status = (e as { status?: number }).status;
    return { status: typeof status === "number" ? status : 500, body: { error: msg(e).slice(0, 300) } };
  } finally {
    j.running = false;
  }
}
