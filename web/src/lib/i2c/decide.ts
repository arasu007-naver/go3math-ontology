import { compareIds, compareKeys } from "../p2c/order.ts";
import { assignAB } from "../p2c/decide.ts";
import type { BindOutput, Extractor, JevOutput, Option, OrderMap, Proposal, ReasonCode, Status } from "./types.ts";

// 결정 로직(순수 함수, 스펙 §5·§6). 주 개념은 모델이 낸 primary 를 그대로 쓴다(§5.2): rankByCurriculum 을 쓰지 않는다.
export { assignAB }; // §6 A/B 배정은 p2c 와 같은 해시 규칙: hash(id) 홀짝

// §5.3 D2: 두 모델 관련 개념의 합집합 − 주 → 두 모델 공통 먼저 → 교육과정 순서 내림차순 → conceptId, 상위 max 개. 주 개념이 없으면 관련 개념도 없다.
export function mergeSecondary(primary: string | null, g: string[], c: string[], order: OrderMap, max = 2): string[] {
  if (!primary) return [];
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
  | { kind: "agree"; primary: string | null; secondary: string[]; missing: string[] }
  | { kind: "disagree"; gemini: Proposal; claude: Proposal; missing: string[] }
  | { kind: "incomplete"; failed: Extractor[] };

const ok = (o: BindOutput | null): o is BindOutput => !!o && !o.error;

export function compare(g: BindOutput | null, c: BindOutput | null, order: OrderMap, textOf: (id: string) => string = (id) => id): Compared {
  const failed: Extractor[] = [];
  if (!ok(g)) failed.push("gemini");
  if (!ok(c)) failed.push("claude");
  if (failed.length) return { kind: "incomplete", failed };
  const gs = g!.secondary.map((p) => p.id);
  const cs = c!.secondary.map((p) => p.id);
  const gp = g!.primary?.id ?? null;
  const cp = c!.primary?.id ?? null;
  if (gp === cp) {
    const secondary = mergeSecondary(gp, gs, cs, order);
    // 병합에 쓴 관련 개념 중 순서 키가 없는 것(정보용 order_missing)
    const missing = gp ? [...new Set([...gs, ...cs])].filter((id) => id !== gp && !order.has(id)) : [];
    return { kind: "agree", primary: gp, secondary, missing };
  }
  const opt = (id: string): Option => ({ id, text: textOf(id) });
  const prop = (p: string | null, s: string[]): Proposal => ({ primary: p ? opt(p) : null, secondary: s.map(opt) });
  return { kind: "disagree", gemini: prop(gp, gs), claude: prop(cp, cs), missing: [] };
}

export const proposalText = (p: Proposal): string =>
  `${p.primary ? `주 개념: ${p.primary.text}` : "해당 개념 없음(주 개념 없음)"}${p.secondary.length ? ` / 관련: ${p.secondary.map((s) => s.text).join(", ")}` : ""}`;

export type JevDecision = { chosen: Extractor | null; status: Status; reasons: ReasonCode[] };

// §6 JEV 결과 해석. 선택 범위는 두 제안(A/B)뿐이다.
export function decideJev(out: JevOutput, map: { A: Extractor; B: Extractor }, minConfidence: number): JevDecision {
  if (out.error === "jev_invalid" || (!out.error && out.choice !== "A" && out.choice !== "B")) return { chosen: null, status: "human_review", reasons: ["jev_invalid"] };
  if (out.error || !out.choice) return { chosen: null, status: "human_review", reasons: ["jev_failed"] };
  const chosen = map[out.choice];
  if (out.confidence < minConfidence) return { chosen, status: "human_review", reasons: ["jev_low_conf"] };
  return { chosen, status: "reviewed", reasons: [] };
}

// §5.1 모델 출력 검증: 후보 안, 중복 없음, 관련 개념 0~2개
export function validateBind(primary: string | null, secondary: string[], candidates: Option[]): string | null {
  if (secondary.length > 2) return `secondary_count:${secondary.length}`;
  const allowed = new Set(candidates.map((o) => o.id));
  const all = primary ? [primary, ...secondary] : secondary;
  const bad = all.find((id) => !allowed.has(id));
  if (bad) return `out_of_candidates:${bad}`;
  if (new Set(all).size !== all.length) return "duplicate";
  return null;
}
