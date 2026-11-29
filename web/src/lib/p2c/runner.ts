import { assignAB, compare, decideJev, hintConflict, rankByCurriculum } from "./decide.ts";
import { callCost } from "./cost.ts";
import { callInputHash, candidateSetHash, type Prepared } from "./input.ts";
import { maskJson, maskSecrets } from "./mask.ts";
import { PROMPT_VERSIONS } from "./prompt.ts";
import type { Pricing } from "../e2c/config.ts";
import type { CandidateResult } from "./candidates.ts";
import {
  EXTRACTORS, LOCKED, type Extractor, type ExtractOutput, type ExtractorAdapter, type JevAdapter, type JevOutput, type ModelName,
  type OrderMap, type ProblemResult, type Proposal, type ReasonCode,
} from "./types.ts";

// 문제 1건 처리(§12): 전처리 → 후보 → Gemini·Claude 병렬 → compare → (불일치) JEV → 검증 → 저장.
// DB·모델은 주입받는다(테스트는 메모리 저장소·가짜 어댑터).

export type CallRecord = {
  jobRunId: string | null;
  problemId: number;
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

export interface P2cStore {
  findCall(inputHash: string): Promise<{ output: unknown; model: string } | null>; // 성공 호출만
  saveCall(c: CallRecord): Promise<void>;
  getResult(problemId: number): Promise<ProblemResult | null>;
  saveResult(r: ProblemResult): Promise<void>;
}

export type RunCtx = {
  jobRunId: string | null;
  store: P2cStore;
  extractors: Record<Extractor, ExtractorAdapter>;
  jev: JevAdapter | null; // null 이면 불일치는 needs_review 로 남긴다(judge 명령에서 처리)
  order: OrderMap;
  unitOf: Map<string, string>;
  textOf: (id: string) => string;
  orderSnapshotId: string | null;
  pricing: Record<string, Pricing>;
  cfg: { jevMinConfidence: number; maxProblemRetries: number };
};

export type ProcessOutcome = { result: ProblemResult; costUsd: number; apiCalls: number; jevCalled: boolean; skippedLocked: boolean };

export const emptyResult = (problemId: number): ProblemResult => ({
  problemId, status: "pending", geminiConcepts: null, geminiPrimary: null, claudeConcepts: null, claudePrimary: null, primaryAgree: null,
  jevOptionMap: null, jevChoice: null, jevConfidence: null, jevProbabilities: null, decisionSource: null, primaryConceptId: null,
  secondaryConceptIds: [], finalUnitId: null, reviewReasons: [], retryCount: 0, candidateSetHash: null, orderSnapshotId: null,
  inputHash: null, lastJobRunId: null,
});

export async function processProblem(ctx: RunCtx, prep: Prepared, cand: CandidateResult | null): Promise<ProcessOutcome> {
  const id = prep.input.problemId;
  const existing = await ctx.store.getResult(id);
  if (existing && LOCKED.includes(existing.status)) return { result: existing, costUsd: 0, apiCalls: 0, jevCalled: false, skippedLocked: true };

  const base: ProblemResult = { ...emptyResult(id), retryCount: existing?.retryCount ?? 0, inputHash: prep.input.inputHash, orderSnapshotId: ctx.orderSnapshotId, lastJobRunId: ctx.jobRunId };
  if (prep.skip || !cand) {
    const r = { ...base, status: prep.skip ?? "skipped_no_text" } as ProblemResult;
    await ctx.store.saveResult(r);
    return { result: r, costUsd: 0, apiCalls: 0, jevCalled: false, skippedLocked: false };
  }

  const csh = candidateSetHash(cand.candidates);
  base.candidateSetHash = csh;
  let costUsd = 0;
  let apiCalls = 0;

  const extract = async (name: Extractor): Promise<ExtractOutput> => {
    const ad = ctx.extractors[name];
    const hash = callInputHash({ inputHash: prep.input.inputHash, candidateSetHash: csh, promptVersion: PROMPT_VERSIONS.extract, model: ad.model });
    const hit = await ctx.store.findCall(hash);
    if (hit) return { ...(hit.output as { concepts: ExtractOutput["concepts"] }), raw: null, model: hit.model, latencyMs: 0 };
    const out = await ad.extract({ problem: prep.input, candidates: cand.candidates, promptVersion: PROMPT_VERSIONS.extract });
    apiCalls++;
    const cost = callCost(name, out.usage, ctx.pricing);
    costUsd += cost;
    await ctx.store.saveCall({
      jobRunId: ctx.jobRunId, problemId: id, modelName: name, model: out.model, promptVersion: PROMPT_VERSIONS.extract, candidateSetHash: csh,
      requestSummary: { candidateIds: cand.candidates.map((c) => c.id) }, output: out.error ? null : { concepts: out.concepts },
      rawResponse: maskJson(out.raw), inputTokens: out.usage?.inputTokens ?? null, outputTokens: out.usage?.outputTokens ?? null, costUsd: cost,
      latencyMs: out.latencyMs, attempt: out.attempt ?? 1, error: out.error ? maskSecrets(out.error) : null, inputHash: hash,
    });
    return out;
  };

  const [g, c] = await Promise.all(EXTRACTORS.map(extract));
  const reasons = new Set<ReasonCode>();
  if (prep.input.truncated) reasons.add("truncated");
  if (cand.fallback) reasons.add("candidate_fallback");
  const r: ProblemResult = { ...base };
  const okIds = (o: ExtractOutput) => (o.error ? null : o.concepts.map((p) => p.id));
  const rank = (ids: string[] | null) => (ids && ids.length ? rankByCurriculum(ids, ctx.order) : null);
  const rg = rank(okIds(g));
  const rc = rank(okIds(c));
  r.geminiConcepts = rg ? [rg.primary, ...rg.secondary] : null;
  r.geminiPrimary = rg?.primary ?? null;
  r.claudeConcepts = rc ? [rc.primary, ...rc.secondary] : null;
  r.claudePrimary = rc?.primary ?? null;

  const cmp = compare(g, c, ctx.order, ctx.textOf);
  let jevCalled = false;
  const finish = async (): Promise<ProcessOutcome> => {
    if (r.primaryConceptId) {
      r.finalUnitId = ctx.unitOf.get(r.primaryConceptId) ?? null;
      if (hintConflict(r.primaryConceptId, prep.input.legacyHints.map((h) => h.conceptId), ctx.order)) reasons.add("hint_conflict");
    }
    r.reviewReasons = [...reasons];
    await ctx.store.saveResult(r);
    return { result: r, costUsd, apiCalls, jevCalled, skippedLocked: false };
  };

  if (cmp.kind === "incomplete") {
    // §7.3 실패 모델만 다음 실행에서 다시 부른다(성공 호출은 캐시). 한도에 닿으면 human_review
    r.retryCount = base.retryCount + 1;
    if (r.retryCount >= ctx.cfg.maxProblemRetries) {
      r.status = "human_review";
      reasons.add("model_failed");
    } else r.status = "pending";
    return finish();
  }

  if (cmp.tie) reasons.add("order_tie");
  const orderMissing = cmp.missing.length > 0;
  if (orderMissing) reasons.add("order_missing");
  r.primaryAgree = cmp.kind === "agree";

  if (cmp.kind === "agree") {
    r.primaryConceptId = cmp.primary;
    r.secondaryConceptIds = cmp.secondary;
    r.decisionSource = "agreement";
    r.status = orderMissing ? "human_review" : "auto_confirmed";
    return finish();
  }

  // 불일치 → JEV (제안 A/B, 모델명 숨김)
  const map = assignAB(id);
  r.jevOptionMap = map;
  const proposals: { A: Proposal; B: Proposal } = { A: cmp[map.A], B: cmp[map.B] };
  if (orderMissing) {
    r.status = "human_review";
    return finish();
  }
  if (!ctx.jev) {
    r.status = "needs_review";
    return finish();
  }
  const jevHash = callInputHash({ inputHash: prep.input.inputHash, candidateSetHash: csh, promptVersion: PROMPT_VERSIONS.jev, model: ctx.jev.model, context: JSON.stringify(proposals) });
  let jo: JevOutput;
  const hit = await ctx.store.findCall(jevHash);
  if (hit) jo = { ...(hit.output as Pick<JevOutput, "choice" | "confidence" | "probabilities">), raw: null, model: hit.model, latencyMs: 0 };
  else {
    jo = await ctx.jev.choose({ problem: prep.input, proposals, promptVersion: PROMPT_VERSIONS.jev });
    apiCalls++;
    jevCalled = true;
    const cost = callCost("jev", jo.usage, ctx.pricing);
    costUsd += cost;
    await ctx.store.saveCall({
      jobRunId: ctx.jobRunId, problemId: id, modelName: "jev", model: jo.model, promptVersion: PROMPT_VERSIONS.jev, candidateSetHash: csh,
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
    // 채택 제안의 주/보조는 §5.2 함수로 다시 계산(그 모델의 결과와 같다)
    const ids = d.chosen === "gemini" ? r.geminiConcepts! : r.claudeConcepts!;
    const rr = rankByCurriculum(ids, ctx.order);
    r.primaryConceptId = rr.primary;
    r.secondaryConceptIds = rr.secondary.slice(0, 2);
    r.decisionSource = "jev";
  }
  return finish();
}

// §12 job 실행: 묶음 단위로 처리하고 묶음이 끝날 때마다 cursor 를 옮긴다. 예산 초과면 paused.
export type JobCounters = { total: number; processed: number; autoConfirmed: number; jevCalls: number; humanReview: number; failed: number; costUsd: number };
export type JobHooks = {
  load(ids: number[]): Promise<{ prep: Prepared; cand: CandidateResult | null }[]>;
  progress(c: JobCounters, cursor: number | null): Promise<void>;
  shouldStop?(): Promise<boolean>; // 사용자 일시정지·취소
  // Batch 모드: 묶음을 처리하기 전에 추출 결과를 Batch 로 미리 채운다(model_call 에 저장 → processProblem 이 캐시로 재사용)
  prefill?(loaded: { prep: Prepared; cand: CandidateResult | null }[]): Promise<{ costUsd: number; stopped: boolean }>;
};

export async function runJob(ctx: RunCtx, ids: number[], hooks: JobHooks, opts: { chunk: number; budgetUsd: number | null; startCost?: number }): Promise<{ status: "done" | "paused" | "cancelled"; counters: JobCounters }> {
  const counters: JobCounters = { total: ids.length, processed: 0, autoConfirmed: 0, jevCalls: 0, humanReview: 0, failed: 0, costUsd: opts.startCost ?? 0 };
  for (let i = 0; i < ids.length; i += opts.chunk) {
    if (hooks.shouldStop && (await hooks.shouldStop())) return { status: "cancelled", counters };
    if (opts.budgetUsd != null && counters.costUsd >= opts.budgetUsd) return { status: "paused", counters };
    const batch = ids.slice(i, i + opts.chunk);
    const loaded = await hooks.load(batch);
    if (hooks.prefill) {
      const pf = await hooks.prefill(loaded);
      counters.costUsd += pf.costUsd;
      if (pf.stopped) return { status: "paused", counters };
    }
    const outs = await Promise.all(loaded.map((x) => processProblem(ctx, x.prep, x.cand)));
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
