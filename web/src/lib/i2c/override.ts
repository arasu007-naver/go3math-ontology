import { LOCKED, emptyResult, type IndexResult } from "./types.ts";

// §11.1 수동 수정: 주 0~1(null = "개념 없음")·관련 0~2. 후보 + 두 모델 제안 안에서 고른다.
// 후보 밖 개념은 "후보 밖 추가" 체크 + 사유가 있을 때만. applied 는 409. (decision_source='manual', status='overridden')
export class OverrideError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export type OverrideInput = { primary: string | null; secondary: string[]; reason: string; allowOutside: boolean };

export function applyManual(before: IndexResult | null, input: OverrideInput, ctx: { allowed: Set<string>; known: Set<string>; indexId: number }): IndexResult {
  const { primary, secondary } = input;
  if (before?.status === "applied") throw new OverrideError("KG 에 반영된 색인은 여기서 바꾸지 않습니다.", 409);
  if (secondary.length > 2) throw new OverrideError("관련 개념은 2개까지입니다.");
  if (!primary && secondary.length) throw new OverrideError("주 개념 없이 관련 개념만 둘 수 없습니다. 개념 없음이면 관련 개념도 비웁니다.");
  const ids = primary ? [primary, ...secondary] : [];
  if (new Set(ids).size !== ids.length) throw new OverrideError("같은 개념을 두 번 고를 수 없습니다.");
  const unknown = ids.filter((id) => !ctx.known.has(id));
  if (unknown.length) throw new OverrideError(`KG 에 없는 개념입니다: ${unknown.join(", ")}`);
  const outside = ids.filter((id) => !ctx.allowed.has(id));
  if (outside.length && (!input.allowOutside || !input.reason.trim())) throw new OverrideError(`후보 밖 개념(${outside.join(", ")})은 "후보 밖 추가" 체크와 사유가 필요합니다.`);
  const base = before ?? emptyResult(ctx.indexId);
  return {
    ...base,
    status: "overridden",
    decisionSource: "manual",
    primaryConceptId: primary,
    secondaryConceptIds: [...secondary],
    unbound: !primary,
  };
}

export const isLocked = (r: IndexResult | null) => !!r && LOCKED.includes(r.status);

// 개념 검색 독: 주/관련 개념을 직접 지정한다(후보 제약 없음, KG 에 있는 개념이면 된다).
export type AssignRole = "primary" | "secondary";
export function applyAssign(before: IndexResult | null, input: { conceptId: string; role: AssignRole }, ctx: { known: Set<string>; indexId: number }): IndexResult {
  const { conceptId, role } = input;
  if (!ctx.known.has(conceptId)) throw new OverrideError(`KG 에 없는 개념입니다: ${conceptId}`, 400);
  if (before?.status === "applied") throw new OverrideError("KG 에 반영된 색인은 여기서 바꾸지 않습니다.", 409);
  const base = before ?? emptyResult(ctx.indexId);
  let primary = base.primaryConceptId;
  let secondary = base.secondaryConceptIds;
  if (role === "primary") {
    primary = conceptId;
    secondary = secondary.filter((x) => x !== conceptId);
  } else {
    if (!primary) throw new OverrideError("주 개념을 먼저 지정하세요.", 400);
    if (conceptId === primary) throw new OverrideError("이미 주 개념입니다.", 400);
    if (secondary.includes(conceptId)) throw new OverrideError("이미 관련 개념입니다.", 400);
    if (secondary.length >= 2) throw new OverrideError("관련 개념은 2개까지입니다.", 400);
    secondary = [...secondary, conceptId];
  }
  return { ...base, status: "overridden", decisionSource: "manual", primaryConceptId: primary, secondaryConceptIds: secondary, unbound: !primary };
}
