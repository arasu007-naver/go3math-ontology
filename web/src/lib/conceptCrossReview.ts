// 단원 간 개념 연결 화면(ConceptCrossPanel)의 묶기·이름표·목록 합치기. 순수 함수.
import type { CrossReview } from "./server/conceptCross.ts";

export type CrossUnit = { unitId: string; path: string; concepts: number };

// gone: 화면에 있던 대기 줄이 서버 목록에서 빠짐(다른 관계로 이어졌거나, 다른 곳에서 정했거나, 다시 실행해 없어짐)
export type RowState = "pending" | "approved" | "rejected" | "gone";
export type CrossRow = CrossReview & { state: RowState };
export type CrossGroup = { dst: number; dstTitle: string; dstPath: string; rows: CrossRow[] };

export const pairKey = (v: { src: number; dst: number }): string => `${v.src}>${v.dst}`;

export const shortPath = (path: string): string => path.replace(/^고등 > /, "") || "단원 없음";

const courseId = (unitId: string): string => unitId.replace(/-\d+$/, "");

// 과목별 단원. 과목 id 는 단원 id 에서 번호를 뺀 것이라 pickUnits 에 그대로 쓴다.
export function groupUnits(units: CrossUnit[]): { id: string; name: string; units: (CrossUnit & { name: string })[] }[] {
  const groups = new Map<string, ReturnType<typeof groupUnits>[number]>();
  for (const u of units) {
    const id = courseId(u.unitId);
    const [course, ...rest] = shortPath(u.path).split(" > ");
    const group = groups.get(id) ?? { id, name: rest.length ? course : id, units: [] };
    group.units.push({ ...u, name: rest.join(" > ") || u.unitId });
    groups.set(id, group);
  }
  return [...groups.values()];
}

// value 는 과목 id(전체)나 단원 id 하나.
export const pickUnits = (units: CrossUnit[], value: string): CrossUnit[] =>
  units.filter((u) => u.unitId === value || courseId(u.unitId) === value);

export function voteLabel({ gemini, claude }: { gemini: boolean; claude: boolean }): string {
  if (gemini && claude) return "두 모델 합의";
  const vote = (yes: boolean) => (yes ? "선수" : "아님");
  return `Gemini ${vote(gemini)} · Claude ${vote(claude)}`;
}

export function groupRows(rows: CrossRow[]): CrossGroup[] {
  const groups = new Map<number, CrossGroup>();
  for (const row of rows) {
    const group = groups.get(row.dst) ?? { dst: row.dst, dstTitle: row.dstTitle, dstPath: row.dstPath, rows: [] };
    group.rows.push(row);
    groups.set(row.dst, group);
  }
  return [...groups.values()];
}

export const setRowState = (rows: CrossRow[], key: string, state: RowState): CrossRow[] =>
  rows.map((r) => (pairKey(r) === key ? { ...r, state } : r));

// 서버의 대기 목록을 화면에 합친다. 있던 줄은 자리를 지키고, 승인·거절한 줄은 그대로 둔다.
// 새 줄은 같은 묶음 끝에 넣는다. 정하고 있는 줄이 되도록 밀리지 않게 하려는 것이다.
export function mergeReviews(rows: CrossRow[], reviews: CrossReview[]): CrossRow[] {
  const fresh = new Map(reviews.map((v) => [pairKey(v), v]));
  const merged = rows.map((r): CrossRow => {
    if (r.state === "approved" || r.state === "rejected") return r;
    const now = fresh.get(pairKey(r));
    return now ? { ...now, state: "pending" } : { ...r, state: "gone" };
  });
  const known = new Set(rows.map(pairKey));
  reviews.forEach((v, i) => {
    if (known.has(pairKey(v))) return;
    const endOf = (dst: number | undefined) => merged.findLastIndex((r) => r.dst === dst) + 1; // 없으면 0
    merged.splice(endOf(v.dst) || endOf(reviews[i - 1]?.dst), 0, { ...v, state: "pending" });
  });
  return merged;
}
