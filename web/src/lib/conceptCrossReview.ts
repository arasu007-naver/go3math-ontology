// 단원 간 개념 연결 화면(ConceptCrossPanel)의 묶기·이름표·목록 합치기. 순수 함수.
import type { CrossResult, CrossReview } from "./server/conceptCross.ts";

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

// 단원 실행의 끝. unknown 은 결과를 받지 못한 것이라 서버에서는 아직 실행 중일 수 있다.
export type RunOutcome =
  | { kind: "done"; result: CrossResult }
  | { kind: "failed"; error: string; missingKey: boolean }
  | { kind: "unknown"; error: string };

// 서버는 끝날 때까지 공백을 보내다가 마지막에 JSON 을 보낸다. 모델을 부른 뒤의 오류는 200 의 본문에 error 로 온다.
// JSON 이 없거나 잘렸으면 상태가 무엇이든 서버의 답이 아니다(중간 프록시의 오류 화면 등).
export function readRun(status: number, text: string): RunOutcome {
  // 이 서버는 502·504 를 보내지 않는다. 중간 프록시의 답이면 본문이 JSON 이어도 단원은 실행 중일 수 있다.
  if (status === 502 || status === 504) return { kind: "unknown", error: `HTTP ${status}` };
  let data: (CrossResult & { error?: unknown; reason?: unknown }) | null = null;
  try {
    data = JSON.parse(text);
  } catch {
    // 아래에서 unknown 으로 답한다
  }
  if (typeof data?.error === "string") return { kind: "failed", error: data.error, missingKey: data.reason === "missing_key" };
  if (status === 200 && typeof data?.unitId === "string") return { kind: "done", result: data };
  return { kind: "unknown", error: `HTTP ${status}, 결과 없음` };
}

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

// 서버의 대기 목록을 화면에 합친다. 있던 줄은 자리를 지키고, 승인·거절한 줄은 서버에서 다시 대기가 됐을 때만 바꾼다.
// 새 줄은 같은 묶음 끝에 넣는다. 정하고 있는 줄이 되도록 밀리지 않게 하려는 것이다.
export function mergeReviews(rows: CrossRow[], reviews: CrossReview[]): CrossRow[] {
  const fresh = new Map(reviews.map((v) => [pairKey(v), v]));
  const merged = rows.map((r): CrossRow => {
    const now = fresh.get(pairKey(r));
    if (now) return { ...now, state: "pending" };
    return r.state === "pending" ? { ...r, state: "gone" } : r;
  });
  const known = new Set(rows.map(pairKey));
  reviews.forEach((v, i) => {
    if (known.has(pairKey(v))) return;
    const endOf = (dst: number | undefined) => merged.findLastIndex((r) => r.dst === dst) + 1; // 없으면 0
    merged.splice(endOf(v.dst) || endOf(reviews[i - 1]?.dst), 0, { ...v, state: "pending" });
  });
  return merged;
}
