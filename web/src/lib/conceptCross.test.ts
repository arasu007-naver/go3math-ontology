// 실행: npm run test:concept-cross
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEdge, compareCross, isCrossUnit, planCross, priorUnits, scoreCross, shortcutsLast, sortCrossUnits, unionPairs } from "./conceptCross.ts";
import type { Edge } from "./conceptOrder.ts";

const ALL = ["L4-HCAL1-01", "L4-HGEO-01", "L4-HCM2-06", "L4-HCM1-01", "L4-HALG-06", "L4-HPS-01", "L4-HCAL1-04", "L4-HCAL2-01"];

test("sortCrossUnits: 과목 순, 과목 안은 번호순", () => {
  assert.deepEqual(sortCrossUnits(ALL), [
    "L4-HCM1-01", "L4-HCM2-06", "L4-HALG-06", "L4-HCAL1-01", "L4-HCAL1-04", "L4-HPS-01", "L4-HCAL2-01", "L4-HGEO-01",
  ]);
  assert.deepEqual(sortCrossUnits(["L4-HCM1-10", "L4-HCM1-2"]), ["L4-HCM1-2", "L4-HCM1-10"]);
});

test("priorUnits: 미적분Ⅰ은 공통 수학1·2, 대수, 같은 과목 앞 단원을 본다", () => {
  assert.deepEqual(priorUnits("L4-HCAL1-04", ALL), ["L4-HCM1-01", "L4-HCM2-06", "L4-HALG-06", "L4-HCAL1-01"]);
});

test("priorUnits: 확률과 통계·기하는 공통 수학만, 공통 수학1 첫 단원은 없음", () => {
  assert.deepEqual(priorUnits("L4-HPS-01", ALL), ["L4-HCM1-01", "L4-HCM2-06"]);
  assert.deepEqual(priorUnits("L4-HGEO-01", ALL), ["L4-HCM1-01", "L4-HCM2-06"]);
  assert.deepEqual(priorUnits("L4-HCM1-01", ALL), []);
});

test("priorUnits: 미적분Ⅱ는 미적분Ⅰ을 보고 확률과 통계는 보지 않는다", () => {
  assert.deepEqual(priorUnits("L4-HCAL2-01", ALL), ["L4-HCM1-01", "L4-HCM2-06", "L4-HALG-06", "L4-HCAL1-01", "L4-HCAL1-04"]);
});

test("isCrossUnit: 중등·논술 단원은 대상이 아니다", () => {
  assert.equal(isCrossUnit("L4-HCAL2-01"), true);
  assert.equal(isCrossUnit("L3-MID2-05"), false);
  assert.equal(isCrossUnit("L4-ESSAY-01"), false);
});

test("unionPairs: 중복은 한 번만", () => {
  assert.deepEqual(unionPairs([[1, 2], [1, 2]], [[1, 2], [3, 4]]), [[1, 2], [3, 4]]);
});

test("compareCross: 후보에 없는 쌍은 버리고, 둘 다 고르면 합의, 하나면 분쟁, 둘 다 아니면 제외", () => {
  const r = compareCross([[1, 9], [2, 9], [3, 9]], [[1, 9], [2, 9], [7, 9]], [[1, 9]]);
  assert.deepEqual(r, { agreed: [[1, 9]], disputes: [{ edge: [2, 9], gemini: true, claude: false }] });
});

test("compareCross: Claude 만 고른 쌍도 분쟁", () => {
  assert.deepEqual(compareCross([[1, 9]], [], [[1, 9]]), { agreed: [], disputes: [{ edge: [1, 9], gemini: false, claude: true }] });
});

const base = { existing: [], agreed: [], review: [], rejected: [] };

test("planCross: 합의는 저장, JEV 결정은 대기", () => {
  const r = planCross({ ...base, agreed: [[1, 9]], review: [[2, 9]] });
  assert.deepEqual([r.insert, r.pending], [[[1, 9]], [[2, 9]]]);
});

test("planCross: 기존 관계와 합쳐 순환이면 뺀다", () => {
  const r = planCross({ ...base, existing: [[9, 5], [5, 1]], agreed: [[1, 9]] });
  assert.deepEqual([r.insert, r.cycles], [[], [[1, 9]]]);
});

test("planCross: 거쳐 이어지는 관계는 넣는 순서와 상관없이 뺀다", () => {
  for (const agreed of [[[1, 9], [1, 5]], [[1, 5], [1, 9]]] as Edge[][]) {
    const r = planCross({ ...base, existing: [[5, 9]], agreed });
    assert.deepEqual([r.insert, r.redundant], [[[1, 5]], [[1, 9]]]);
  }
});

test("planCross: 사람이 거절한 쌍은 모델이 합의해도 넣지 않는다", () => {
  const r = planCross({ ...base, agreed: [[1, 9]], review: [[2, 9]], rejected: [[1, 9], [2, 9]] });
  assert.deepEqual([r.insert, r.pending, r.skippedRejected], [[], [], [[1, 9], [2, 9]]]);
});

test("planCross: 승인 전 관계를 근거로 합의 관계를 빼지 않는다", () => {
  const r = planCross({ ...base, existing: [[5, 9]], agreed: [[1, 9]], review: [[1, 5]] });
  assert.deepEqual([r.insert, r.pending], [[[1, 9]], [[1, 5]]]);
});

test("planCross: 이미 있는 합의 관계는 중복", () => {
  const r = planCross({ ...base, existing: [[1, 9]], agreed: [[1, 9]] });
  assert.deepEqual([r.insert, r.redundant], [[], [[1, 9]]]);
});

test("planCross: 검사에 걸린 대기 관계는 순환·중복으로 뺀다", () => {
  const r = planCross({ ...base, existing: [[1, 5]], agreed: [[5, 9]], review: [[9, 1], [1, 9], [2, 9]] });
  assert.deepEqual([r.pending, r.cycles, r.redundant], [[[2, 9]], [[9, 1]], [[1, 9]]]);
});

test("planCross: 기존 관계에 순환이 있어도 끝난다", () => {
  const r = planCross({ ...base, existing: [[1, 2], [2, 1]], agreed: [[3, 4]], review: [[4, 5]] });
  assert.deepEqual([r.insert, r.pending], [[[3, 4]], [[4, 5]]]);
});

test("planCross: 기존 순환을 거쳐 서로를 근거로 삼는 합의 관계가 함께 빠지지 않는다", () => {
  const r = planCross({ ...base, existing: [[1, 2], [2, 1]], agreed: [[1, 3], [2, 3]] });
  assert.equal(r.insert.length, 1);
  assert.equal(r.redundant.length, 1);
});

test("planCross: 합의 관계의 입력 순서가 달라도 결과가 같다", () => {
  for (const agreed of [[[1, 3], [2, 3]], [[2, 3], [1, 3]]] as Edge[][]) {
    const r = planCross({ ...base, existing: [[1, 2], [2, 1]], agreed });
    assert.deepEqual([r.insert, r.redundant], [[[2, 3]], [[1, 3]]]);
  }
});

test("planCross: 기존 순환을 따라가는 검사도 끝난다", () => {
  const r = planCross({ ...base, existing: [[1, 2], [2, 1]], review: [[1, 9]] });
  assert.deepEqual(r.pending, [[1, 9]]);
});

test("checkEdge", () => {
  assert.equal(checkEdge([[1, 2], [2, 3]], [3, 1]), "cycle");
  assert.equal(checkEdge([[1, 2], [2, 3]], [1, 3]), "redundant");
  assert.equal(checkEdge([[1, 2]], [1, 2]), "redundant");
  assert.equal(checkEdge([[1, 2]], [2, 3]), "ok");
});

test("shortcutsLast: 다른 쌍이나 기존 관계로 이어지는 쌍은 뒤로, 나머지는 순서대로", () => {
  assert.deepEqual(shortcutsLast([], [[1, 3], [2, 3], [1, 2]]), [[2, 3], [1, 2], [1, 3]]);
  assert.deepEqual(shortcutsLast([[2, 3]], [[1, 3], [1, 2]]), [[1, 2], [1, 3]]);
  assert.deepEqual(shortcutsLast([[1, 2]], [[1, 2], [4, 5]]), [[1, 2], [4, 5]], "자기 자신은 거치는 관계가 아니다");
});

test("scoreCross", () => {
  assert.deepEqual(scoreCross([[1, 9], [2, 9]], [[1, 9], [3, 9]]), { found: 1, recall: 0.5, missed: [[3, 9]] });
  assert.deepEqual(scoreCross([[1, 9]], []), { found: 0, recall: 0, missed: [] });
});

test("scoreCross: 기존 관계를 거쳐 이어지면 찾은 것이다", () => {
  assert.deepEqual(scoreCross([[1, 2]], [[1, 3]], [[2, 3]]), { found: 1, recall: 1, missed: [] });
  assert.deepEqual(scoreCross([], [[1, 3]], [[1, 2], [2, 3]]), { found: 1, recall: 1, missed: [] });
});

test("scoreCross: 상관없는 관계만 있으면 못 찾은 것이다", () => {
  // 방향이 반대인 경로도 찾은 것이 아니다
  assert.deepEqual(scoreCross([[4, 5]], [[1, 3]], [[3, 2], [2, 1]]), { found: 0, recall: 0, missed: [[1, 3]] });
});

test("scoreCross: 순환이 있어도 끝난다", () => {
  assert.deepEqual(scoreCross([[3, 4]], [[1, 4], [1, 9]], [[1, 2], [2, 1], [2, 3]]), { found: 1, recall: 0.5, missed: [[1, 9]] });
});
