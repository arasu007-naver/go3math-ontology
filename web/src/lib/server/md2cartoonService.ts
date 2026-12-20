import { randomUUID } from "node:crypto";
import { kgPool } from "@/lib/p2c/server/db";
import { callCost } from "@/lib/p2c/cost";
import { loadBibleForRender } from "@/lib/c2w/bibleRunner";
import type { RawConceptData } from "@/lib/c2w/bundle";
import { memoryStore } from "@/lib/c2w/memoryStore";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError, reviewScript, runCompose, runRender, runScriptStage, type Manifest, type ObjectStorage, type RunCtx } from "@/lib/c2w/runner";
import { pgBibleStore } from "@/lib/c2w/server/bibleStore";
import { imageModel, textDetector, textModels } from "@/lib/c2w/server/models";
import { s3Storage } from "@/lib/c2w/server/s3";
import { loadConfig } from "@/lib/c2w/server/store";
import { createLogger } from "@/lib/c2w/mask";
import type { TextModel } from "@/lib/c2w/types";
import type { ComicKind } from "@/lib/comicPrompts";
import { callScriptWriter, mockScript } from "@/lib/md2cartoonScript";
import { imageMode, perImageEstimate, webRenderBudget, webStorage, type ImageMode } from "@/lib/server/c2wImageService";
import { runMode } from "@/lib/server/c2wService";

type Env = Record<string, string | undefined>;
const log = createLogger();
const DRY_RUN_MSG = "모델 호출이 꺼져 있습니다(C2W_WEB_CALL_MODELS=1).";
export const MAX_JOBS = 20;

// ── 카툰 스크립트 작성 ──
export type ScriptResult = { script: string; kind: ComicKind; model: string; mode: "mock" | "models"; costUsd: number };

export async function writeCartoonScript(
  input: { kind: ComicKind; fileName: string; md: string },
  env: Env = process.env,
  deps: { writer?: TextModel; pricing?: Record<string, import("@/lib/e2c/config").Pricing> } = {},
): Promise<ScriptResult> {
  const mode = runMode(env);
  if (mode === "dry_run") throw new GateError(DRY_RUN_MSG, 409);
  if (mode === "mock") return { script: mockScript(input.fileName, input.md), kind: input.kind, model: "mock", mode: "mock", costUsd: 0 };
  const writer = deps.writer ?? textModels(env).writer;
  let called;
  try {
    called = await callScriptWriter(writer, input);
  } catch (e) {
    throw new GateError(e instanceof Error ? e.message : String(e), 502);
  }
  const pricing = deps.pricing ?? (await loadConfig(kgPool("dev"))).pricing;
  const costUsd = callCost(writer.provider as "gemini" | "claude", called.out.usage, pricing);
  return { script: called.script, kind: input.kind, model: called.out.model, mode: "models", costUsd };
}

// ── 개념 없는 웹툰 작업 ──
export type M2cStatus = "scripting" | "ready_to_render" | "rendering" | "composing" | "done" | "failed";
export type M2cPlan = { allowed: boolean; reason: string | null; mode: ImageMode; panels: number; toRender: number; boards: number; estimateUsd: number; budgetUsd: number; imageProvider: string | null; bibleVersion: number | null };
export type M2cResult = { segments: { episodeNo: number; no: number; key: string; width: number; height: number }[]; thumbnailKey: string | null; panelCount: number };
export type M2cJobView = {
  jobId: string; title: string; status: M2cStatus; c2wStatus: string | null; mode: "mock" | "models"; running: boolean;
  plan: M2cPlan | null; result: M2cResult | null; costUsd: number; error: string | null; createdAt: string;
};
type M2cJob = M2cJobView & { conceptId: number; store: ReturnType<typeof memoryStore>; manifest: Manifest | null };

const g = globalThis as unknown as { __m2cJobs?: Map<string, M2cJob>; __m2cSeq?: number };
const jobs = () => (g.__m2cJobs ??= new Map<string, M2cJob>());
const nextConceptId = () => -(g.__m2cSeq = (g.__m2cSeq ?? 0) + 1) - 1_000_000;

export const prefixedStorage = (inner: ObjectStorage, jobId: string): ObjectStorage => {
  const p = `md2cartoon/${jobId}/`;
  return {
    put: (k, b, c) => inner.put(p + k, b, c),
    get: (k) => (inner.get ? inner.get(p + k) : Promise.resolve(null)),
    delete: (k) => (inner.delete ? inner.delete(p + k) : Promise.resolve()),
  };
};

export const toView = (j: M2cJob): M2cJobView => ({
  jobId: j.jobId, title: j.title, status: j.status, c2wStatus: j.c2wStatus, mode: j.mode, running: j.running, plan: j.plan, result: j.result, costUsd: j.costUsd, error: j.error, createdAt: j.createdAt,
});

function evict() {
  const m = jobs();
  while (m.size > MAX_JOBS) {
    const old = [...m.values()].filter((j) => !j.running).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (!old) break;
    m.delete(old.jobId);
  }
}

export const getM2cJob = (jobId: string) => jobs().get(jobId) ?? null;
export const getM2cView = (jobId: string) => { const j = getM2cJob(jobId); return j ? toView(j) : null; };

export async function computePlan(j: M2cJob, env: Env = process.env): Promise<M2cPlan> {
  const mode = imageMode(env);
  const plan: M2cPlan = { allowed: false, reason: null, mode, panels: 0, toRender: 0, boards: 0, estimateUsd: 0, budgetUsd: webRenderBudget(env), imageProvider: null, bibleVersion: null };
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
  plan.imageProvider = mode === "mock" ? "mock" : env.C2W_IMAGE_PROVIDER || "gemini";
  plan.estimateUsd = mode === "mock" ? 0 : Number(((plan.toRender - plan.boards) * perImageEstimate(env)).toFixed(4));
  if (mode === "models") {
    const b = await pgBibleStore(kgPool("dev")).approved();
    if (!b) return { ...plan, reason: "승인된 캐릭터 바이블이 없습니다(/concept2webtoon/bible)." };
    plan.bibleVersion = b.version;
  }
  if (plan.toRender === 0) return { ...plan, reason: "그릴 패널이 없습니다." };
  return { ...plan, allowed: true };
}

const storageOf = (jobId: string, env: Env) => prefixedStorage(webStorage(env), jobId);

export async function startM2cJob(input: { title: string; md: string; script: string }, actor: string, env: Env = process.env): Promise<M2cJobView> {
  const mode = runMode(env);
  if (mode === "dry_run") throw new GateError(DRY_RUN_MSG, 409);
  const jobId = randomUUID();
  const j: M2cJob = {
    jobId, title: input.title, status: "scripting", c2wStatus: null, mode, running: true, plan: null, result: null, costUsd: 0, error: null, createdAt: new Date().toISOString(),
    conceptId: nextConceptId(), store: memoryStore(), manifest: null,
  };
  jobs().set(jobId, j);
  evict();
  void (async () => {
    try {
      const cfg = await loadConfig(kgPool("dev"));
      const { writer, verifier } = textModels(env);
      const ctx: RunCtx = { jobRunId: null, env: "dev", store: j.store, writer, verifier, image: null, pricing: cfg.pricing, budgetUsd: Number(env.C2W_BUDGET_USD) || null, spentUsd: 0 };
      const raw: RawConceptData = {
        concept: { id: j.conceptId, title: input.title, statement: input.md, html_statement: null },
        unit: null, achievements: [], prerequisites: [], next: [], indexBundles: [], problem: null,
      };
      const r = await runScriptStage(ctx, raw, { manuscript: input.script, force: true });
      j.costUsd += r.costUsd;
      j.c2wStatus = r.status;
      if (r.status === "script_review") {
        await reviewScript(j.store, j.conceptId, "approve", actor, "md2cartoon 자동 승인");
        j.c2wStatus = "script_approved";
        j.plan = await computePlan(j, env);
        j.status = "ready_to_render";
      } else {
        const cj = await j.store.getJob(j.conceptId);
        const sc = cj?.currentScriptId ? await j.store.getScript(cj.currentScriptId) : null;
        const issues = r.status === "verify_failed" ? (sc?.verification?.issues ?? []).map((i) => i.detail).filter(Boolean).slice(0, 3) : [];
        j.error = `${issues.length ? `${issues.join("; ")} — ` : ""}${r.status}: ${r.reasons.join(", ")}`;
        j.status = "failed";
      }
    } catch (e) {
      log.error(`m2c ${jobId}: ${e instanceof Error ? e.message : String(e)}`);
      j.status = "failed";
      j.error = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    } finally {
      j.running = false;
    }
  })();
  return toView(j);
}

export async function startM2cRender(jobId: string, opts: { confirmedUsd?: number }, env: Env = process.env): Promise<{ job: M2cJobView; message: string }> {
  const j = getM2cJob(jobId);
  if (!j) throw new GateError("작업이 없습니다.", 404);
  if (j.running) throw new GateError("실행 중입니다.", 409);
  if (j.status !== "ready_to_render") throw new GateError(`렌더할 수 없는 상태입니다(${j.status}).`, 409);
  const plan = await computePlan(j, env);
  j.plan = plan;
  if (!plan.allowed) throw new GateError(plan.reason ?? "실행할 수 없습니다.", 409);
  if (plan.mode === "models" && !(opts.confirmedUsd != null && opts.confirmedUsd >= plan.estimateUsd)) {
    throw new GateError(`예상 비용 $${plan.estimateUsd.toFixed(2)} 을 확인해야 시작합니다.`, 400);
  }
  j.running = true;
  j.status = "rendering";
  j.error = null;
  const pool = kgPool("dev");
  void (async () => {
    try {
      const cfg = await loadConfig(pool);
      const { writer, verifier } = textModels(env);
      const ctx: RunCtx = {
        jobRunId: null, env: "dev", store: j.store, writer, verifier, storage: storageOf(jobId, env), rasterizer: sharpRasterizer(), pricing: cfg.pricing,
        image: imageModel(env), detectText: textDetector(env), budgetUsd: plan.budgetUsd, spentUsd: 0,
      };
      if (plan.mode === "models") ctx.bible = (await loadBibleForRender(pgBibleStore(pool), s3Storage(env))) ?? undefined;
      const r = await runRender(ctx, j.conceptId);
      j.costUsd += r.costUsd;
      j.c2wStatus = r.status;
      if (r.failedPanels.length) {
        j.status = "failed";
        j.error = `image_failed: ${r.failedPanels.map((f) => `${f.panelId}: ${f.error}`).join(", ")}`;
      } else if (r.status !== "rendered") {
        j.plan = await computePlan(j, env);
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
          j.manifest = c.manifest;
          j.result = {
            segments: c.manifest.episodes.flatMap((e) => e.segments.map((s) => ({ episodeNo: e.no, no: s.no, key: s.key, width: c.manifest!.width, height: s.height }))),
            thumbnailKey: c.manifest.thumbnailKey,
            panelCount: c.manifest.panels.length,
          };
          j.status = "done";
        }
      }
    } catch (e) {
      log.error(`m2c render ${jobId}: ${e instanceof Error ? e.message : String(e)}`);
      j.status = "failed";
      j.error = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    } finally {
      j.running = false;
    }
  })();
  const message = plan.mode === "mock" ? `모킹으로 패널 ${plan.toRender}장을 그립니다(유료 호출 0).` : `패널 ${plan.toRender}장 렌더를 시작했습니다(예산 $${plan.budgetUsd}).`;
  return { job: toView(j), message };
}

// asset: 그 작업의 manifest 에 있는 키만
export async function readM2cAsset(jobId: string, key: string, env: Env = process.env): Promise<{ body: Uint8Array; contentType: string } | null> {
  const j = getM2cJob(jobId);
  const m = j?.manifest;
  if (!j || !m) return null;
  const allowed = new Set<string>();
  if (m.thumbnailKey) allowed.add(m.thumbnailKey);
  for (const e of m.episodes) {
    if (e.stripKey) allowed.add(e.stripKey);
    for (const s of e.segments) allowed.add(s.key);
  }
  for (const p of m.panels) {
    if (p.rawKey) allowed.add(p.rawKey);
    if (p.composedKey) allowed.add(p.composedKey);
  }
  if (!allowed.has(key)) return null;
  const body = await storageOf(jobId, env).get?.(key);
  if (!body) return null;
  return { body, contentType: key.endsWith(".png") ? "image/png" : "image/webp" };
}
