import { sha256 } from "../e2c/hash.ts";
import type { Pricing } from "../e2c/config.ts";
import { callCost } from "../p2c/cost.ts";
import { buildBundle, type RawConceptData } from "./bundle.ts";
import { COMPOSE_VERSION, LAYOUT, layoutStoryboard, textLayerCovers, type Layout } from "./layout.ts";
import { maskJson, maskSecrets } from "./mask.ts";
import { outlineRequest, PROMPT_VERSIONS, reviseRequest, scriptRequest, verifyRequest } from "./prompt.ts";
import {
  codeCheck, hasErrors, mergeVerification, normalizeOutline, normalizeStoryboard, validateOutline, validateStoryboard, validateVerification,
} from "./validate.ts";
import {
  AFTER_SCRIPT_GATE, type ConceptBundle, type ImageModel, type Issue, type Outline, type Panel, type ReviewReason, type Stage, type Status, type Storyboard,
  type TextDetector, type TextModel, type TextOutput, type TextRequest, type Verification,
} from "./types.ts";

// c2w 상태 머신(§12). DB·모델·저장소는 주입받는다(테스트는 메모리 저장소·가짜 어댑터).

export type ConceptJob = {
  conceptId: number;
  status: Status;
  inputHash: string | null;
  bundle: ConceptBundle | null;
  currentScriptId: number | null;
  currentVersion: number;
  reviewReasons: ReviewReason[];
  retryCount: number;
  lastJobRunId: string | null;
};
export type ScriptRow = {
  id: number;
  conceptId: number;
  version: number;
  outline: Outline | null;
  storyboard: Storyboard;
  writerModel: string | null;
  verifierModel: string | null;
  verification: Verification | null;
  inputHash: string;
  manualEdit: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
};
export type CallRecord = {
  jobRunId: string | null;
  conceptId: number;
  panelId: string | null;
  stage: Stage;
  provider: string;
  model: string;
  promptVersion: string;
  requestSummary: unknown; // 프롬프트 길이·스키마 이름 등. 키·헤더 없음
  output: unknown;
  rawResponse: unknown;
  inputTokens: number | null;
  outputTokens: number | null;
  imageCount: number | null;
  costUsd: number;
  latencyMs: number;
  attempt: number;
  error: string | null;
  inputHash: string;
};
export type AssetKind = "panel_raw" | "panel_composed" | "episode_strip" | "segment" | "thumbnail" | "character_sheet" | "style_ref" | "manifest";
export type AssetRow = {
  id?: number;
  conceptId: number;
  scriptId: number;
  kind: AssetKind;
  panelId: string | null;
  storageKey: string;
  sha256: string;
  width: number | null;
  height: number | null;
  bytes: number;
  panelHash: string | null;
  stale: boolean;
};
export type ReviewRow = { conceptId: number; scriptId: number | null; gate: "script" | "publish"; decision: "approve" | "reject" | "edit"; before?: unknown; after?: unknown; reason?: string | null; actor: string };
export type PublishRow = {
  conceptId: number; scriptId: number; bibleVersion: number; manifestKey: string; thumbnailKey: string | null; episodeCount: number; panelCount: number;
  altTexts: Record<string, string>; textLayer: unknown; publishedBy: string;
};
export type WebtoonRow = PublishRow & { id: number; version: number; isActive: boolean; supersededBy: number | null };

export interface C2wStore {
  getJob(conceptId: number): Promise<ConceptJob | null>;
  saveJob(j: ConceptJob): Promise<void>;
  findCall(inputHash: string): Promise<{ output: unknown; model: string } | null>; // 성공 호출만
  saveCall(c: CallRecord): Promise<void>;
  latestScript(conceptId: number): Promise<ScriptRow | null>;
  getScript(id: number): Promise<ScriptRow | null>;
  insertScript(s: Omit<ScriptRow, "id" | "version">): Promise<ScriptRow>;
  approveScript(id: number, actor: string): Promise<void>;
  markStale(conceptId: number, exceptScriptId: number): Promise<number>;
  listAssets(scriptId: number): Promise<AssetRow[]>;
  findPanelAsset(panelHash: string): Promise<AssetRow | null>;
  saveAsset(a: AssetRow): Promise<AssetRow>;
  addReview(r: ReviewRow): Promise<void>;
  publish(r: PublishRow): Promise<WebtoonRow>; // 기존 활성 행 비활성화 + 새 행
}
export interface ObjectStorage {
  put(key: string, body: Uint8Array | string, contentType: string): Promise<void>;
}

export type RunCtx = {
  jobRunId: string | null;
  env: "dev" | "prod";
  store: C2wStore;
  writer: TextModel;
  verifier: TextModel;
  image?: ImageModel | null;
  detectText?: TextDetector | null;
  storage?: ObjectStorage | null;
  pricing: Record<string, Pricing>;
  budgetUsd?: number | null;
  spentUsd?: number;
  bible?: { version: number; hash: string; style: string; references?: { mimeType: string; data: Uint8Array }[] };
  onStage?: (s: Status) => void | Promise<void>;
};

export type Outcome = { conceptId: number; status: Status; reasons: ReviewReason[]; apiCalls: number; costUsd: number; scriptId: number | null; skippedLocked?: boolean; refused?: string };

export class GateError extends Error {
  status: number;
  constructor(message: string, status = 409) {
    super(message);
    this.status = status;
  }
}

export const emptyJob = (conceptId: number): ConceptJob => ({
  conceptId, status: "pending", inputHash: null, bundle: null, currentScriptId: null, currentVersion: 0, reviewReasons: [], retryCount: 0, lastJobRunId: null,
});

// model_call 멱등 키: 단계 입력 해시 + 단계 + 프롬프트 버전 + 공급자·모델
export const callHash = (p: { stage: Stage; inputHash: string; promptVersion: string; provider: string; model: string; context?: string }) =>
  sha256(JSON.stringify([p.stage, p.inputHash, p.promptVersion, p.provider, p.model, p.context ?? ""]));

type Calls = { apiCalls: number; costUsd: number };

async function callText<T>(ctx: RunCtx, m: TextModel, req: TextRequest, validate: (j: unknown) => string | null, conceptId: number, stageHash: string, acc: Calls): Promise<{ json: T | null; error?: string; model: string }> {
  const inputHash = callHash({ stage: req.stage, inputHash: stageHash, promptVersion: req.promptVersion, provider: m.provider, model: m.model });
  const cached = await ctx.store.findCall(inputHash);
  if (cached && validate(cached.output) == null) return { json: cached.output as T, model: cached.model }; // T10: 같은 입력이면 호출 0회
  if (ctx.budgetUsd != null && (ctx.spentUsd ?? 0) + acc.costUsd >= ctx.budgetUsd) return { json: null, error: "budget", model: m.model };
  const out: TextOutput = await m.generate(req, validate);
  const cost = m.provider === "mock" ? 0 : callCost(m.provider as "gemini" | "claude", out.usage, ctx.pricing);
  acc.apiCalls++;
  acc.costUsd += cost;
  await ctx.store.saveCall({
    jobRunId: ctx.jobRunId, conceptId, panelId: null, stage: req.stage, provider: m.provider, model: out.model, promptVersion: req.promptVersion,
    requestSummary: { systemChars: req.system.length, userChars: req.user.length, stageHash },
    output: out.error ? null : maskJson(out.json), rawResponse: maskJson(out.raw), inputTokens: out.usage?.inputTokens ?? null, outputTokens: out.usage?.outputTokens ?? null,
    imageCount: null, costUsd: cost, latencyMs: out.latencyMs, attempt: out.attempt ?? 1, error: out.error ? maskSecrets(out.error) : null, inputHash,
  });
  return { json: out.error ? null : (out.json as T), error: out.error, model: out.model };
}

async function setStatus(ctx: RunCtx, job: ConceptJob, status: Status, reasons?: ReviewReason[]) {
  job.status = status;
  if (reasons) job.reviewReasons = [...new Set(reasons)];
  job.lastJobRunId = ctx.jobRunId;
  await ctx.store.saveJob(job);
  await ctx.onStage?.(status);
}

const BUNDLE_REASONS: ReviewReason[] = ["no_index_bundle", "no_problem", "truncated", "formula_unconverted"];
const bundleReasons = (b: ConceptBundle): ReviewReason[] => b.flags.filter((f) => BUNDLE_REASONS.includes(f as ReviewReason)) as ReviewReason[];

// 단계 1~4: 묶음 → 개요 → 스크립트 → 검증(·수정 1회) → script_review(사람 승인 대기). 이미지는 만들지 않는다.
export async function runScriptStage(ctx: RunCtx, raw: RawConceptData, opts: { bundleOnly?: boolean } = {}): Promise<Outcome> {
  const conceptId = Number(raw.concept.id);
  const acc: Calls = { apiCalls: 0, costUsd: 0 };
  const job = (await ctx.store.getJob(conceptId)) ?? emptyJob(conceptId);
  const out = (status: Status, extra: Partial<Outcome> = {}): Outcome => ({ conceptId, status, reasons: job.reviewReasons, ...acc, scriptId: job.currentScriptId, ...extra });
  // 사람 게이트를 지난 개념은 재실행이 되돌리지 않는다
  if (AFTER_SCRIPT_GATE.includes(job.status)) return out(job.status, { skippedLocked: true });
  const latest = await ctx.store.latestScript(conceptId);
  if (latest?.manualEdit && job.status === "script_review") return out(job.status, { skippedLocked: true }); // 사람이 고친 스크립트 보존

  const { bundle, skip } = buildBundle(raw);
  job.bundle = bundle;
  job.inputHash = bundle.inputHash;
  const reasons = bundleReasons(bundle);
  if (skip) {
    await setStatus(ctx, job, "skipped_no_content", reasons);
    return out("skipped_no_content");
  }
  // dry-run(묶음만)은 이미 만든 스크립트의 검토 상태를 되돌리지 않는다
  if (opts.bundleOnly && job.currentScriptId) {
    job.lastJobRunId = ctx.jobRunId;
    await ctx.store.saveJob(job);
    return out(job.status);
  }
  await setStatus(ctx, job, "bundled", reasons);
  if (opts.bundleOnly) return out("bundled");

  // 같은 입력으로 이미 검토 대기 스크립트가 있으면 새로 만들지 않는다(T10)
  const sameModels = latest?.manualEdit || (latest?.writerModel === ctx.writer.model && latest?.verifierModel === ctx.verifier.model);
  if (latest && latest.inputHash === bundle.inputHash && latest.verification && sameModels) {
    const passed = !hasErrors(latest.verification.issues);
    job.currentScriptId = latest.id;
    job.currentVersion = latest.version;
    await setStatus(ctx, job, passed ? "script_review" : "verify_failed", passed ? reasons : [...reasons, "verify_error", "human_review"]);
    return out(job.status);
  }

  const fail = async (reason: ReviewReason, error?: string) => {
    job.retryCount++;
    await setStatus(ctx, job, error === "budget" ? "paused" : "error", [...reasons, error === "budget" ? "budget" : reason]);
    return out(job.status);
  };

  // 단계 2 개요(작성 모델)
  const o = await callText<Outline>(ctx, ctx.writer, outlineRequest(bundle), validateOutline, conceptId, bundle.inputHash, acc);
  if (!o.json) return fail(o.error === "not_configured" || !o.error?.startsWith("schema") ? "model_failed" : "outline_invalid", o.error);
  const outline = normalizeOutline(o.json);
  await setStatus(ctx, job, "outlined");

  // 단계 3 스크립트(작성 모델)
  const outlineHash = sha256(bundle.inputHash + JSON.stringify(outline));
  const s = await callText<Storyboard>(ctx, ctx.writer, scriptRequest(bundle, outline), validateStoryboard, conceptId, outlineHash, acc);
  if (!s.json) return fail(s.error?.startsWith("schema") ? "script_invalid" : "model_failed", s.error);
  let { storyboard, unconverted } = normalizeStoryboard(s.json, conceptId);
  await setStatus(ctx, job, "scripted");

  // 단계 4 검증(검증 모델 + 코드 검사) → error 면 작성 모델이 1회 수정 → 재검증
  const verify = async (sb: Storyboard): Promise<Verification | null> => {
    const v = await callText<Verification>(ctx, ctx.verifier, verifyRequest(bundle, sb), validateVerification, conceptId, sha256(bundle.inputHash + JSON.stringify(sb)), acc);
    return v.json ? mergeVerification(v.json, codeCheck(sb)) : null;
  };
  let verification = await verify(storyboard);
  if (!verification) return fail("model_failed");
  if (hasErrors(verification.issues)) {
    const errs: Issue[] = verification.issues.filter((i) => i.severity === "error");
    const r = await callText<Storyboard>(ctx, ctx.writer, reviseRequest(bundle, outline, storyboard, errs), validateStoryboard, conceptId, sha256(outlineHash + JSON.stringify(storyboard) + JSON.stringify(errs)), acc);
    if (r.json) {
      ({ storyboard, unconverted } = normalizeStoryboard(r.json, conceptId));
      const v2 = await verify(storyboard);
      if (!v2) return fail("model_failed");
      verification = v2;
    }
  }
  const failed = hasErrors(verification.issues);
  const script = await ctx.store.insertScript({
    conceptId, outline, storyboard, writerModel: ctx.writer.model, verifierModel: ctx.verifier.model, verification, inputHash: bundle.inputHash, manualEdit: false, approvedBy: null, approvedAt: null,
  });
  await ctx.store.markStale(conceptId, script.id); // T11: 이전 스크립트의 패널·합성본은 stale
  job.currentScriptId = script.id;
  job.currentVersion = script.version;
  const finalReasons: ReviewReason[] = [...reasons, ...(unconverted ? (["formula_unconverted"] as const) : []), ...(failed ? (["verify_error", "human_review"] as const) : [])];
  // 통과해도 사람 승인 대기(D3). 승인 전에는 이미지 생성 금지.
  await setStatus(ctx, job, failed ? "verify_failed" : "script_review", finalReasons);
  return out(job.status, { scriptId: script.id });
}

// ── 사람 게이트(검토 화면에서만 호출. CLI 에는 --approve 가 없다) ──
export async function reviewScript(store: C2wStore, conceptId: number, decision: "approve" | "reject", actor: string, reason?: string): Promise<ConceptJob> {
  const job = await store.getJob(conceptId);
  if (!job?.currentScriptId) throw new GateError("검토할 스크립트가 없습니다.", 404);
  if (!["script_review", "verify_failed"].includes(job.status)) throw new GateError(`스크립트 검토 단계가 아닙니다(현재 ${job.status}).`);
  if (decision === "approve") {
    await store.approveScript(job.currentScriptId, actor);
    job.status = "script_approved";
  } else job.status = "rejected";
  await store.addReview({ conceptId, scriptId: job.currentScriptId, gate: "script", decision, reason: reason ?? null, actor });
  await store.saveJob(job);
  return job;
}

// 사람이 고친 스크립트: 새 버전(manual_edit), 이전 패널 stale, 다시 script_review
export async function editScript(store: C2wStore, conceptId: number, storyboardJson: unknown, actor: string, reason?: string): Promise<{ job: ConceptJob; script: ScriptRow; issues: Issue[] }> {
  const job = await store.getJob(conceptId);
  if (!job?.currentScriptId) throw new GateError("수정할 스크립트가 없습니다.", 404);
  const bad = validateStoryboard(storyboardJson);
  if (bad) throw new GateError(`스크립트 형식 오류: ${bad}`, 400);
  const prev = (await store.getScript(job.currentScriptId))!;
  const { storyboard } = normalizeStoryboard(storyboardJson, conceptId);
  const issues = codeCheck(storyboard);
  const script = await store.insertScript({ ...prev, storyboard, verification: { verdict: hasErrors(issues) ? "fix" : "pass", issues }, manualEdit: true, approvedBy: null, approvedAt: null });
  await store.markStale(conceptId, script.id);
  await store.addReview({ conceptId, scriptId: script.id, gate: "script", decision: "edit", before: prev.storyboard, after: storyboard, reason: reason ?? null, actor });
  job.currentScriptId = script.id;
  job.currentVersion = script.version;
  job.status = "script_review";
  await store.saveJob(job);
  return { job, script, issues };
}

export async function reviewPublish(store: C2wStore, conceptId: number, decision: "approve" | "reject", actor: string, reason?: string): Promise<ConceptJob> {
  const job = await store.getJob(conceptId);
  if (!job || job.status !== "qa_review") throw new GateError(`게시 검토 단계가 아닙니다(현재 ${job?.status ?? "없음"}).`);
  job.status = decision === "approve" ? "approved" : "rejected";
  await store.addReview({ conceptId, scriptId: job.currentScriptId, gate: "publish", decision, reason: reason ?? null, actor });
  await store.saveJob(job);
  return job;
}

// ── 단계 6 패널 이미지 ──
export const RENDER_VERSION = "c2w-render-v1";
export const MAX_TEXT_REGEN = 2;
export const panelHash = (p: Panel, bibleHash: string, model: string) => sha256(JSON.stringify([p.id, p.imagePrompt, p.aspect, p.characters.map((c) => c.id).sort(), bibleHash, model, RENDER_VERSION]));
export const storageBase = (env: string, conceptId: number, version: number) => `${(process.env.C2W_S3_PREFIX || "webtoon/").replace(/\/?$/, "/")}${env}/concepts/${conceptId}/v${version}/`.normalize("NFC");
const soften = (prompt: string) => `${prompt}\n(부드럽고 안전한 학습 만화 장면, 폭력·선정성 없음)`;

export type RenderOutcome = Outcome & { rendered: string[]; reused: string[]; failedPanels: { panelId: string; error: string }[]; textFlagged: string[]; imageCalls: number };

export async function runRender(ctx: RunCtx, conceptId: number): Promise<RenderOutcome> {
  const job = await ctx.store.getJob(conceptId);
  const base = { conceptId, apiCalls: 0, costUsd: 0, rendered: [], reused: [], failedPanels: [], textFlagged: [], imageCalls: 0 };
  // T9: 스크립트 승인 전에는 거부, 이미지 호출 0회
  if (!job || job.status !== "script_approved" || !job.currentScriptId) {
    return { ...base, status: job?.status ?? "pending", reasons: job?.reviewReasons ?? [], scriptId: job?.currentScriptId ?? null, refused: "스크립트가 승인되지 않았습니다(script_approved 만 렌더)." };
  }
  if (!ctx.image) throw new Error("이미지 어댑터가 없습니다.");
  const script = (await ctx.store.getScript(job.currentScriptId))!;
  const bible = ctx.bible ?? { version: 0, hash: "none", style: "" };
  const r: RenderOutcome = { ...base, status: job.status, reasons: [], scriptId: script.id };
  for (const p of script.storyboard.episodes.flatMap((e) => e.panels)) {
    const ph = panelHash(p, bible.hash, ctx.image.model);
    const have = await ctx.store.findPanelAsset(ph);
    if (have && !have.stale && have.scriptId === script.id) {
      r.reused.push(p.id); // T13: 성공 패널 보존
      continue;
    }
    let prompt = p.imagePrompt;
    let softened = false;
    let png: Uint8Array | null = null;
    let lastError = "";
    let textHits = 0;
    for (let attempt = 1; attempt <= 1 + MAX_TEXT_REGEN + 1; attempt++) {
      const o = await ctx.image.generate({ panelId: p.id, prompt: `${prompt}\n장면: ${p.scene}`, aspect: p.aspect, referenceHashes: [bible.hash], references: bible.references });
      const cost = o.usage && ctx.image.provider !== "mock" ? callCost((ctx.pricing.gemini_image ? "gemini_image" : "gemini") as "gemini", o.usage, ctx.pricing) : 0;
      r.imageCalls++;
      r.apiCalls++;
      r.costUsd += cost;
      await ctx.store.saveCall({
        jobRunId: ctx.jobRunId, conceptId, panelId: p.id, stage: "image", provider: ctx.image.provider, model: o.model, promptVersion: RENDER_VERSION,
        requestSummary: { promptChars: prompt.length, aspect: p.aspect, bibleVersion: bible.version }, output: o.png ? { bytes: o.png.length } : null, rawResponse: null,
        inputTokens: o.usage?.inputTokens ?? null, outputTokens: o.usage?.outputTokens ?? null, imageCount: o.png ? 1 : 0, costUsd: cost, latencyMs: o.latencyMs, attempt,
        error: o.error ?? null, inputHash: sha256(ph + ":" + attempt + ":" + (ctx.jobRunId ?? "")),
      });
      if (o.error === "safety_block" && !softened) {
        softened = true; // 프롬프트 완화 1회
        prompt = soften(prompt);
        continue;
      }
      if (!o.png) {
        lastError = o.error ?? "no_image";
        break;
      }
      if (ctx.detectText && (await ctx.detectText(o.png))) {
        textHits++;
        lastError = "text_in_image";
        if (textHits > MAX_TEXT_REGEN) break; // T12: 재생성 최대 2회 → 사람 확인
        continue;
      }
      png = o.png;
      break;
    }
    if (!png) {
      r.failedPanels.push({ panelId: p.id, error: lastError });
      if (lastError === "text_in_image") r.textFlagged.push(p.id);
      continue;
    }
    const key = `${storageBase(ctx.env, conceptId, script.version)}panels/${p.id}.raw.png`;
    await ctx.storage?.put(key, png, "image/png");
    await ctx.store.saveAsset({ conceptId, scriptId: script.id, kind: "panel_raw", panelId: p.id, storageKey: key, sha256: sha256(Buffer.from(png).toString("base64")), width: null, height: null, bytes: png.length, panelHash: ph, stale: false });
    r.rendered.push(p.id);
  }
  const reasons: ReviewReason[] = [...(r.failedPanels.length ? (["image_failed"] as const) : []), ...(r.textFlagged.length ? (["text_in_image", "human_review"] as const) : [])];
  job.reviewReasons = [...new Set(reasons)];
  job.lastJobRunId = ctx.jobRunId;
  if (!r.failedPanels.length) job.status = "rendered";
  await ctx.store.saveJob(job);
  return { ...r, status: job.status, reasons: job.reviewReasons };
}

// ── 단계 7~9 합성·레이아웃·자동 QA ──
const layoutWidth = () => Number(process.env.C2W_WIDTH) || LAYOUT.width; // D7: 800(대안 690)
export type Manifest = {
  conceptId: number; version: number; scriptId: number; bibleVersion: number; composeVersion: string; width: number;
  episodes: { no: number; height: number; segments: { no: number; top: number; height: number; panelIds: string[]; key: string }[] }[];
  panels: { id: string; episodeNo: number; top: number; width: number; height: number; rawKey: string | null; altText: string }[];
  textLayer: Layout["panels"];
  thumbnailKey: string | null;
};

export async function runCompose(ctx: RunCtx, conceptId: number): Promise<Outcome & { manifest?: Manifest; qa: Layout["qa"] }> {
  const job = await ctx.store.getJob(conceptId);
  if (!job || job.status !== "rendered" || !job.currentScriptId) return { conceptId, status: job?.status ?? "pending", reasons: job?.reviewReasons ?? [], apiCalls: 0, costUsd: 0, scriptId: job?.currentScriptId ?? null, refused: "rendered 상태만 합성합니다.", qa: [] };
  const script = (await ctx.store.getScript(job.currentScriptId))!;
  const assets = (await ctx.store.listAssets(script.id)).filter((a) => a.kind === "panel_raw" && !a.stale);
  const byPanel = new Map(assets.map((a) => [a.panelId, a]));
  const layout = layoutStoryboard(script.storyboard, (id) => {
    const a = byPanel.get(id);
    return a?.width && a.height ? { width: a.width, height: a.height } : null;
  }, layoutWidth());
  const qa = [...layout.qa, ...textLayerCovers(script.storyboard, layout)];
  const base = storageBase(ctx.env, conceptId, script.version);
  const manifest: Manifest = {
    conceptId, version: script.version, scriptId: script.id, bibleVersion: ctx.bible?.version ?? 0, composeVersion: COMPOSE_VERSION, width: layout.width,
    episodes: script.storyboard.episodes.map((e) => ({
      no: e.no,
      height: layout.episodeHeights[e.no],
      segments: layout.segments.filter((s) => s.episodeNo === e.no).map((s) => ({ no: s.no, top: s.top, height: s.height, panelIds: s.panelIds, key: `${base}episodes/${e.no}/seg-${s.no}.webp` })),
    })),
    panels: layout.panels.map((p) => ({ id: p.panelId, episodeNo: p.episodeNo, top: p.top, width: p.width, height: p.height, rawKey: byPanel.get(p.panelId)?.storageKey ?? null, altText: p.altText })),
    textLayer: layout.panels,
    thumbnailKey: `${base}thumbnail.webp`,
  };
  const body = JSON.stringify(manifest);
  await ctx.storage?.put(`${base}manifest.json`, body, "application/json");
  await ctx.store.saveAsset({ conceptId, scriptId: script.id, kind: "manifest", panelId: null, storageKey: `${base}manifest.json`, sha256: sha256(body), width: null, height: null, bytes: body.length, panelHash: null, stale: false });
  const reasons = new Set<ReviewReason>(job.reviewReasons);
  if (qa.some((q) => q.code === "bubble_overflow")) reasons.add("bubble_overflow");
  if (qa.some((q) => q.code === "bubble_overlap")) reasons.add("bubble_overlap");
  job.reviewReasons = [...reasons];
  job.status = "qa_review"; // composed → 자동 QA 끝 → 게시 승인 대기
  job.lastJobRunId = ctx.jobRunId;
  await ctx.store.saveJob(job);
  return { conceptId, status: job.status, reasons: job.reviewReasons, apiCalls: 0, costUsd: 0, scriptId: script.id, manifest, qa };
}

// ── 단계 10 게시: approved 만 ──
export async function runPublish(ctx: RunCtx, conceptId: number, actor: string): Promise<Outcome & { webtoon?: WebtoonRow }> {
  const job = await ctx.store.getJob(conceptId);
  if (!job || job.status !== "approved" || !job.currentScriptId) return { conceptId, status: job?.status ?? "pending", reasons: job?.reviewReasons ?? [], apiCalls: 0, costUsd: 0, scriptId: job?.currentScriptId ?? null, refused: "게시 승인(approved)된 개념만 게시합니다." };
  const script = (await ctx.store.getScript(job.currentScriptId))!;
  const manifest = (await ctx.store.listAssets(script.id)).find((a) => a.kind === "manifest" && !a.stale);
  if (!manifest) throw new GateError("manifest 가 없습니다(compose 먼저).");
  const panels = script.storyboard.episodes.flatMap((e) => e.panels);
  const layout = layoutStoryboard(script.storyboard, () => null, layoutWidth());
  const webtoon = await ctx.store.publish({
    conceptId, scriptId: script.id, bibleVersion: ctx.bible?.version ?? 0, manifestKey: manifest.storageKey, thumbnailKey: `${storageBase(ctx.env, conceptId, script.version)}thumbnail.webp`,
    episodeCount: script.storyboard.episodes.length, panelCount: panels.length, altTexts: Object.fromEntries(panels.map((p) => [p.id, p.altText])), textLayer: layout.panels, publishedBy: actor,
  });
  job.status = "published";
  job.lastJobRunId = ctx.jobRunId;
  await ctx.store.saveJob(job);
  return { conceptId, status: "published", reasons: job.reviewReasons, apiCalls: 0, costUsd: 0, scriptId: script.id, webtoon };
}

export { PROMPT_VERSIONS };
