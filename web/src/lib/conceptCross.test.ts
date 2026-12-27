// 실행: npm run test:concept-cross
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareCross, isCrossUnit, priorUnits, sortCrossUnits, unionPairs } from "./conceptCross.ts";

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
