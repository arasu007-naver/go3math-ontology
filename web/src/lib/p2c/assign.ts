import { OverrideError } from "./override.ts";
import type { ProblemResult } from "./types.ts";

// 개념 검색 독: 주/보조 역할을 직접 지정한다(교육과정 순서 재계산 없음, 후보 제약 없음).
export type AssignRole = "primary" | "secondary";

export function applyAssign(
  before: ProblemResult | null,
  input: { conceptId: string; role: AssignRole },
  ctx: { known: Set<string>; unitOf: Map<string, string>; problemId: number }
): ProblemResult {
  const { conceptId, role } = input;
  if (!ctx.known.has(conceptId)) throw new OverrideError(`KG 에 없는 개념입니다: ${conceptId}`, 400);
  if (before?.status === "applied") throw new OverrideError("KG 에 반영된 문제는 여기서 바꾸지 않습니다.", 409);
  const base: ProblemResult = before ?? {
    problemId: ctx.problemId, status: "pending", geminiConcepts: null, geminiPrimary: null, claudeConcepts: null, claudePrimary: null,
    primaryAgree: null, jevOptionMap: null, jevChoice: null, jevConfidence: null, jevProbabilities: null, decisionSource: null,
    primaryConceptId: null, secondaryConceptIds: [], finalUnitId: null, reviewReasons: [], retryCount: 0, candidateSetHash: null,
    orderSnapshotId: null, inputHash: null, lastJobRunId: null,
  };
  let primary = base.primaryConceptId;
  let secondary = base.secondaryConceptIds;
  let finalUnitId = base.finalUnitId;
  if (role === "primary") {
    primary = conceptId;
    finalUnitId = ctx.unitOf.get(conceptId) ?? null;
    secondary = secondary.filter((x) => x !== conceptId);
  } else {
    if (!primary) throw new OverrideError("주 개념을 먼저 지정하세요.", 400);
    if (conceptId === primary) throw new OverrideError("이미 주 개념입니다.", 400);
    if (secondary.includes(conceptId)) throw new OverrideError("이미 보조 개념입니다.", 400);
    if (secondary.length >= 2) throw new OverrideError("보조 개념은 2개까지입니다.", 400);
    secondary = [...secondary, conceptId];
  }
  return {
    ...base,
    status: "overridden",
    decisionSource: "manual",
    primaryConceptId: primary,
    secondaryConceptIds: secondary,
    finalUnitId,
    reviewReasons: base.reviewReasons.filter((x) => x !== "order_tie"),
  };
}
