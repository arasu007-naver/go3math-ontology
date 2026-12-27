// 단원을 넘는 개념 선수관계: 비교 범위·판정 비교. 순수 함수.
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

// 두 목록의 합. 같은 방향의 같은 쌍은 한 번만.
export function unionPairs(a: Edge[], b: Edge[]): Edge[] {
  return [...new Map([...a, ...b].map((e): [string, Edge] => [`${e[0]},${e[1]}`, e])).values()];
}

// 후보 쌍만 본다. 두 모델이 모두 고르면 합의, 하나만 고르면 분쟁, 둘 다 아니면 뺀다.
export function compareCross(candidates: Edge[], gemini: Edge[], claude: Edge[]): { agreed: Edge[]; disputes: CrossDispute[] } {
  const g = new Set(gemini.map(String));
  const c = new Set(claude.map(String));
  const agreed: Edge[] = [];
  const disputes: CrossDispute[] = [];
  for (const edge of unionPairs(candidates, [])) {
    const gv = g.has(String(edge));
    const cv = c.has(String(edge));
    if (gv && cv) agreed.push(edge);
    else if (gv || cv) disputes.push({ edge, gemini: gv, claude: cv });
  }
  return { agreed, disputes };
}
