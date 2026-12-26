import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BASIC_SUBJECTS,
  EXTRA_CHAPTER_NAME,
  HIGH_SUBJECTS,
  ONTOLOGY_ROOT,
  SECTION_LABEL,
  getSectionLabel,
  isBasicConceptEligible,
  isBasicUnitId,
  isHighSchoolUnitId,
  makeExtraUnitId,
  parseExtraUnitId,
  truncateStatementPreview,
} from "./mathOntology.ts";

test("ONTOLOGY_ROOT matches Go3 Math specification", () => {
  assert.deepEqual(ONTOLOGY_ROOT, { id: "root:go3-math", label: "Go3 Math" });
});

test("BASIC_SUBJECTS contains the exact 6 middle-school subjects in order", () => {
  assert.equal(BASIC_SUBJECTS.length, 6);
  assert.deepEqual(
    BASIC_SUBJECTS.map((s) => [s.order, s.id, s.name]),
    [
      [1, "L1-NUM", "수와 연산"],
      [2, "L1-EXPR", "식과 계산"],
      [3, "L1-EQ", "방정식과 부등식"],
      [4, "L1-FUNC", "함수"],
      [5, "L1-PROB", "경우의 수/확률과 통계"],
      [6, "L1-GEO", "도형"],
    ]
  );
});

test("HIGH_SUBJECTS contains the exact 7 high-school subjects in order", () => {
  assert.equal(HIGH_SUBJECTS.length, 7);
  assert.deepEqual(
    HIGH_SUBJECTS.map((s) => [s.order, s.id, s.name]),
    [
      [1, "L3-HIGH-CM1", "공통수학1"],
      [2, "L3-HIGH-CM2", "공통수학2"],
      [3, "L3-HIGH-ALG", "대수"],
      [4, "L3-HIGH-CAL1", "미적분1"],
      [5, "L3-HIGH-PS", "확률과 통계"],
      [6, "L3-HIGH-CAL2", "미적분2"],
      [7, "L3-HIGH-GEO", "기하"],
    ]
  );
});

test("SECTION_LABEL covers all kg.problems section types and getSectionLabel falls back cleanly", () => {
  const expectedKeys = [
    "concept_example",
    "test",
    "review",
    "bridge",
    "appendix_example",
    "advanced_essential",
    "subject_problem",
    "chapter_problem",
    "exam",
  ];
  for (const key of expectedKeys) {
    assert.ok(SECTION_LABEL[key] && SECTION_LABEL[key].length > 0, `missing label for ${key}`);
  }
  assert.equal(getSectionLabel("chapter_problem"), "단원 문제");
  assert.equal(getSectionLabel("unknown_type", "사용자 정의"), "사용자 정의");
  assert.equal(getSectionLabel("unknown_type", ""), "unknown_type");
});

test("isBasicConceptEligible: allows middle-school and L1-direct concepts without high-school edges", () => {
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", ["L3-MID1-01"]), true);
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", ["L1-NUM", "L3-MID1-01"]), true);
  assert.equal(isBasicConceptEligible(null, ["L1-GEO"]), true);
  assert.equal(isBasicConceptEligible(undefined, ["L3-MID3-09"]), true);
  assert.equal(isBasicConceptEligible("", ["L3-MID2-05"]), true);
});

test("isBasicConceptEligible: strictly excludes HIGHSCHOOL schoolType and any high-school/essay unit edges", () => {
  assert.equal(isBasicConceptEligible("HIGHSCHOOL", ["L3-MID1-01"]), false);
  assert.equal(isBasicConceptEligible("highschool", ["L1-NUM"]), false);
  assert.equal(isBasicConceptEligible(" HIGHSCHOOL ", ["L3-MID2-01"]), false);
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", ["L3-MID1-01", "L4-HCM1-01"]), false);
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", ["L1-FUNC", "L3-HIGH-CM2"]), false);
  assert.equal(isBasicConceptEligible(null, ["L3-MID3-04", "L4-ESSAY-01"]), false);
  assert.equal(isBasicConceptEligible(null, ["L4-HGEO-02"]), false);
});

test("isBasicConceptEligible: rejects concepts with no basic edges or only L1-STUDY", () => {
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", []), false);
  assert.equal(isBasicConceptEligible("MIDDLESCHOOL", ["L1-STUDY"]), false);
  assert.equal(isBasicConceptEligible(null, ["L3-STUDY-PSS"]), false);
});

test("unit ID helpers and extra chapter ID parsing", () => {
  assert.equal(isHighSchoolUnitId("L3-HIGH-CM1"), true);
  assert.equal(isHighSchoolUnitId("L4-HCM1-01"), true);
  assert.equal(isHighSchoolUnitId("L4-ESSAY-01"), true);
  assert.equal(isHighSchoolUnitId("L3-MID1-01"), false);

  assert.equal(isBasicUnitId("L3-MID1-01"), true);
  assert.equal(isBasicUnitId("L1-NUM"), true);
  assert.equal(isBasicUnitId("L1-STUDY"), false);
  assert.equal(isBasicUnitId("L4-HCM1-01"), false);

  assert.equal(makeExtraUnitId("L1-NUM"), "L1-NUM:extra");
  assert.equal(parseExtraUnitId("L1-NUM:extra"), "L1-NUM");
  assert.equal(parseExtraUnitId("L1-GEO:extra"), "L1-GEO");
  assert.equal(parseExtraUnitId("L1-STUDY:extra"), null);
  assert.equal(parseExtraUnitId("L3-MID1-01"), null);
  assert.equal(parseExtraUnitId("L3-HIGH-CM1:extra"), null);
  assert.equal(EXTRA_CHAPTER_NAME, "심화·영역 종합");
});

test("truncateStatementPreview normalizes whitespace and truncates cleanly", () => {
  assert.equal(truncateStatementPreview("  a   b\n\tc  ", 20), "a b c");
  const longText = "소인수분해는 자연수를 소수들만의 곱으로 나타내는 방법입니다. ".repeat(10);
  const preview = truncateStatementPreview(longText, 80);
  assert.ok(preview.length <= 80);
  assert.ok(preview.endsWith("…"));
});
