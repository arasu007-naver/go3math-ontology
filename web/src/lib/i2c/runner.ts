import { callCost } from "../p2c/cost.ts";
import { maskJson, maskSecrets } from "../p2c/mask.ts";
import type { Pricing } from "../e2c/config.ts";
import { assignAB, compare, decideJev } from "./decide.ts";
import type { CandidateResult } from "./candidates.ts";
import { callInputHash, candidateSetHash, type Prepared } from "./input.ts";
import { PROMPT_VERSIONS } from "./prompt.ts";
import type { BindAdapter } from "./types.ts";
import type { JevAdapter } from "./adapters/types.ts";
import {
  EXTRACTORS, LOCKED, emptyResult, type BindOutput, type Extractor, type IndexResult, type JevOutput, type ModelName, type OrderMap, type Proposal, type ReasonCode,
} from "./types.ts";

// 색인 1건 처리(§12): 전처리 → 후보 → Gemini·Claude 병렬 → compare → (불일치) JEV → 검증 → 저장.
// DB·모델은 주입받는다(테스트는 메모리 저장소·가짜 어댑터).

export type CallRecord = {
  jobRunId: string | null;
  indexId: number;
  modelName: ModelName;
  model: string;
  promptVersion: string;
  candidateSetHash: string;
  requestSummary: unknown; // 후보 id 목록 또는 JEV 옵션(키 미포함)
  output: unknown;
  rawResponse: unknown;
  inputTokens: number | null;
  outputTokens: number | null;
  costUsd: number;
  latencyMs: number;
  attempt: number;
  error: string | null;
  inputHash: string;
};

export interface I2cStore {
  findCall(inputHash: string): Promise<{ output: unknown; model: string } | null>; // 성공 호출만
  saveCall(c: CallRecord): Promise<void>;
  getResult(indexId: number): Promise<IndexResult | null>;
  saveResult(r: IndexResult): Promise<void>;
}

export type RunCtx = {
  jobRunId: string | null;
  store: I2cStore;
  binders: Record<Extractor, BindAdapter>;
  jev: JevAdapter | null; // null 이면 불일치는 needs_review 로 남긴다(judge 명령에서 처리)
  order: OrderMap; // 관련 개념 병합·표시에만 쓴다(주 개념 결정에는 쓰지 않는다)
  textOf: (id: string) => string;
  orderSnapshotId: string | null;
  pricing: Record<string, Pricing>;
  cfg: { jevMinConfidence: number; maxIndexRetries: number };
};

export type ProcessOutcome = { result: IndexResult; costUsd: number; apiCalls: number; jevCalled: boolean; skippedLocked: boolean };

export async function processIndex(ctx: RunCtx, prep: Prepared, cand: CandidateResult | null): Promise<ProcessOutcome> {
  const id = prep.input.indexId;
  const existing = await ctx.store.getResult(id);
  // §11.1 덮어쓰기 금지: overridden·applied 는 재실행해도 바뀌지 않는다
  if (existing && LOCKED.includes(existing.status)) return { result: existing, costUsd: 0, apiCalls: 0, jevCalled: false, skippedLocked: true };

  const base: IndexResult = { ...emptyResult(id), retryCount: existing?.retryCount ?? 0, inputHash: prep.input.inputHash, orderSnapshotId: ctx.orderSnapshotId, lastJobRunId: ctx.jobRunId };
  if (prep.skip || !cand) {
    const r: IndexResult = { ...base, status: prep.skip ?? "skipped_no_term" };
    await ctx.store.saveResult(r);
    return { result: r, costUsd: 0, apiCalls: 0, jevCalled: false, skippedLocked: false };
  }

  const csh = candidateSetHash(cand.candidates);
  base.candidateSetHash = csh;
  let costUsd = 0;
  let apiCalls = 0;

  const bind = async (name: Extractor): Promise<BindOutput> => {
    const ad = ctx.binders[name];
    const hash = callInputHash({ inputHash: prep.input.inputHash, candidateSetHash: csh, promptVersion: PROMPT_VERSIONS.bind, model: ad.model });
    const hit = await ctx.store.findCall(hash);
    if (hit) return { ...(hit.output as Pick<BindOutput, "primary" | "secondary">), raw: null, model: hit.model, latencyMs: 0 };
    // 두 모델은 같은 후보 목록·같은 candidate_set_hash 를 받는다
    const out = await ad.bind({ item: prep.input, candidates: cand.candidates, promptVersion: PROMPT_VERSIONS.bind });
    apiCalls++;
    const cost = callCost(name, out.usage, ctx.pricing);
    costUsd += cost;
    await ctx.store.saveCall({
      jobRunId: ctx.jobRunId, indexId: id, modelName: name, model: out.model, promptVersion: PROMPT_VERSIONS.bind, candidateSetHash: csh,
      requestSummary: { candidateIds: cand.candidates.map((c) => c.id) }, output: out.error ? null : { primary: out.primary, secondary: out.secondary },
      rawResponse: maskJson(out.raw), inputTokens: out.usage?.inputTokens ?? null, outputTokens: out.usage?.outputTokens ?? null, costUsd: cost,
      latencyMs: out.latencyMs, attempt: out.attempt ?? 1, error: out.error ? maskSecrets(out.error) : null, inputHash: hash,
    });
    return out;
  };

  const [g, c] = await Promise.all(EXTRACTORS.map(bind));
  const reasons = new Set<ReasonCode>();
  if (prep.input.truncated) reasons.add("truncated");
  if (prep.input.bundleIncomplete) reasons.add("bundle_incomplete");
  if (prep.input.domain === "math_external") reasons.add("math_external");
  const r: IndexResult = { ...base };
  r.geminiPrimary = g.error ? null : g.primary?.id ?? null;
  r.geminiSecondary = g.error ? null : g.secondary.map((p) => p.id);
  r.claudePrimary = c.error ? null : c.primary?.id ?? null;
  r.claudeSecondary = c.error ? null : c.secondary.map((p) => p.id);

  const cmp = compare(g, c, ctx.order, ctx.textOf);
  let jevCalled = false;
  const finish = async (): Promise<ProcessOutcome> => {
    r.reviewReasons = [...reasons];
    await ctx.store.saveResult(r);
    return { result: r, costUsd, apiCalls, jevCalled, skippedLocked: false };
  };

  if (cmp.kind === "incomplete") {
    // §7.3 실패한 모델만 다음 실행에서 다시 부른다(성공 호출은 캐시). 한도에 닿으면 human_review. 한 모델 결과만으로 확정하지 않는다.
    r.retryCount = base.retryCount + 1;
    if (r.retryCount >= ctx.cfg.maxIndexRetries) {
      r.status = "human_review";
      reasons.add("model_failed");
    } else r.status = "pending";
    return finish();
  }

  if (cmp.missing.length) reasons.add("order_missing");
  r.primaryAgree = cmp.kind === "agree";

  if (cmp.kind === "agree") {
    r.primaryConceptId = cmp.primary;
    r.secondaryConceptIds = cmp.secondary;
    r.unbound = cmp.primary == null;
    r.decisionSource = "agreement";
    r.status = "auto_confirmed";
    return finish();
  }

  // 주 개념 불일치(한쪽만 null 포함) → JEV (제안 A/B, 모델명 숨김)
  const map = assignAB(id);
  r.jevOptionMap = map;
  const proposals: { A: Proposal; B: Proposal } = { A: cmp[map.A], B: cmp[map.B] };
  if (!ctx.jev) {
    r.status = "needs_review";
    return finish();
  }
  const jevHash = callInputHash({ inputHash: prep.input.inputHash, candidateSetHash: csh, promptVersion: PROMPT_VERSIONS.jev, model: ctx.jev.model, context: JSON.stringify(proposals) });
  let jo: JevOutput;
  const hit = await ctx.store.findCall(jevHash);
  if (hit) jo = { ...(hit.output as Pick<JevOutput, "choice" | "confidence" | "probabilities">), raw: null, model: hit.model, latencyMs: 0 };
  else {
    jo = await ctx.jev.choose({ item: prep.input, proposals, promptVersion: PROMPT_VERSIONS.jev });
    apiCalls++;
    jevCalled = true;
    const cost = callCost("jev", jo.usage, ctx.pricing);
    costUsd += cost;
    await ctx.store.saveCall({
      jobRunId: ctx.jobRunId, indexId: id, modelName: "jev", model: jo.model, promptVersion: PROMPT_VERSIONS.jev, candidateSetHash: csh,
      requestSummary: { optionMap: map, A: proposals.A, B: proposals.B }, output: jo.error ? null : { choice: jo.choice, confidence: jo.confidence, probabilities: jo.probabilities },
      rawResponse: maskJson(jo.raw), inputTokens: jo.usage?.inputTokens ?? null, outputTokens: jo.usage?.outputTokens ?? null, costUsd: cost,
      latencyMs: jo.latencyMs, attempt: jo.attempt ?? 1, error: jo.error ? maskSecrets(jo.error) : null, inputHash: jevHash,
    });
  }
  r.jevChoice = jo.choice;
  r.jevConfidence = jo.error ? null : jo.confidence;
  r.jevProbabilities = jo.error ? null : jo.probabilities;
  const d = decideJev(jo, map, ctx.cfg.jevMinConfidence);
  for (const x of d.reasons) reasons.add(x);
  r.status = d.status;
  if (d.chosen) {
    // 채택은 두 제안 중 하나이고, 그 모델의 primary 를 그대로 쓴다(없음이면 unbound)
    const prop = d.chosen === "gemini" ? cmp.gemini : cmp.claude;
    r.primaryConceptId = prop.primary?.id ?? null;
    r.secondaryConceptIds = prop.primary ? prop.secondary.map((o) => o.id).slice(0, 2) : [];
    r.unbound = !prop.primary;
    r.decisionSource = "jev";
  }
  return finish();
}

// §12 job 실행: 묶음 단위로 처리하고 묶음이 끝날 때마다 cursor 를 옮긴다. 예산 초과면 paused.
export type JobCounters = { total: number; processed: number; autoConfirmed: number; jevCalls: number; humanReview: number; failed: number; costUsd: number };
export type JobHooks = {
  load(ids: number[]): Promise<{ prep: Prepared; cand: CandidateResult | null }[]>;
  progress(c: JobCounters, cursor: number | null): Promise<void>;
  shouldStop?(): Promise<boolean>;
};

export async function runJob(ctx: RunCtx, ids: number[], hooks: JobHooks, opts: { chunk: number; budgetUsd: number | null; startCost?: number }): Promise<{ status: "done" | "paused" | "cancelled"; counters: JobCounters }> {
  const counters: JobCounters = { total: ids.length, processed: 0, autoConfirmed: 0, jevCalls: 0, humanReview: 0, failed: 0, costUsd: opts.startCost ?? 0 };
  for (let i = 0; i < ids.length; i += opts.chunk) {
    if (hooks.shouldStop && (await hooks.shouldStop())) return { status: "cancelled", counters };
    if (opts.budgetUsd != null && counters.costUsd >= opts.budgetUsd) return { status: "paused", counters };
    const batch = ids.slice(i, i + opts.chunk);
    const loaded = await hooks.load(batch);
    const outs = await Promise.all(loaded.map((x) => processIndex(ctx, x.prep, x.cand)));
    for (const o of outs) {
      counters.processed++;
      counters.costUsd += o.costUsd;
      if (o.jevCalled) counters.jevCalls++;
      if (o.result.status === "auto_confirmed") counters.autoConfirmed++;
      if (o.result.status === "human_review") counters.humanReview++;
      if (o.result.status === "pending") counters.failed++;
    }
    await hooks.progress(counters, batch[batch.length - 1]);
  }
  return { status: "done", counters };
}
