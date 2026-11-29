import { createHash } from "node:crypto";
import { compareIds, compareKeys } from "./order.ts";
import type { Extractor, ExtractOutput, JevOutput, Option, OrderMap, Proposal, ReasonCode, Status } from "./types.ts";

// 결정 로직(순수 함수, 스펙 §5·§6). 모델 출력 순서·역할은 쓰지 않는다.

export type Ranked = { primary: string; secondary: string[]; tie: boolean; missing: string[] };

// §5.2 교육과정 순서 내림차순으로 정렬해 첫 번째를 주 개념으로. 동순위는 conceptId 오름차순 + tie.
export function rankByCurriculum(ids: string[], order: OrderMap): Ranked {
  const uniq = [...new Set(ids)];
  if (!uniq.length) throw new Error("rankByCurriculum: 개념이 없습니다.");
  const missing = uniq.filter((id) => !order.has(id));
  const sorted = [...uniq].sort((a, b) => {
    const ka = order.get(a);
    const kb = order.get(b);
    if (ka && kb) return compareKeys(kb, ka) || compareIds(a, b);
    if (ka || kb) return ka ? -1 : 1; // 순서 누락 개념은 뒤로(어차피 human_review)
    return compareIds(a, b);
  });
  const k0 = order.get(sorted[0]);
  const k1 = sorted.length > 1 ? order.get(sorted[1]) : undefined;
  const tie = !!k0 && !!k1 && compareKeys(k0, k1) === 0;
  return { primary: sorted[0], secondary: sorted.slice(1), tie, missing };
}

// §5.3 일치 시 보조 개념 병합(D1 기본안): 합집합 − 주 → 두 모델 공통 먼저 → 순서 키 내림차순 → conceptId, 상위 max 개
export function mergeSecondary(primary: string, g: string[], c: string[], order: OrderMap, max = 2): string[] {
  const gs = new Set(g);
  const cs = new Set(c);
  const both = (id: string) => (gs.has(id) && cs.has(id) ? 1 : 0);
  const union = [...new Set([...g, ...c])].filter((id) => id !== primary);
  return union
    .sort((a, b) => {
      const d = both(b) - both(a);
      if (d) return d;
      const ka = order.get(a);
      const kb = order.get(b);
      if (ka && kb) {
        const k = compareKeys(kb, ka);
        if (k) return k;
      } else if (ka || kb) return ka ? -1 : 1;
      return compareIds(a, b);
    })
    .slice(0, max);
}

export type Compared =
  | { kind: "agree"; primary: string; secondary: string[]; tie: boolean; missing: string[] }
  | { kind: "disagree"; gemini: Proposal; claude: Proposal; tie: boolean; missing: string[] }
  | { kind: "incomplete"; failed: Extractor[] };

const ok = (o: ExtractOutput | null): o is ExtractOutput => !!o && !o.error && o.concepts.length > 0;

export function compare(g: ExtractOutput | null, c: ExtractOutput | null, order: OrderMap, textOf: (id: string) => string = (id) => id): Compared {
  const failed: Extractor[] = [];
  if (!ok(g)) failed.push("gemini");
  if (!ok(c)) failed.push("claude");
  if (failed.length) return { kind: "incomplete", failed };
  const gi = g!.concepts.map((p) => p.id);
  const ci = c!.concepts.map((p) => p.id);
  const rg = rankByCurriculum(gi, order);
  const rc = rankByCurriculum(ci, order);
  const missing = [...new Set([...rg.missing, ...rc.missing])];
  if (rg.primary === rc.primary) {
    return { kind: "agree", primary: rg.primary, secondary: mergeSecondary(rg.primary, gi, ci, order), tie: rg.tie || rc.tie, missing };
  }
  const prop = (r: Ranked): Proposal => ({ primary: { id: r.primary, text: textOf(r.primary) }, secondary: r.secondary.map((id) => ({ id, text: textOf(id) })) });
  return { kind: "disagree", gemini: prop(rg), claude: prop(rc), tie: rg.tie || rc.tie, missing };
}

// §6.2 A/B 배정: hash(problemId) 홀짝. 재실행해도 같다.
export function assignAB(problemId: number): { A: Extractor; B: Extractor } {
  const b = createHash("sha256").update(String(problemId)).digest()[0];
  return b % 2 === 0 ? { A: "gemini", B: "claude" } : { A: "claude", B: "gemini" };
}

export const proposalText = (p: Proposal): string =>
  `주 개념: ${p.primary.text}${p.secondary.length ? ` / 보조: ${p.secondary.map((s) => s.text).join(", ")}` : ""}`;

export type JevDecision = { chosen: Extractor | null; status: Status; reasons: ReasonCode[] };

// §6.3 JEV 결과 해석
export function decideJev(out: JevOutput, map: { A: Extractor; B: Extractor }, minConfidence: number): JevDecision {
  if (out.error === "jev_invalid" || (!out.error && out.choice !== "A" && out.choice !== "B")) return { chosen: null, status: "human_review", reasons: ["jev_invalid"] };
  if (out.error || !out.choice) return { chosen: null, status: "human_review", reasons: ["jev_failed"] };
  const chosen = map[out.choice];
  if (out.confidence < minConfidence) return { chosen, status: "human_review", reasons: ["jev_low_conf"] };
  return { chosen, status: "reviewed", reasons: [] };
}

// §5.1 모델 출력 검증: 1~3개, 후보 안, 중복 없음
export function validatePicks(ids: string[], candidates: Option[]): string | null {
  if (ids.length < 1 || ids.length > 3) return `count:${ids.length}`;
  const allowed = new Set(candidates.map((o) => o.id));
  const bad = ids.find((id) => !allowed.has(id));
  if (bad) return `out_of_candidates:${bad}`;
  if (new Set(ids).size !== ids.length) return "duplicate";
  return null;
}

// hint_conflict(정보용): legacy 힌트 개념이 최종 주 개념보다 교육과정상 뒤
export function hintConflict(primary: string, hints: string[], order: OrderMap): boolean {
  const kp = order.get(primary);
  if (!kp) return false;
  return hints.some((h) => {
    const kh = order.get(h);
    return !!kh && compareKeys(kh, kp) > 0;
  });
}
