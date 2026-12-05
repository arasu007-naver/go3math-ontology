// 실행: npm run test:l2o
import { test } from "node:test";
import assert from "node:assert/strict";
import { curriculumSubjects, SUBJECT_ORDER } from "./unitTree.ts";

const units = [
  { unitId: "L4-H-ALG-01", path: "고등 > 대수 > 지수함수와 로그함수" },
  { unitId: "L3-STUDY-01", path: "수학 학습 > 학습법" },
  { unitId: "L3-MID1-02", path: "중1 > 변화와 관계 > 문자와 식" },
  { unitId: "L3-MID1-01", path: "중1 > 수와 연산 > 소인수분해" },
  { unitId: "L4-H-CM1-01", path: "고등 > 공통 수학1 > 다항식의 연산" },
];

test("curriculumSubjects: STUDY 제외, SUBJECT_ORDER 순서", () => {
  const s = curriculumSubjects(units);
  assert.deepEqual(
    s.map((x) => x.name),
    ["중1", "공통 수학1", "대수"]
  );
  assert.ok(s.every((x) => SUBJECT_ORDER.includes(x.name)));
  assert.ok(!s.some((x) => x.areas.some((a) => a.units.some((u) => u.unitId.startsWith("L3-STUDY-")))));
});

test("curriculumSubjects: 중학교는 영역별로 묶고 고등은 영역 하나", () => {
  const s = curriculumSubjects(units);
  const mid = s.find((x) => x.name === "중1")!;
  assert.deepEqual(
    mid.areas.map((a) => [a.name, a.units.map((u) => u.unitName)]),
    [
      ["수와 연산", ["소인수분해"]],
      ["변화와 관계", ["문자와 식"]],
    ]
  );
  const alg = s.find((x) => x.name === "대수")!;
  assert.equal(alg.areas.length, 1);
  assert.equal(alg.areas[0].name, null);
  assert.equal(alg.areas[0].units[0].unitName, "지수함수와 로그함수");
});
