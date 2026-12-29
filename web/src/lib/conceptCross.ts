// 단원을 넘는 개념 선수관계: 비교 범위·판정 비교·저장 계획·채점. 순수 함수.
import type { Edge } from "./conceptOrder.ts";

export type CrossDispute = { edge: Edge; gemini: boolean; claude: boolean };

// [과목, 선수 후보 과목]. 배열 순서가 과목 정렬 순서다.
const COURSES: [string, string[]][] = [
  ["CM1", []],
  ["CM2", ["CM1"]],
  ["ALG", ["CM1", "CM2"]],
  ["CAL1", ["CM1", "CM2", "ALG"]],
  ["PS", ["CM1", "CM2"]],
  ["CAL2", ["CM1", "CM2", "ALG", "CAL1"]],
  ["GEO", ["CM1", "CM2"]],
];

const UNIT_ID = new RegExp(`^L4-H(${COURSES.map(([c]) => c).join("|")})-(\\d+)$`);

// 대상 단원이면 [과목 순번, 단원 번호], 아니면 null.
function position(unitId: string): [number, number] | null {
  const m = UNIT_ID.exec(unitId);
  return m ? [COURSES.findIndex(([c]) => c === m[1]), Number(m[2])] : null;
}

export function isCrossUnit(unitId: string): boolean {
  return UNIT_ID.test(unitId);
}

// 과목 순, 과목 안은 번호순. 대상이 아닌 단원은 뺀다.
export function sortCrossUnits(unitIds: string[]): string[] {
  return unitIds.filter(isCrossUnit).sort((a, b) => {
    const [ac, an] = position(a)!;
    const [bc, bn] = position(b)!;
    return ac - bc || an - bn;
  });
}

// 선수 후보 단원: 후보 과목의 모든 단원과 같은 과목의 앞 단원.
export function priorUnits(unitId: string, all: string[]): string[] {
  const at = position(unitId);
  if (!at) return [];
  const [course, num] = at;
  const priors = COURSES[course][1];
  return sortCrossUnits(all).filter((id) => {
    const [c, n] = position(id)!;
    return priors.includes(COURSES[c][0]) || (c === course && n < num);
  });
}

// 방향이 있는 쌍의 키.
const pairKey = (e: Edge): string => `${e[0]},${e[1]}`;

// 두 목록의 합. 같은 방향의 같은 쌍은 한 번만.
export function unionPairs(a: Edge[], b: Edge[]): Edge[] {
  return [...new Map([...a, ...b].map((e): [string, Edge] => [pairKey(e), e])).values()];
}

// 후보 쌍만 본다. 두 모델이 모두 고르면 합의, 하나만 고르면 분쟁, 둘 다 아니면 뺀다.
export function compareCross(candidates: Edge[], gemini: Edge[], claude: Edge[]): { agreed: Edge[]; disputes: CrossDispute[] } {
  const g = new Set(gemini.map(pairKey));
  const c = new Set(claude.map(pairKey));
  const agreed: Edge[] = [];
  const disputes: CrossDispute[] = [];
  for (const edge of unionPairs(candidates, [])) {
    const gv = g.has(pairKey(edge));
    const cv = c.has(pairKey(edge));
    if (gv && cv) agreed.push(edge);
    else if (gv || cv) disputes.push({ edge, gemini: gv, claude: cv });
  }
  return { agreed, disputes };
}

// 개념 → 바로 뒤에 배우는 개념들.
type Graph = Map<number, Set<number>>;

function addEdge(g: Graph, [from, to]: Edge): void {
  const next = g.get(from);
  if (next) next.add(to);
  else g.set(from, new Set([to]));
}

function toGraph(edges: Edge[]): Graph {
  const g: Graph = new Map();
  for (const e of edges) addEdge(g, e);
  return g;
}

// from 에서 to 로 가는 경로가 있는지. seen 덕분에 순환이 있어도 끝난다.
function reaches(g: Graph, from: number, to: number, seen = new Set<number>()): boolean {
  if (from === to) return true;
  if (seen.has(from)) return false;
  seen.add(from);
  return [...(g.get(from) ?? [])].some((n) => reaches(g, n, to, seen));
}

// 직접 관계를 빼고도 다른 개념을 거쳐 이어지는지.
function hasDetour(g: Graph, [from, to]: Edge): boolean {
  const seen = new Set([from]);
  return [...(g.get(from) ?? [])].some((n) => n !== to && reaches(g, n, to, seen));
}

function check(g: Graph, [from, to]: Edge): "ok" | "cycle" | "redundant" {
  if (g.get(from)?.has(to)) return "redundant";
  if (reaches(g, to, from)) return "cycle";
  return reaches(g, from, to) ? "redundant" : "ok";
}

// 관계 하나를 넣어도 되는지. 같은 관계가 이미 있어도 redundant.
export function checkEdge(existing: Edge[], e: Edge): "ok" | "cycle" | "redundant" {
  return check(toGraph(existing), e);
}

// 기존 관계와 목록의 다른 관계로 이미 이어지는 쌍을 뒤로 보낸다. 차례로 승인하면 이런 지름길이 중복으로 걸린다.
export function shortcutsLast(existing: Edge[], edges: Edge[]): Edge[] {
  const graph = toGraph([...existing, ...edges]);
  const last = new Set(edges.filter((e) => hasDetour(graph, e)));
  return [...edges.filter((e) => !last.has(e)), ...last];
}

// 제안을 합의(insert)와 의견이 갈린 쌍(pending)으로 정리하고, 거절된 쌍·순환·중복은 따로 모은다.
// 이름과 달리 insert 도 바로 저장하지 않는다. 모든 관계는 사람이 승인한 뒤에만 저장한다.
export function planCross(i: { existing: Edge[]; agreed: Edge[]; review: Edge[]; rejected: Edge[] }): {
  insert: Edge[];
  pending: Edge[];
  cycles: Edge[];
  redundant: Edge[];
  skippedRejected: Edge[];
} {
  const rejected = new Set(i.rejected.map(pairKey));
  const pending: Edge[] = [];
  const cycles: Edge[] = [];
  const redundant: Edge[] = [];
  const skippedRejected: Edge[] = [];
  const allowed = (edges: Edge[]) =>
    unionPairs(edges, []).filter((e) => {
      if (!rejected.has(pairKey(e))) return true;
      skippedRejected.push(e);
      return false;
    });
  // 순환이 있으면 먼저 본 관계가 빠지므로, 입력 순서에 흔들리지 않게 정렬한다.
  const agreed = allowed(i.agreed).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const review = allowed(i.review);

  const graph = toGraph(i.existing);
  const accepted: Edge[] = [];
  for (const e of agreed) {
    if (graph.get(e[0])?.has(e[1])) redundant.push(e);
    else if (reaches(graph, e[1], e[0])) cycles.push(e);
    else {
      accepted.push(e);
      addEdge(graph, e);
    }
  }
  // 모두 넣은 뒤에 거른다. 하나씩 지워야 기존 순환이 있어도 서로를 근거로 함께 빠지지 않는다.
  const insert = accepted.filter((e) => {
    if (!hasDetour(graph, e)) return true;
    graph.get(e[0])!.delete(e[1]);
    redundant.push(e);
    return false;
  });
  // 대기 관계는 graph 에 넣지 않으므로 서로 영향이 없다.
  for (const e of review) {
    const result = check(graph, e);
    (result === "ok" ? pending : result === "cycle" ? cycles : redundant).push(e);
  }
  return { insert, pending, cycles, redundant, skippedRejected };
}

// 정답 목록 중 몇 개를 찾았는지. existing 과 proposed 를 합친 그래프에서 src→dst 로 이어지면 찾은 것. 정답이 없으면 재현율 0.
export function scoreCross(proposed: Edge[], gold: Edge[], existing: Edge[] = []): { found: number; recall: number; missed: Edge[] } {
  const graph = toGraph([...existing, ...proposed]);
  const answers = unionPairs(gold, []);
  const missed = answers.filter(([from, to]) => !reaches(graph, from, to));
  const found = answers.length - missed.length;
  return { found, recall: answers.length ? found / answers.length : 0, missed };
}
