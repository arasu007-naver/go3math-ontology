import assert from "node:assert/strict";
import { test } from "node:test";
import {
  basicConceptExclusionSql,
  buildChapterConceptsSql,
  sortByPrerequisites,
  buildChapterProblemsWhereSql,
  buildMathOntologyTree,
  normalizeConceptRow,
  normalizeProblemRow,
  normalizeSearchRow,
  rankSearchItems,
  shownConceptSql,
} from "./mathOntologyQueries.ts";

test("shownConceptSql and basicConceptExclusionSql encode required DB rules", () => {
  const shown = shownConceptSql("mc.");
  assert.match(shown, /mc\.source_id > 0/);
  assert.match(shown, /mc\.source_id <= -200001/);

  const excl = basicConceptExclusionSql("mc.");
  assert.match(excl, /COALESCE\(mc\.school_type, ''\) <> 'HIGHSCHOOL'/);
  assert.match(excl, /hce\.unit_id LIKE 'L3-HIGH-%'/);
  assert.match(excl, /hce\.unit_id LIKE 'L4-H%'/);
  assert.match(excl, /hce\.unit_id LIKE 'L4-ESSAY-%'/);
});

test("buildChapterConceptsSql builds safe queries per track and unitId", () => {
  const mid = buildChapterConceptsSql("L3-MID1-01", "basic", true);
  assert.ok(mid);
  assert.deepEqual(mid.params, ["L3-MID1-01"]);
  assert.match(mid.sql, /COALESCE\(mc\.school_type, ''\) <> 'HIGHSCHOOL'/);
  assert.match(mid.sql, /problem_concept_edges/);

  const extra = buildChapterConceptsSql("L1-NUM:extra", "basic", false);
  assert.ok(extra);
  assert.deepEqual(extra.params, ["L1-NUM"]);
  assert.match(extra.sql, /mce\.unit_id LIKE 'L3-MID%'/);
  assert.match(extra.sql, /0 AS example_count/);

  // Reject high-school unit requested under basic track
  assert.equal(buildChapterConceptsSql("L4-HCM1-01", "basic", true), null);
  assert.equal(buildChapterConceptsSql("L1-STUDY:extra", "basic", true), null);

  // High-school chapter
  const high = buildChapterConceptsSql("L4-HCM1-01", "high", true);
  assert.ok(high);
  assert.deepEqual(high.params, ["L4-HCM1-01"]);
  assert.doesNotMatch(high.sql, /<> 'HIGHSCHOOL'/);

  // Reject middle-school unit requested under high track
  assert.equal(buildChapterConceptsSql("L3-MID1-01", "high", true), null);
});

test("buildChapterProblemsWhereSql handles regular and :extra units", () => {
  const regular = buildChapterProblemsWhereSql("L3-MID2-03");
  assert.deepEqual(regular.params, ["L3-MID2-03"]);
  assert.doesNotMatch(regular.whereSql, /NOT EXISTS/);

  const extra = buildChapterProblemsWhereSql("L1-GEO:extra");
  assert.deepEqual(extra.params, ["L1-GEO"]);
  assert.match(extra.whereSql, /NOT EXISTS/);
  assert.match(extra.whereSql, /mpue\.unit_id LIKE 'L3-MID%'/);
});

test("buildMathOntologyTree sorts chapters, appends :extra only when non-empty, and computes stats", () => {
  const tree = buildMathOntologyTree({
    basicChapters: [
      { subject_id: "L1-NUM", chapter_id: "L3-MID2-01", chapter_name: "유리수와 순환소수", grade: 2, ord: 1 },
      { subject_id: "L1-NUM", chapter_id: "L3-MID1-02", chapter_name: "정수와 유리수", grade: 1, ord: 2 },
      { subject_id: "L1-NUM", chapter_id: "L3-MID1-01", chapter_name: "소인수분해", grade: 1, ord: 1 },
      { subject_id: "L1-GEO", chapter_id: "L3-MID1-06", chapter_name: "기본 도형", grade: 1, ord: 1 },
    ],
    highChapters: [
      { subject_id: "L3-HIGH-CM1", chapter_id: "L4-HCM1-02", chapter_name: "나머지정리와 인수분해", ord: 2 },
      { subject_id: "L3-HIGH-CM1", chapter_id: "L4-HCM1-01", chapter_name: "다항식의 연산", ord: 1 },
    ],
    basicConceptCounts: [
      { key: "L3-MID1-01", n: 8 },
      { key: "L3-MID1-02", n: 10 },
      { key: "L3-MID2-01", n: 6 },
      { key: "L3-MID1-06", n: 12 },
    ],
    basicProblemCounts: [
      { key: "L3-MID1-01", n: 15 },
      { key: "L3-MID1-06", n: 9 },
    ],
    extraConceptCounts: [{ key: "L1-NUM", n: 4 }],
    extraProblemCounts: [{ key: "L1-GEO", n: 7 }],
    highConceptCounts: [
      { key: "L4-HCM1-01", n: 11 },
      { key: "L4-HCM1-02", n: 14 },
    ],
    highProblemCounts: [{ key: "L4-HCM1-01", n: 20 }],
  });

  assert.deepEqual(tree.root, { id: "root:go3-math", label: "Go3 Math" });
  assert.equal(tree.tracks.length, 2);
  assert.equal(tree.tracks[0].id, "basic");
  assert.equal(tree.tracks[0].subjects.length, 6);
  assert.equal(tree.tracks[1].id, "high");
  assert.equal(tree.tracks[1].subjects.length, 7);

  // L1-NUM chapters sorted by grade ASC, order ASC + :extra appended (has 4 extra concepts)
  const num = tree.tracks[0].subjects[0];
  assert.equal(num.id, "L1-NUM");
  assert.deepEqual(
    num.chapters.map((c) => c.id),
    ["L3-MID1-01", "L3-MID1-02", "L3-MID2-01", "L1-NUM:extra"]
  );
  assert.equal(num.chapters[3].isExtra, true);
  assert.equal(num.chapters[3].name, "심화·영역 종합");
  assert.equal(num.chapters[3].order, 99);
  assert.equal(num.chapters[3].grade, null);
  assert.equal(num.conceptCount, 28);
  assert.equal(num.chapterProblemCount, 15);

  // L1-EXPR has no extra concepts or problems -> no :extra chapter
  const expr = tree.tracks[0].subjects[1];
  assert.equal(expr.chapters.length, 0);

  // L1-GEO has extra problems (7) even with 0 extra concepts -> :extra chapter appended
  const geo = tree.tracks[0].subjects[5];
  assert.deepEqual(
    geo.chapters.map((c) => c.id),
    ["L3-MID1-06", "L1-GEO:extra"]
  );
  assert.equal(geo.chapters[1].chapterProblemCount, 7);

  // High school CM1 sorted by order ASC
  const cm1 = tree.tracks[1].subjects[0];
  assert.equal(cm1.name, "공통수학1");
  assert.deepEqual(
    cm1.chapters.map((c) => c.id),
    ["L4-HCM1-01", "L4-HCM1-02"]
  );
  assert.equal(cm1.conceptCount, 25);
  assert.equal(cm1.chapterProblemCount, 20);

  assert.deepEqual(tree.stats, {
    basicSubjects: 6,
    basicChapters: 6, // 4 regular + 2 extra
    basicConcepts: 40, // 28 + 12
    highSubjects: 7,
    highChapters: 2,
    highConcepts: 25,
  });
});

test("normalizeConceptRow resolves hwp-img-id and builds statementPreview", () => {
  const dto = normalizeConceptRow(
    {
      id: 42,
      source_id: 1001,
      title: "<b>소인수분해</b>",
      statement: '<p>자연수를 소수의 곱으로 나타낸다.<img hwp-img-id="IMG1" /></p>',
      html_statement: null,
      img_path: "mid/c1",
      concept_type: "DEFINITION",
      school_type: "MIDDLESCHOOL",
      example_count: 5,
    },
    "L3-MID1-01"
  );

  assert.equal(dto.id, 42);
  assert.equal(dto.title, "소인수분해");
  assert.equal(dto.exampleCount, 5);
  assert.equal(dto.unitId, "L3-MID1-01");
  assert.match(dto.statementHtml, /src="https:\/\/.*\/mid\/c1\/IMG1\.jpg"/);
  assert.equal(dto.statementPreview, "자연수를 소수의 곱으로 나타낸다.");
});

test("normalizeProblemRow resolves Korean sectionLabel", () => {
  const dto = normalizeProblemRow({
    id: 7,
    external_id: "I-T01-01",
    legacy_question_unit_id: 9001,
    source_book: "수력충전",
    section_type: "chapter_problem",
    section_label: "",
    question_format: "단답형(변환)",
    grade: "중1",
    high_school_link: null,
    exam_tag: null,
    problem_num: 1,
    relation_kind: "chapter_problem",
    is_primary: true,
    display_order: 1,
    problem_html: "<p>문제</p>",
    key_point_html: null,
    hint_html: null,
    answer_html: "<p>정답</p>",
    solution_html: "<p>풀이</p>",
  });
  assert.equal(dto.sectionLabel, "단원 문제");
  assert.equal(dto.legacyQuestionUnitId, 9001);
});

test("normalizeSearchRow and rankSearchItems prioritize exact/title matches and canonical names", () => {
  const itemBasic = normalizeSearchRow(
    {
      concept_id: 10,
      source_id: 500,
      title: "이차방정식의 근의 공식",
      statement: "<p>근의 공식 유도</p>",
      html_statement: null,
      img_path: null,
      example_count: 3,
      subject_id: "L1-EQ",
      chapter_id: "L3-MID3-04",
      chapter_name: "이차방정식",
    },
    "basic"
  );
  const itemHigh = normalizeSearchRow(
    {
      concept_id: 20,
      source_id: 600,
      title: "복소수",
      statement: "<p>이차방정식의 근의 공식 확장</p>",
      html_statement: null,
      img_path: null,
      example_count: 4,
      subject_id: "L3-HIGH-CM1",
      chapter_id: "L4-HCM1-03",
      chapter_name: "복소수와 이차방정식",
    },
    "high"
  );

  assert.equal(itemBasic.subjectName, "방정식과 부등식");
  assert.equal(itemHigh.subjectName, "공통수학1");

  const ranked = rankSearchItems([itemHigh, itemBasic], "이차방정식", 10);
  assert.deepEqual(
    ranked.map((r) => r.conceptId),
    [10, 20]
  );

  const bySource = rankSearchItems([itemBasic, itemHigh], "#600", 10);
  assert.equal(bySource[0].conceptId, 20);
});

test("sortByPrerequisites 는 선수 개념을 먼저 놓고, 읽기에 실패하면 원래 순서를 지킨다", async () => {
  const concepts = [1, 2, 3].map((id) => ({ id, title: `c${id}` }));
  let asked: number[] = [];
  const sorted = await sortByPrerequisites(concepts, async (ids) => {
    asked = ids;
    return [{ before: 3, after: 1 }];
  });
  assert.deepEqual(asked, [1, 2, 3]);
  assert.deepEqual(sorted.map((c) => c.id), [2, 3, 1]);
  assert.deepEqual(concepts.map((c) => c.id), [1, 2, 3], "캐시에 든 배열은 바꾸지 않는다");

  const failed = await sortByPrerequisites(concepts, async () => {
    throw new Error("db down");
  });
  assert.deepEqual(failed.map((c) => c.id), [1, 2, 3]);

  await sortByPrerequisites([concepts[0]], async () => assert.fail("개념이 하나면 읽지 않는다"));
});
