import { rankByCurriculum } from "./decide.ts";
import { LOCKED, type OrderMap, type ProblemResult } from "./types.ts";

// 보조 개념 등록은 applySecondary.
// §11 수동 수정: 후보 목록 + 두 모델 제안 안에서 개념 1~3개. 주/보조는 §5.2 함수로 다시 계산(decision_source='manual').
// 후보 밖 개념은 "후보 밖 추가" 체크 + 사유가 있을 때만.
export class OverrideError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export type OverrideInput = { conceptIds: string[]; reason: string; allowOutside: boolean };

export function applyManual(
  before: ProblemResult | null,
  input: OverrideInput,
  ctx: { allowed: Set<string>; known: Set<string>; order: OrderMap; unitOf: Map<string, string>; problemId: number }
): ProblemResult {
  const ids = [...new Set(input.conceptIds)];
  if (ids.length !== input.conceptIds.length) throw new OverrideError("같은 개념을 두 번 고를 수 없습니다.");
  if (ids.length < 1 || ids.length > 3) throw new OverrideError("개념은 1~3개를 고릅니다.");
  const unknown = ids.filter((id) => !ctx.known.has(id));
  if (unknown.length) throw new OverrideError(`KG 에 없는 개념입니다: ${unknown.join(", ")}`);
  const outside = ids.filter((id) => !ctx.allowed.has(id));
  if (outside.length && (!input.allowOutside || !input.reason.trim())) throw new OverrideError(`후보 밖 개념(${outside.join(", ")})은 "후보 밖 추가" 체크와 사유가 필요합니다.`);
  if (before?.status === "applied") throw new OverrideError("KG 에 반영된 문제는 여기서 바꾸지 않습니다.", 409);
  const r = rankByCurriculum(ids, ctx.order);
  if (r.missing.length) throw new OverrideError(`교육과정 순서가 없는 개념이 있습니다: ${r.missing.join(", ")}`);
  const base: ProblemResult = before ?? {
    problemId: ctx.problemId, status: "pending", geminiConcepts: null, geminiPrimary: null, claudeConcepts: null, claudePrimary: null,
    primaryAgree: null, jevOptionMap: null, jevChoice: null, jevConfidence: null, jevProbabilities: null, decisionSource: null,
    primaryConceptId: null, secondaryConceptIds: [], finalUnitId: null, reviewReasons: [], retryCount: 0, candidateSetHash: null,
    orderSnapshotId: null, inputHash: null, lastJobRunId: null,
  };
  return {
    ...base,
    status: "overridden",
    decisionSource: "manual",
    primaryConceptId: r.primary,
    secondaryConceptIds: r.secondary.slice(0, 2),
    finalUnitId: ctx.unitOf.get(r.primary) ?? null,
    reviewReasons: [...base.reviewReasons.filter((x) => x !== "order_tie"), ...(r.tie ? (["order_tie"] as const) : [])],
  };
}

// 보조 개념 등록: 주 개념·finalUnitId 는 그대로 두고 보조 개념 0~2개를 보낸 순서대로 덮어쓴다.
export function applySecondary(
  before: ProblemResult | null,
  input: OverrideInput,
  ctx: { allowed: Set<string>; known: Set<string>; problemId: number }
): ProblemResult {
  const ids = input.conceptIds;
  if (new Set(ids).size !== ids.length) throw new OverrideError("같은 개념을 두 번 고를 수 없습니다.");
  if (ids.length > 2) throw new OverrideError("보조 개념은 2개까지입니다.");
  const unknown = ids.filter((id) => !ctx.known.has(id));
  if (unknown.length) throw new OverrideError(`KG 에 없는 개념입니다: ${unknown.join(", ")}`);
  const outside = ids.filter((id) => !ctx.allowed.has(id));
  if (outside.length && (!input.allowOutside || !input.reason.trim())) throw new OverrideError(`후보 밖 개념(${outside.join(", ")})은 "후보 밖 추가" 체크와 사유가 필요합니다.`);
  if (before?.status === "applied") throw new OverrideError("KG 에 반영된 문제는 여기서 바꾸지 않습니다.", 409);
  if (!before?.primaryConceptId) throw new OverrideError("주 개념을 먼저 지정하세요.");
  if (ids.includes(before.primaryConceptId)) throw new OverrideError("이미 주 개념입니다.");
  return {
    ...before,
    status: "overridden",
    decisionSource: "manual",
    secondaryConceptIds: [...ids],
    reviewReasons: before.reviewReasons.filter((x) => x !== "order_tie"),
  };
}

export const isLocked = (r: ProblemResult | null) => !!r && LOCKED.includes(r.status);
