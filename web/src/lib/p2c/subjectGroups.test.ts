import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOrderMap, compareKeys } from "./order.ts";
import { gradeLabel, subjectGroupOf } from "./subjectGroups.ts";

test("과목 묶음: 영역(L1-)은 기초, 수리논술(L3-ESSAY-)은 논술, 나머지 과목 노드는 고등", () => {
  assert.equal(subjectGroupOf("L1-NUM"), "기초");
  assert.equal(subjectGroupOf("L3-HIGH-CM1"), "고등");
  assert.equal(subjectGroupOf("L3-ESSAY-MATH"), "논술");
  assert.equal(gradeLabel(2), "중2");
  assert.equal(gradeLabel(null), null);
});

test("순서 키: 중등 단원은 [2, 학년, 0, 영역, 단원, 깊이]로 고등보다 앞", () => {
  const { order, missing } = buildOrderMap({
    concepts: [
      { id: "m3", unitId: "L3-MID3-03" },
      { id: "m1", unitId: "L3-MID1-03" },
      { id: "h1", unitId: "L4-HCM1-02" },
    ],
    units: {
      "L3-MID1-03": { order: 1, subjectId: "L1-EXPR", grade: 1 },
      "L3-MID3-03": { order: 3, subjectId: "L1-EXPR", grade: 3 },
      "L4-HCM1-02": { order: 2, subjectId: "L3-HIGH-CM1" },
    },
    subjects: { "L1-EXPR": 3, "L3-HIGH-CM1": 1 },
    prereqs: [],
  });
  assert.deepEqual(missing, []);
  assert.deepEqual(order.get("m1"), [2, 1, 0, 3, 1, 1]);
  assert.deepEqual(order.get("h1"), [3, 0, 0, 1, 2, 1]);
  const sorted = ["h1", "m3", "m1"].sort((a, b) => compareKeys(order.get(a)!, order.get(b)!));
  assert.deepEqual(sorted, ["m1", "m3", "h1"]);
});
