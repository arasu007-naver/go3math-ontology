import { sha256 } from "../e2c/hash.ts";
import type { Pricing } from "../e2c/config.ts";
import { callCost } from "../p2c/cost.ts";
import { buildBundle, type RawConceptData } from "./bundle.ts";
import { panelRatioHeightRange } from "./editLimits.ts";
import { BOARD_WIDTH, COMPOSE_VERSION, LAYOUT, layoutStoryboard, ratio, RASTER_VERSION, SEGMENT_MAX_BYTES, textLayerCovers, type Layout } from "./layout.ts";
import type { Rasterizer } from "./raster.ts";
import type { BoardText } from "./boardText.ts";
import { fetchBoardImage, type FetchedImage } from "./boardImage.ts";
import { checkText, describeText } from "./textCheck.ts";
import { castText, pickReferences, type Bible, type SheetImage } from "./bible.ts";
import { maskJson, maskSecrets } from "./mask.ts";
import { beatSpec, pinImageNarration, pinOverviewBoard, type BeatSpec } from "./beats.ts";
import { fillUnits, parseUnits, validateUnitStoryboard, type UnitStoryboard } from "./msUnits.ts";
import { outlineRequest, PROMPT_VERSIONS, reviseRequest, scriptRequest, unitReviseRequest, unitScriptRequest, verifyRequest } from "./prompt.ts";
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
  manuscript?: string | null; // 사람이 쓴 원고(원고로 만든 스크립트만)
};
export type CallRecord = {
  jobRunId: string | null;
  conceptId: number | null; // 바이블 시트는 개념이 없다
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
  title: string | null; // 웹툰 제목(개념 제목과 따로). 없으면 화면은 개념 제목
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
  publish(r: PublishRow, opts?: { expectActiveVersion?: number }): Promise<WebtoonRow>; // 기존 활성 행 비활성화 + 새 행. expectActiveVersion: 잠금 안에서 활성 버전이 다르면 409
  listWebtoons(conceptId: number): Promise<WebtoonRow[]>; // 그 개념의 게시 행 전부(최신 버전 먼저)
}
export interface ObjectStorage {
  put(key: string, body: Uint8Array | string, contentType: string): Promise<void>;
  get?(key: string): Promise<Uint8Array | null>; // 합성 단계가 원본 패널을 다시 읽는다
  delete?(key: string): Promise<void>; // 뷰어 편집이 쓰지 않게 된 편집 그림을 지운다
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
  rasterizer?: Rasterizer | null; // 없으면 compose 는 레이아웃·텍스트 레이어·manifest 만 만든다(dry-run)
  pricing: Record<string, Pricing>;
  budgetUsd?: number | null;
  spentUsd?: number;
  // 승인된 캐릭터 바이블(bibleRunner.loadBibleForRender). sheets 가 있으면 패널마다 등장 인물 시트를 참조로 고른다.
  bible?: { version: number; hash: string; style: string; references?: { mimeType: string; data: Uint8Array }[]; bible?: Bible; sheets?: SheetImage[] };
  // 합성에서 매니페스트에 적을 승인된 바이블 버전(시트 바이트 없이). bible 이 있으면 그쪽이 우선.
  bibleVersion?: number;
  onStage?: (s: Status) => void | Promise<void>;
  fetchImage?: (src: string) => Promise<FetchedImage>; // 이미지 판서용 원고 이미지 받기(기본 fetchBoardImage)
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

async function callText<T>(ctx: RunCtx, m: TextModel, req: TextRequest, validate: (j: unknown) => string | null, conceptId: number, stageHash: string, acc: Calls, noCache = false): Promise<{ json: T | null; error?: string; model: string }> {
  const inputHash = callHash({ stage: req.stage, inputHash: stageHash, promptVersion: req.promptVersion, provider: m.provider, model: m.model });
  const cached = noCache ? null : await ctx.store.findCall(inputHash);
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
export async function runScriptStage(ctx: RunCtx, raw: RawConceptData, opts: { bundleOnly?: boolean; manuscript?: string; force?: boolean } = {}): Promise<Outcome> {
  const conceptId = Number(raw.concept.id);
  const acc: Calls = { apiCalls: 0, costUsd: 0 };
  const job = (await ctx.store.getJob(conceptId)) ?? emptyJob(conceptId);
  const out = (status: Status, extra: Partial<Outcome> = {}): Outcome => ({ conceptId, status, reasons: job.reviewReasons, ...acc, scriptId: job.currentScriptId, ...extra });
  // 사람 게이트를 지난 개념은 재실행이 되돌리지 않는다
  const forced = !!(opts.force && opts.manuscript && !opts.bundleOnly); // 원고 '작성' 재작업: 잠금·T10·호출 캐시를 건너뛴다
  if (!forced && AFTER_SCRIPT_GATE.includes(job.status)) return out(job.status, { skippedLocked: true });
  const latest = await ctx.store.latestScript(conceptId);
  if (!opts.manuscript && latest?.manualEdit && job.status === "script_review") return out(job.status, { skippedLocked: true }); // 사람이 고친 스크립트 보존

  const { bundle, skip } = buildBundle(raw);
  const manuscript = opts.bundleOnly ? undefined : opts.manuscript;
  const effHash = manuscript ? sha256(bundle.inputHash + "\u0000manuscript\u0000" + manuscript) : bundle.inputHash;
  job.bundle = bundle;
  job.inputHash = effHash;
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
  if (!forced && latest && latest.inputHash === effHash && latest.verification && sameModels) {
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
  const spec = beatSpec(manuscript); // 원고 템플릿(default·순서·열거)의 beat 구성
  const o = await callText<Outline>(ctx, ctx.writer, outlineRequest(bundle, manuscript), (j) => validateOutline(j, spec), conceptId, effHash, acc, forced);
  if (!o.json) return fail(o.error === "not_configured" || !o.error?.startsWith("schema") ? "model_failed" : "outline_invalid", o.error);
  const outline = normalizeOutline(o.json);
  await setStatus(ctx, job, "outlined");

  // 단계 3 스크립트(작성 모델)
  const outlineHash = sha256(effHash + JSON.stringify(outline));
  const units = parseUnits(manuscript); // 원고 [진행]이 있으면 대사를 그대로 쓴다: 모델은 단위 번호와 연출만 고른다
  let storyboard: Storyboard;
  let unconverted = 0;
  let verification: Verification;
  if (units && manuscript) {
    const s = await callText<UnitStoryboard>(ctx, ctx.writer, unitScriptRequest(bundle, outline, manuscript, units), validateUnitStoryboard, conceptId, outlineHash, acc, forced);
    if (!s.json) return fail(s.error?.startsWith("schema") ? "script_invalid" : "model_failed", s.error);
    let raw = s.json;
    const check = (u: UnitStoryboard) => {
      const f = fillUnits(u, units, manuscript, conceptId);
      return { storyboard: f.storyboard, issues: [...f.issues, ...codeCheck(f.storyboard, spec)] };
    };
    let filled = check(raw);
    await setStatus(ctx, job, "scripted");
    // 단계 4 코드 검사 → error 면 작성 모델이 1회 수정(단위 번호·연출만) → 검증 모델 1회
    if (hasErrors(filled.issues)) {
      const errs = filled.issues.filter((i) => i.severity === "error");
      const r = await callText<UnitStoryboard>(ctx, ctx.writer, unitReviseRequest(bundle, outline, manuscript, units, raw, errs), validateUnitStoryboard, conceptId, sha256(outlineHash + JSON.stringify(raw) + JSON.stringify(errs)), acc, forced);
      if (r.json) {
        raw = r.json;
        filled = check(raw);
      }
    }
    storyboard = filled.storyboard;
    const v = await callText<Verification>(ctx, ctx.verifier, verifyRequest(bundle, storyboard), validateVerification, conceptId, sha256(effHash + JSON.stringify(storyboard)), acc, forced);
    if (!v.json) return fail("model_failed");
    // 글은 사람이 쓴 원고 그대로라 모델이 고칠 수 없다: 검증 모델의 지적은 경고로 사람 검토에 넘긴다
    verification = mergeVerification({ verdict: "pass", issues: v.json.issues.map((i) => ({ ...i, severity: "warning" as const })) }, filled.issues);
  } else {
    const s = await callText<Storyboard>(ctx, ctx.writer, scriptRequest(bundle, outline, manuscript), validateStoryboard, conceptId, outlineHash, acc, forced);
    if (!s.json) return fail(s.error?.startsWith("schema") ? "script_invalid" : "model_failed", s.error);
    ({ storyboard, unconverted } = normalizeStoryboard(s.json, conceptId));
    storyboard = pinImageNarration(pinOverviewBoard(storyboard, manuscript), manuscript); // overview 판서는 원고의 대제목·칠판 내용 그대로
    await setStatus(ctx, job, "scripted");

    // 단계 4 검증(검증 모델 + 코드 검사) → error 면 작성 모델이 1회 수정 → 재검증
    const verify = async (sb: Storyboard): Promise<Verification | null> => {
      const v = await callText<Verification>(ctx, ctx.verifier, verifyRequest(bundle, sb), validateVerification, conceptId, sha256(effHash + JSON.stringify(sb)), acc, forced);
      return v.json ? mergeVerification(v.json, codeCheck(sb, spec)) : null;
    };
    const v1 = await verify(storyboard);
    if (!v1) return fail("model_failed");
    verification = v1;
    if (hasErrors(verification.issues)) {
      const errs: Issue[] = verification.issues.filter((i) => i.severity === "error");
      const r = await callText<Storyboard>(ctx, ctx.writer, reviseRequest(bundle, outline, storyboard, errs, manuscript), validateStoryboard, conceptId, sha256(outlineHash + JSON.stringify(storyboard) + JSON.stringify(errs)), acc, forced);
      if (r.json) {
        ({ storyboard, unconverted } = normalizeStoryboard(r.json, conceptId));
        storyboard = pinImageNarration(pinOverviewBoard(storyboard, manuscript), manuscript);
        const v2 = await verify(storyboard);
        if (!v2) return fail("model_failed");
        verification = v2;
      }
    }
  }
  const failed = hasErrors(verification.issues);
  const script = await ctx.store.insertScript({
    conceptId, outline, storyboard, writerModel: ctx.writer.model, verifierModel: ctx.verifier.model, verification, inputHash: effHash, manualEdit: false, approvedBy: null, approvedAt: null, manuscript: manuscript ?? null,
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
  const issues = codeCheck(storyboard, beatSpec(prev.manuscript));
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
// 이미지 단가 키: 공급자별(gemini_image, openai_image), 없으면 gemini_image → gemini
export const imagePricingKey = (provider: string, pricing: Record<string, Pricing>) =>
  (pricing[`${provider}_image`] ? `${provider}_image` : pricing.gemini_image ? "gemini_image" : "gemini") as "gemini";
export const MAX_TEXT_REGEN = 2;
export const panelHash = (p: Panel, bibleHash: string, model: string) => sha256(JSON.stringify([p.id, p.imagePrompt, p.aspect, p.characters.map((c) => c.id).sort(), bibleHash, model, RENDER_VERSION]));
export const storageBase = (env: string, conceptId: number, version: number) => `${(process.env.C2W_S3_PREFIX || "webtoon/").replace(/\/?$/, "/")}${env}/concepts/${conceptId}/v${version}/`.normalize("NFC");
const soften = (prompt: string) => `${prompt}\n(부드럽고 안전한 학습 만화 장면, 폭력·선정성 없음)`;

export type RenderOutcome = Outcome & {
  rendered: string[]; reused: string[]; failedPanels: { panelId: string; error: string }[]; textFlagged: string[]; imageCalls: number;
  detectCalls: number; detectFailed: { panelId: string; error: string }[]; // 검출기 오류: 그림은 두고 사람 확인
  budgetStopped?: string[]; // 예산에 닿아 그리지 않은 패널(다음 실행에서 이어 그림)
  boardFlagged: { panelId: string; reason: string }[]; // 판서 패널: 이미지 못 받음·판서 넘침(그림은 두고 사람 확인)
  boardPending: string[]; // 이미지를 처음 못 받은 판서 패널: rendered 로 넘어가지 않고 다시 렌더하면 다시 받는다
};

export async function runRender(ctx: RunCtx, conceptId: number): Promise<RenderOutcome> {
  const job = await ctx.store.getJob(conceptId);
  const base = { conceptId, apiCalls: 0, costUsd: 0, rendered: [], reused: [], failedPanels: [], textFlagged: [], imageCalls: 0, detectCalls: 0, detectFailed: [], boardFlagged: [], boardPending: [] };
  // T9: 스크립트 승인 전에는 거부, 이미지 호출 0회
  if (!job || job.status !== "script_approved" || !job.currentScriptId) {
    return { ...base, status: job?.status ?? "pending", reasons: job?.reviewReasons ?? [], scriptId: job?.currentScriptId ?? null, refused: "스크립트가 승인되지 않았습니다(script_approved 만 렌더)." };
  }
  if (!ctx.image) throw new Error("이미지 어댑터가 없습니다.");
  const script = (await ctx.store.getScript(job.currentScriptId))!;
  const bible: NonNullable<RunCtx["bible"]> = ctx.bible ?? { version: 0, hash: "none", style: "" };
  const r: RenderOutcome = { ...base, status: job.status, reasons: [], scriptId: script.id };
  const overBudget = () => ctx.budgetUsd != null && (ctx.spentUsd ?? 0) + r.costUsd >= ctx.budgetUsd;
  const spec = beatSpec(script.manuscript);
  for (const p of script.storyboard.episodes.flatMap((e) => e.panels)) {
    if (p.board) {
      await renderBoard(ctx, p, spec, script, conceptId, r); // 판서 패널: 이미지 모델 없이 칠판(비용 0, 예산 무관)
      continue;
    }
    const ph = panelHash(p, bible.hash, ctx.image.model);
    const have = await ctx.store.findPanelAsset(ph);
    if (have && !have.stale && have.scriptId === script.id) {
      r.reused.push(p.id); // T13: 성공 패널 보존
      continue;
    }
    if (overBudget()) {
      (r.budgetStopped ??= []).push(p.id); // 예산: 남은 패널은 그리지 않는다(성공분은 보존, 다시 실행하면 이어서)
      continue;
    }
    let prompt = p.imagePrompt;
    let softened = false;
    let png: Uint8Array | null = null;
    let lastError = "";
    let textHits = 0;
    for (let attempt = 1; attempt <= 1 + MAX_TEXT_REGEN + 1; attempt++) {
      const refs = bible.sheets ? pickReferences(bible.sheets, p.characters.map((c) => c.id), p.background) : bible.references;
      const lead = [bible.style, bible.bible ? castText(bible.bible, p.characters.map((c) => c.id)) : ""].filter(Boolean).join("\n");
      const o = await ctx.image.generate({ panelId: p.id, prompt: `${lead ? lead + "\n" : ""}${prompt}\n장면: ${p.scene}`, aspect: p.aspect, referenceHashes: [bible.hash], references: refs });
      const cost = o.usage && ctx.image.provider !== "mock" ? callCost(imagePricingKey(ctx.image.provider, ctx.pricing), o.usage, ctx.pricing) : 0;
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
      const tc = await checkText(ctx, { conceptId, panelId: p.id }, o.png, attempt);
      if (tc) {
        if (!tc.cached) {
          r.detectCalls++;
          r.apiCalls++;
          r.costUsd += tc.costUsd;
        }
        if (tc.detection.error) {
          r.detectFailed.push({ panelId: p.id, error: tc.detection.error }); // 판정 못 함: 통과시키지 않고 사람 확인
        } else if (tc.detection.hasText) {
          textHits++;
          lastError = describeText(tc.detection);
          if (textHits > MAX_TEXT_REGEN) break; // T12: 재생성 최대 2회 → 사람 확인
          continue;
        }
      }
      png = o.png;
      break;
    }
    if (!png) {
      r.failedPanels.push({ panelId: p.id, error: lastError });
      if (lastError.startsWith("text_in_image")) r.textFlagged.push(p.id);
      continue;
    }
    const key = `${storageBase(ctx.env, conceptId, script.version)}panels/${p.id}.raw.png`;
    await ctx.storage?.put(key, png, "image/png");
    const dim = ctx.rasterizer ? await ctx.rasterizer.probe(png).catch(() => null) : null;
    await ctx.store.saveAsset({ conceptId, scriptId: script.id, kind: "panel_raw", panelId: p.id, storageKey: key, sha256: sha256(Buffer.from(png).toString("base64")), width: dim?.width || null, height: dim?.height || null, bytes: png.length, panelHash: ph, stale: false });
    r.rendered.push(p.id);
  }
  const reasons: ReviewReason[] = [
    ...(r.failedPanels.length ? (["image_failed"] as const) : []),
    ...(r.textFlagged.length ? (["text_in_image", "human_review"] as const) : []),
    ...(r.detectFailed.length ? (["human_review"] as const) : []),
    ...(r.boardFlagged.length ? (["human_review"] as const) : []),
    ...(r.boardPending.length ? (["image_failed"] as const) : []),
    ...(r.budgetStopped?.length ? (["budget"] as const) : []),
  ];
  job.reviewReasons = [...new Set(reasons)];
  job.lastJobRunId = ctx.jobRunId;
  if (!r.failedPanels.length && !r.budgetStopped?.length && !r.boardPending.length) job.status = "rendered";
  await ctx.store.saveJob(job);
  return { ...r, status: job.status, reasons: job.reviewReasons };
}

// ── 판서 패널 렌더 ── 칠판을 코드로 그린다. 이미지 판서는 원고 이미지를 받아 붙이고, 못 받으면 빈 칠판 + 사람 확인.
// 못 받은 자산은 panelHash 에 ":unavailable" 을 붙여 저장해, 다음 렌더 때 정상 hash 로 찾지 못하고 다시 받아 본다.
export const BOARD_VERSION = "c2w-board-v2"; // v2: 판서 글꼴 최대 96px
export const boardHash = (p: Panel, src: string) => sha256(JSON.stringify([p.id, p.board, p.aspect, src, BOARD_VERSION]));
export function boardSize(aspect: string) {
  const { min, max } = panelRatioHeightRange(BOARD_WIDTH);
  return { width: BOARD_WIDTH, height: Math.min(max, Math.max(min, Math.round(BOARD_WIDTH / ratio(aspect)))) };
}

async function renderBoard(ctx: RunCtx, p: Panel, spec: BeatSpec, script: ScriptRow, conceptId: number, r: RenderOutcome): Promise<void> {
  const b = p.board!;
  const src = b.kind === "image" ? (spec.images[(b.image ?? 0) - 1]?.src ?? "") : "";
  const ph = boardHash(p, src);
  const have = await ctx.store.findPanelAsset(ph);
  if (have && !have.stale && have.scriptId === script.id) {
    r.reused.push(p.id);
    return;
  }
  if (!ctx.rasterizer) {
    r.failedPanels.push({ panelId: p.id, error: "no_rasterizer" });
    return;
  }
  let image: Uint8Array | null = null;
  let unavailable = "";
  if (b.kind === "image") {
    const got = src ? await (ctx.fetchImage ?? fetchBoardImage)(src).catch((e: Error) => ({ error: `fetch:${e.message}` })) : { error: "no_source" };
    if ("bytes" in got) image = got.bytes;
    else unavailable = got.error;
  }
  const size = boardSize(p.aspect);
  const draw = (img: Uint8Array | null) => ctx.rasterizer!.board({ panelId: p.id, ...size, kind: b.kind, lines: b.lines, image: img, caption: b.caption });
  let drawn;
  try {
    drawn = await draw(image);
  } catch {
    if (!image) throw new Error(`판서 패널 ${p.id} 를 그리지 못했습니다.`);
    unavailable = "bad_image"; // 받은 바이트가 그림이 아니다
    drawn = await draw(null);
  }
  // 저장 전에 이전에도 못 받았는지 본다(방금 저장한 자산과 헷갈리지 않게)
  const prior = unavailable ? await ctx.store.findPanelAsset(`${ph}:unavailable`) : null;
  const key = `${storageBase(ctx.env, conceptId, script.version)}panels/${p.id}.raw.png`;
  await ctx.storage?.put(key, drawn.png, "image/png");
  await ctx.store.saveAsset({ conceptId, scriptId: script.id, kind: "panel_raw", panelId: p.id, storageKey: key, sha256: sha256(Buffer.from(drawn.png).toString("base64")), width: size.width, height: size.height, bytes: drawn.png.length, panelHash: unavailable ? `${ph}:unavailable` : ph, stale: false });
  if (unavailable) {
    r.boardFlagged.push({ panelId: p.id, reason: `image_unavailable:${unavailable}` });
    // 처음 못 받았으면 rendered 로 넘어가지 않는다(다시 렌더하면 다시 받는다). 이미 한 번 못 받았던 이미지면 빈 칠판으로 확정
    if (!(prior && !prior.stale && prior.scriptId === script.id)) r.boardPending.push(p.id);
  }
  if (drawn.overflow) r.boardFlagged.push({ panelId: p.id, reason: "board_overflow" });
  r.rendered.push(p.id);
}

// ── 단계 7~9 합성·레이아웃·자동 QA ──
const layoutWidth = () => Number(process.env.C2W_WIDTH) || LAYOUT.width; // D7: 800(대안 690)
export type Manifest = {
  conceptId: number; version: number; scriptId: number; bibleVersion: number; composeVersion: string; rasterVersion: string | null; width: number;
  episodes: { no: number; height: number; stripKey: string | null; segments: { no: number; top: number; height: number; panelIds: string[]; key: string; bytes: number | null; format: string }[] }[];
  panels: { id: string; episodeNo: number; top: number; width: number; height: number; rawKey: string | null; composedKey: string | null; altText: string; board?: { kind: "text" | "image"; lines?: string[]; caption?: string }; edit?: PanelEditState }[];
  textLayer: Layout["panels"];
  thumbnailKey: string | null;
};

// 뷰어 편집 게시가 남기는 패널 편집 상태(앱은 읽지 않는다): 다음 편집에서 원본·말풍선·덧그림·잘라내기·캔버스를 되살린다
export type PanelEditState = {
  source: "board" | "note" | "edited";
  rawKey?: string | null; baseKey?: string; editLayer?: Layout["panels"][number]; overlay?: unknown; crop?: { top: number; bottom: number }; // edited
  canvas?: unknown; // board·note
  board?: { lines: string[]; items?: BoardText[] }; // edited: 글 판서 패널의 고친 칠판 글(텍스트 객체)
};

const MIME = { webp: "image/webp", png: "image/png" } as const;
export const THUMB_WIDTH = 400;

export async function runCompose(ctx: RunCtx, conceptId: number): Promise<Outcome & { manifest?: Manifest; qa: Layout["qa"] }> {
  const job = await ctx.store.getJob(conceptId);
  if (!job || job.status !== "rendered" || !job.currentScriptId) return { conceptId, status: job?.status ?? "pending", reasons: job?.reviewReasons ?? [], apiCalls: 0, costUsd: 0, scriptId: job?.currentScriptId ?? null, refused: "rendered 상태만 합성합니다.", qa: [] };
  const script = (await ctx.store.getScript(job.currentScriptId))!;
  const assets = (await ctx.store.listAssets(script.id)).filter((a) => a.kind === "panel_raw" && !a.stale);
  const byPanel = new Map(assets.map((a) => [a.panelId, a]));
  const raster = ctx.rasterizer && ctx.storage?.get ? ctx.rasterizer : null;
  // 원본 패널을 읽고 크기를 잰다(렌더 때 크기를 못 쟀으면 여기서)
  const raws = new Map<string, Uint8Array>();
  const dims = new Map<string, { width: number; height: number }>();
  for (const a of assets) {
    if (!a.panelId) continue;
    if (a.width && a.height) dims.set(a.panelId, { width: a.width, height: a.height });
    if (!raster) continue;
    const bytes = await ctx.storage!.get!(a.storageKey);
    if (!bytes) continue;
    raws.set(a.panelId, bytes);
    if (!dims.has(a.panelId)) dims.set(a.panelId, await raster.probe(bytes));
  }
  const boards = new Map(script.storyboard.episodes.flatMap((e) => e.panels).filter((p) => p.board).map((p) => [p.id, structuredClone(p.board!)] as const));
  const layout = layoutStoryboard(script.storyboard, (id) => dims.get(id) ?? null, layoutWidth());
  const qa = [...layout.qa, ...textLayerCovers(script.storyboard, layout)];
  const base = storageBase(ctx.env, conceptId, script.version);
  const save = async (kind: AssetKind, panelId: string | null, key: string, bytes: Uint8Array | string, mime: string, width: number | null, height: number | null) => {
    await ctx.storage?.put(key, bytes, mime);
    const len = typeof bytes === "string" ? Buffer.byteLength(bytes) : bytes.length;
    await ctx.store.saveAsset({ conceptId, scriptId: script.id, kind, panelId, storageKey: key, sha256: sha256(typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("base64")), width, height, bytes: len, panelHash: null, stale: false });
  };

  const composedKey = new Map<string, string>();
  const stripKey = new Map<number, string>();
  const segInfo = new Map<string, { key: string; bytes: number | null; format: string }>();
  let thumbnailKey: string | null = null;
  if (raster) {
    // §10 패널마다 말풍선·수식을 굽는다
    const composed = new Map<string, Uint8Array>();
    for (const layer of layout.panels) {
      const raw = raws.get(layer.panelId);
      if (!raw) {
        qa.push({ panelId: layer.panelId, code: "text_layer_missing", detail: "원본 패널 그림이 없어 합성하지 못했습니다." });
        continue;
      }
      const r = await raster.composePanel(raw, layer);
      qa.push(...r.issues);
      composed.set(layer.panelId, r.png);
      const key = `${base}panels/${layer.panelId}.png`;
      composedKey.set(layer.panelId, key);
      await save("panel_composed", layer.panelId, key, r.png, MIME.png, layer.width, layer.height);
    }
    // §11 화 스트립 → 세그먼트(패널 경계, 최대 2,000px, 1.5MB) → 썸네일
    for (const e of script.storyboard.episodes) {
      const parts = layout.panels.filter((l) => l.episodeNo === e.no && composed.has(l.panelId)).map((l) => ({ png: composed.get(l.panelId)!, top: l.top }));
      const strip = await raster.stitch(layout.width, layout.episodeHeights[e.no], parts);
      const enc = await raster.encode(strip);
      const sk = `${base}episodes/${e.no}/strip.${enc.format}`;
      stripKey.set(e.no, sk);
      await save("episode_strip", null, sk, enc.bytes, MIME[enc.format], enc.width, enc.height);
      for (const seg of layout.segments.filter((x) => x.episodeNo === e.no)) {
        const s = await raster.encode(strip, { crop: { top: seg.top, height: seg.height }, maxBytes: SEGMENT_MAX_BYTES });
        if (s.bytes.length > SEGMENT_MAX_BYTES) qa.push({ panelId: null, code: "segment_too_large", detail: `${e.no}화 세그먼트 ${seg.no}: ${(s.bytes.length / 1048576).toFixed(2)}MB > 1.5MB` });
        const key = `${base}episodes/${e.no}/seg-${seg.no}.${s.format}`;
        segInfo.set(`${e.no}:${seg.no}`, { key, bytes: s.bytes.length, format: s.format });
        await save("segment", null, key, s.bytes, MIME[s.format], s.width, s.height);
      }
    }
    const first = layout.panels.find((l) => composed.has(l.panelId));
    if (first) {
      const t = await raster.encode(composed.get(first.panelId)!, { resizeWidth: THUMB_WIDTH });
      thumbnailKey = `${base}thumbnail.${t.format}`;
      await save("thumbnail", first.panelId, thumbnailKey, t.bytes, MIME[t.format], t.width, t.height);
    }
  }

  const manifest: Manifest = {
    conceptId, version: script.version, scriptId: script.id, bibleVersion: ctx.bible?.version ?? ctx.bibleVersion ?? 0, composeVersion: COMPOSE_VERSION, rasterVersion: raster ? RASTER_VERSION : null, width: layout.width,
    episodes: script.storyboard.episodes.map((e) => ({
      no: e.no,
      height: layout.episodeHeights[e.no],
      stripKey: stripKey.get(e.no) ?? null,
      segments: layout.segments.filter((s) => s.episodeNo === e.no).map((s) => {
        const info = segInfo.get(`${e.no}:${s.no}`);
        return { no: s.no, top: s.top, height: s.height, panelIds: s.panelIds, key: info?.key ?? `${base}episodes/${e.no}/seg-${s.no}.webp`, bytes: info?.bytes ?? null, format: info?.format ?? "webp" };
      }),
    })),
    panels: layout.panels.map((p) => ({ id: p.panelId, episodeNo: p.episodeNo, top: p.top, width: p.width, height: p.height, rawKey: byPanel.get(p.panelId)?.storageKey ?? null, composedKey: composedKey.get(p.panelId) ?? null, altText: p.altText, ...(boards.get(p.panelId) ? { board: boards.get(p.panelId) } : {}) })),
    textLayer: layout.panels,
    thumbnailKey: raster ? thumbnailKey : `${base}thumbnail.webp`,
  };
  await save("manifest", null, `${base}manifest.json`, JSON.stringify(manifest), "application/json", null, null);
  const reasons = new Set<ReviewReason>(job.reviewReasons);
  if (qa.some((q) => q.code === "bubble_overflow")) reasons.add("bubble_overflow");
  if (qa.some((q) => q.code === "bubble_overlap")) reasons.add("bubble_overlap");
  if (qa.some((q) => q.code === "formula_render_failed" || q.code === "segment_too_large" || q.code === "text_layer_missing")) reasons.add("human_review");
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
  // 바이블 버전은 합성이 매니페스트에 적은 값(렌더에 쓴 승인 바이블)을 그대로 옮긴다
  const mBytes = await ctx.storage?.get?.(manifest.storageKey);
  const mVersion = mBytes ? Number((JSON.parse(Buffer.from(mBytes).toString("utf8")) as Partial<Manifest>).bibleVersion) || 0 : 0;
  const webtoon = await ctx.store.publish({
    conceptId, scriptId: script.id, bibleVersion: mVersion || ctx.bible?.version || ctx.bibleVersion || 0, manifestKey: manifest.storageKey, thumbnailKey: `${storageBase(ctx.env, conceptId, script.version)}thumbnail.webp`,
    episodeCount: script.storyboard.episodes.length, panelCount: panels.length, altTexts: Object.fromEntries(panels.map((p) => [p.id, p.altText])), textLayer: layout.panels, publishedBy: actor,
    title: await inheritTitle(ctx.store, conceptId),
  });
  job.status = "published";
  job.lastJobRunId = ctx.jobRunId;
  await ctx.store.saveJob(job);
  return { conceptId, status: "published", reasons: job.reviewReasons, apiCalls: 0, costUsd: 0, scriptId: script.id, webtoon };
}

// 웹툰 제목은 버전마다 저장되고 새 게시는 지금 활성 버전의 제목을 이어받는다
export async function inheritTitle(store: C2wStore, conceptId: number): Promise<string | null> {
  return (await store.listWebtoons(conceptId)).find((w) => w.isActive)?.title ?? null;
}

// 되돌리기: 이전 게시 버전의 내용(스크립트·매니페스트·대체 텍스트·텍스트 레이어)을 새 버전으로 다시 게시한다.
// 이전 행을 다시 켜지 않고 새 행을 넣어 이력이 한 줄로 남는다(현재 행은 내려간다). 작업(job) 상태는 바꾸지 않는다.
export async function rollbackPublish(store: C2wStore, conceptId: number, version: number, actor: string): Promise<WebtoonRow> {
  const rows = await store.listWebtoons(conceptId);
  const target = rows.find((w) => w.version === version);
  if (!target) throw new GateError(`게시 버전 v${version}이(가) 없습니다.`, 404);
  if (target.isActive) throw new GateError(`v${version}은(는) 이미 현재 게시 버전입니다.`);
  const t = target;
  return store.publish({
    conceptId, scriptId: t.scriptId, bibleVersion: t.bibleVersion, manifestKey: t.manifestKey, thumbnailKey: t.thumbnailKey,
    episodeCount: t.episodeCount, panelCount: t.panelCount, altTexts: t.altTexts, textLayer: t.textLayer, publishedBy: actor, title: t.title,
  });
}

export { PROMPT_VERSIONS };
