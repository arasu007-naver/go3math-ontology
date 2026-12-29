import assert from "node:assert/strict";
import { test } from "node:test";
import { ConceptExampleError, registerConceptExamples } from "./conceptExampleRegister.ts";
import {
  insertImportedConceptExamplesToMariaDb,
  shortAnswerForMaria,
  toMariaUtf8,
  type MariaDbWritePool,
} from "./legacyWriteDb.ts";
import type { TransactionalPool } from "./problemConceptTransfer.ts";

interface Opts {
  concept?: boolean;
  conceptSourceId?: number | null;
  conceptSchoolType?: string | null;
  conceptUnits?: { unit_id: string; is_primary: boolean }[];
  activeProblems?: number[];
  sameConcept?: number[];
  primary?: number[];
  maxOrder?: number;
  nextCreatedProblemId?: number;
}

function makeDb(o: Opts = {}) {
  const log: { kind: string; sql: string; params: unknown[] }[] = [];
  let createdSeq = o.nextCreatedProblemId ?? 500;
  const db: TransactionalPool = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          const s = sql.trim();
          let kind = "other";
          let rows: Record<string, unknown>[] = [];
          if (s === "BEGIN" || s === "COMMIT" || s === "ROLLBACK") kind = s;
          else if (s.includes("FROM kg.math_concepts")) {
            kind = "concept";
            if (o.concept !== false) {
              rows = [
                {
                  id: 5,
                  source_id: o.conceptSourceId ?? 105,
                  title: "<b>개념</b>",
                  school_type: o.conceptSchoolType ?? null,
                },
              ];
            }
          } else if (s.includes("FROM kg.concept_unit_edges")) {
            kind = "concept_units";
            rows = o.conceptUnits ?? [{ unit_id: "L3-MID2-01", is_primary: true }];
          } else if (s.startsWith("INSERT INTO kg.problems")) {
            kind = "insert_problem";
            rows = [{ id: createdSeq++ }];
          } else if (s.includes("FROM kg.problems") && !s.includes("COUNT")) {
            kind = "problems";
            const ids = (params[0] as number[]).filter((i) => (o.activeProblems ?? [1, 2, 3]).includes(i));
            rows = ids.map((id) => ({ id, source_book: "bk" }));
          } else if (s.includes("MAX(display_order)")) {
            kind = "order";
            rows = [{ max_order: o.maxOrder ?? 4 }];
          } else if (s.includes("COUNT(DISTINCT")) {
            kind = "count";
            rows = [{ example_count: 9 }];
          } else if (s.startsWith("SELECT") && s.includes("kg.problem_concept_edges")) {
            kind = "edges";
            const pid = params[0] as number;
            rows = [];
            if (o.sameConcept?.includes(pid)) rows.push({ concept_id: 5, is_primary: false });
            if (o.primary?.includes(pid)) rows.push({ concept_id: 77, is_primary: true });
          } else if (s.startsWith("INSERT INTO kg.problem_concept_edges")) kind = "insert";
          else if (s.startsWith("UPDATE")) kind = "update";
          log.push({ kind, sql, params });
          return { rows };
        },
      };
    },
  };
  return { db, log };
}

const noLog = async () => {};

test("주 엣지가 없으면 primary_concept로 INSERT, 순서/judged_by/source", async () => {
  const { db, log } = makeDb({ maxOrder: 4 });
  const res = await registerConceptExamples({ conceptId: 5, problemIds: [2, 1, 2], actor: "a@b" }, { db, writeLog: noLog });
  const ins = log.filter((l) => l.kind === "insert");
  assert.equal(ins.length, 2);
  assert.match(ins[0].sql, /primary_concept/);
  assert.deepEqual(ins[0].params.slice(0, 1), [2]);
  assert.ok(ins[0].params.includes(5));
  assert.ok(ins[0].params.includes(true));
  assert.ok(ins[0].params.includes("human:a@b"));
  assert.ok(ins[0].params.includes(5) && ins[0].params.includes(5));
  assert.ok(ins[1].params.includes(6));
  assert.ok(ins[0].sql.includes("'concept-examples'"));
  assert.deepEqual(res.addedProblemIds, [2, 1]);
  assert.deepEqual(res.createdProblemIds, []);
  assert.deepEqual(res.createdLegacyQuestionUnitIds, []);
  assert.deepEqual(res.importedMapping, []);
  assert.equal(res.exampleCount, 9);
  assert.equal(log.at(-1)!.kind, "COMMIT");
});

test("다른 개념에 주 엣지가 있으면 secondary, UPDATE 없음", async () => {
  const { db, log } = makeDb({ primary: [1] });
  await registerConceptExamples({ conceptId: 5, problemIds: [1], actor: "a" }, { db, writeLog: noLog });
  const ins = log.filter((l) => l.kind === "insert");
  assert.equal(ins.length, 1);
  assert.match(ins[0].sql, /secondary_concept/);
  assert.ok(ins[0].params.includes(false));
  assert.equal(log.filter((l) => l.kind === "update").length, 0);
});

test("이미 같은 개념 엣지는 skipped", async () => {
  const { db, log } = makeDb({ sameConcept: [1] });
  let logged = 0;
  const res = await registerConceptExamples({ conceptId: 5, problemIds: [1, 2], actor: "a" }, { db, writeLog: async () => { logged++; } });
  assert.deepEqual(res.skippedProblemIds, [1]);
  assert.deepEqual(res.addedProblemIds, [2]);
  assert.equal(log.filter((l) => l.kind === "insert").length, 1);
  assert.equal(logged, 1);
});

test("added 0이면 이력 없음, 이력 실패해도 성공", async () => {
  const a = makeDb({ sameConcept: [1] });
  let logged = 0;
  await registerConceptExamples({ conceptId: 5, problemIds: [1], actor: "a" }, { db: a.db, writeLog: async () => { logged++; } });
  assert.equal(logged, 0);
  const b = makeDb();
  const res = await registerConceptExamples({ conceptId: 5, problemIds: [1], actor: "a" }, { db: b.db, writeLog: async () => { throw new Error("x"); } });
  assert.equal(res.added, 1);
});

test("없는 개념 404 + ROLLBACK", async () => {
  const { db, log } = makeDb({ concept: false });
  await assert.rejects(
    registerConceptExamples({ conceptId: 5, problemIds: [1], actor: "a" }, { db, writeLog: noLog }),
    (e: unknown) => e instanceof ConceptExampleError && e.status === 404 && e.message === "해당 개념을 찾을 수 없습니다."
  );
  assert.ok(log.some((l) => l.kind === "ROLLBACK"));
  assert.ok(!log.some((l) => l.kind === "insert" || l.kind === "COMMIT"));
});

test("없는 문제가 있으면 404, INSERT 없음", async () => {
  const { db, log } = makeDb({ activeProblems: [1] });
  await assert.rejects(
    registerConceptExamples({ conceptId: 5, problemIds: [1, 9], actor: "a" }, { db, writeLog: noLog }),
    (e: unknown) => e instanceof ConceptExampleError && e.status === 404 && e.message === "문제를 찾을 수 없습니다: 9"
  );
  assert.ok(log.some((l) => l.kind === "ROLLBACK"));
  assert.ok(!log.some((l) => l.kind === "insert" || l.kind === "COMMIT"));
});

test("importedExamples: MariaDB 선반영 → PG kg.problems 업서트 → concept-examples-import 엣지 연결", async () => {
  const { db, log } = makeDb({
    conceptSourceId: 321,
    conceptUnits: [{ unit_id: "L4-HCM1-02", is_primary: true }],
    nextCreatedProblemId: 901,
  });

  const order: string[] = [];
  let capturedMariaInput: unknown = null;
  let capturedWorkLog: Record<string, unknown> | undefined;

  const res = await registerConceptExamples(
    {
      conceptId: 5,
      importedExamples: [
        {
          clientId: -1,
          sectionLabel: "유제 1",
          sourceBook: "63.json",
          problemHtml: "실수 $a<b$일 때 $a+1<b+1$임을 보이시오.",
          solutionHtml: "양변에 $1$을 더하면 $a+1<b+1$이다.",
          answerHtml: "$a+1<b+1$",
          hintHtml: "부등식의 성질을 이용한다.",
          problemMd: "실수 $a<b$일 때 $a+1<b+1$임을 보이시오.",
          solutionMd: "양변에 $1$을 더하면 $a+1<b+1$이다.",
          answerMd: "$a+1<b+1$",
          hintMd: "부등식의 성질을 이용한다.",
        },
      ],
      actor: "tester@qoolla.com",
    },
    {
      db,
      insertImportedToMariaDb: async (input) => {
        order.push("mariadb");
        capturedMariaInput = input;
        return input.items.map((item, idx) => ({
          clientId: item.clientId,
          legacyQuestionUnitId: 88001 + idx,
          sourceKey: `ce-imp:c${input.concept.conceptId}:deadbeef000000000000000${idx}`,
          problemHtml: item.problemHtml,
          solutionHtml: item.solutionHtml,
          answerHtml: item.answerHtml,
          hintHtml: item.hintHtml,
        }));
      },
      writeLog: async (entry) => {
        order.push("worklog");
        capturedWorkLog = entry.detail;
      },
    }
  );

  // MariaDB called before PG BEGIN/INSERT
  assert.equal(order[0], "mariadb");
  assert.equal(order[1], "worklog");

  const mariaArg = capturedMariaInput as {
    concept: { conceptId: number; mariaConceptId: number | null; fallbackCurriculumType: string };
    items: { problemHtml: string; solutionHtml: string; answerHtml: string }[];
  };
  assert.equal(mariaArg.concept.mariaConceptId, 321);
  assert.equal(mariaArg.concept.fallbackCurriculumType, "HIGHSCHOOL_1");
  // Raw '<' in math converted to \lt for MathJax HTML safety
  assert.ok(mariaArg.items[0].problemHtml.includes("\\lt "));

  const insProb = log.filter((l) => l.kind === "insert_problem");
  assert.equal(insProb.length, 1);
  assert.equal(insProb[0].params[0], "CE-IMP-C5-88001");
  assert.equal(insProb[0].params[1], 88001);
  assert.equal(insProb[0].params[2], "high");
  assert.equal(insProb[0].params[3], "63.json");
  assert.equal(insProb[0].params[4], "유제 1");
  assert.equal(insProb[0].params[5], "고1");

  const insEdges = log.filter((l) => l.kind === "insert");
  assert.equal(insEdges.length, 1);
  assert.ok(insEdges[0].sql.includes("'concept-examples-import'"));

  assert.deepEqual(res.createdProblemIds, [901]);
  assert.deepEqual(res.createdLegacyQuestionUnitIds, [88001]);
  assert.deepEqual(res.addedProblemIds, [901]);
  assert.deepEqual(res.importedMapping, [
    { clientId: -1, problemId: 901, legacyQuestionUnitId: 88001 },
  ]);
  const workLogDetail = capturedWorkLog as Record<string, unknown> | undefined;
  assert.deepEqual(workLogDetail?.createdProblemIds, [901]);
  assert.deepEqual(workLogDetail?.createdLegacyQuestionUnitIds, [88001]);
  assert.equal(log.at(-1)!.kind, "COMMIT");
});

test("importedExamples + 기존 problemIds 혼합 등록: source 구분 및 MariaDB 실패 시 PG 미기록", async () => {
  // 1) 혼합 성공
  const mixed = makeDb({ activeProblems: [2], nextCreatedProblemId: 700 });
  const res = await registerConceptExamples(
    {
      conceptId: 5,
      problemIds: [2],
      importedExamples: [
        {
          clientId: -1,
          problemHtml: "<p>가져온 문제</p>",
          solutionHtml: "<p>풀이</p>",
          answerHtml: "",
        },
      ],
      actor: "a",
    },
    {
      db: mixed.db,
      writeLog: noLog,
      insertImportedToMariaDb: async (input) => [
        {
          clientId: input.items[0].clientId,
          legacyQuestionUnitId: 77701,
          sourceKey: "ce-imp:c5:1234567890abcdef12345678",
          problemHtml: input.items[0].problemHtml,
          solutionHtml: input.items[0].solutionHtml,
          answerHtml: input.items[0].answerHtml,
          hintHtml: null,
        },
      ],
    }
  );
  const edgeIns = mixed.log.filter((l) => l.kind === "insert");
  assert.equal(edgeIns.length, 2);
  assert.ok(edgeIns[0].sql.includes("'concept-examples'"));
  assert.ok(edgeIns[1].sql.includes("'concept-examples-import'"));
  assert.deepEqual(res.addedProblemIds, [2, 700]);
  assert.deepEqual(res.createdProblemIds, [700]);
  // Empty answerHtml falls back to <div>풀이 참조</div> and answer_md "풀이 참조"
  const insProb = mixed.log.find((l) => l.kind === "insert_problem")!;
  assert.equal(insProb.params[9], "풀이 참조");
  assert.equal(insProb.params[13], "<div>풀이 참조</div>");

  // 2) MariaDB 실패 시 PG 쓰기/BEGIN 없음
  const failDb = makeDb({ activeProblems: [2] });
  await assert.rejects(
    registerConceptExamples(
      {
        conceptId: 5,
        problemIds: [2],
        importedExamples: [{ clientId: -1, problemHtml: "<p>문제</p>" }],
        actor: "a",
      },
      {
        db: failDb.db,
        writeLog: noLog,
        insertImportedToMariaDb: async () => {
          throw new Error("MariaDB connection refused");
        },
      }
    ),
    /MariaDB connection refused/
  );
  assert.ok(!failDb.log.some((l) => l.kind === "BEGIN" || l.kind === "insert_problem" || l.kind === "insert"));
});

test("importedExamples 사전 검증 실패(없는 개념 또는 없는 기존 problemId) 시 MariaDB 호출 안 함", async () => {
  let mariaCalled = false;
  const mockMaria = async () => {
    mariaCalled = true;
    return [];
  };

  const noConcept = makeDb({ concept: false });
  await assert.rejects(
    registerConceptExamples(
      {
        conceptId: 5,
        importedExamples: [{ problemHtml: "<p>문제</p>" }],
        actor: "a",
      },
      { db: noConcept.db, insertImportedToMariaDb: mockMaria, writeLog: noLog }
    ),
    (e: unknown) => e instanceof ConceptExampleError && e.status === 404
  );
  assert.equal(mariaCalled, false);

  const missingProb = makeDb({ activeProblems: [1] });
  await assert.rejects(
    registerConceptExamples(
      {
        conceptId: 5,
        problemIds: [1, 999],
        importedExamples: [{ problemHtml: "<p>문제</p>" }],
        actor: "a",
      },
      { db: missingProb.db, insertImportedToMariaDb: mockMaria, writeLog: noLog }
    ),
    (e: unknown) => e instanceof ConceptExampleError && e.status === 404 && e.message.includes("999")
  );
  assert.equal(mariaCalled, false);
});

test("legacyWriteDb: toMariaUtf8, shortAnswerForMaria, insert/update/join tables/rollback", async () => {
  assert.equal(toMariaUtf8("안녕😀수학🚀123"), "안녕수학123");
  assert.equal(shortAnswerForMaria("   "), "풀이 참조");
  assert.equal(shortAnswerForMaria("<p>  x = <b>3</b>  </p>"), "x = 3");
  const longAns = `<p>${"가".repeat(150)}</p>`;
  assert.equal(shortAnswerForMaria(longAns).length, 127);
  assert.ok(shortAnswerForMaria(longAns).endsWith("..."));

  // Full MariaDB transaction mock (1 new insert + 1 existing update)
  const queries: { sql: string; params: unknown[] }[] = [];
  let released = false;
  let existingSeen = false;

  const mockPool: MariaDbWritePool = {
    async getConnection() {
      return {
        release() {
          released = true;
        },
        async query(sql: string, params: unknown[] = []) {
          const s = sql.trim();
          queries.push({ sql: s, params });
          if (s.includes("FROM math_concepts mc")) {
            return [[{ id: 105, curriculum_type: "HIGHSCHOOL_2", chapter_id: 22, subject_id: 4 }]];
          }
          if (s.startsWith("SELECT id FROM question_units WHERE source_key")) {
            if (existingSeen) return [[{ id: 5555 }]];
            existingSeen = true;
            return [[]];
          }
          if (s.startsWith("INSERT INTO question_units")) {
            return [{ insertId: 4444 }];
          }
          if (s.includes("FROM math_concept_question_units")) return [[]];
          if (s.includes("FROM math_chapter_question_units")) return [[{ id: 99 }]];
          return [[]];
        },
      };
    },
  };

  const out = await insertImportedConceptExamplesToMariaDb(
    {
      concept: { conceptId: 5, mariaConceptId: 105, fallbackCurriculumType: "MIDDLESCHOOL_1" },
      actor: "admin@qoolla.com",
      items: [
        {
          clientId: -1,
          sourceBook: "5.json",
          problemHtml: "<p>문제1😀</p>",
          solutionHtml: "<p>풀이1</p>",
          answerHtml: "<p>정답1</p>",
          hintHtml: "<p>힌트1</p>",
          problemNum: 1,
        },
        {
          clientId: -2,
          sourceBook: "5.json",
          problemHtml: "<p>문제2</p>",
          solutionHtml: "<p>풀이2</p>",
          answerHtml: "",
          hintHtml: null,
          problemNum: 2,
        },
      ],
    },
    { pool: mockPool }
  );

  assert.equal(released, true);
  assert.equal(out.length, 2);
  assert.equal(out[0].legacyQuestionUnitId, 4444);
  assert.equal(out[0].problemHtml, "<p>문제1</p>");
  assert.equal(out[1].legacyQuestionUnitId, 5555);
  assert.ok(out[0].sourceKey.startsWith("ce-imp:c5:"));

  // Verify hint was prepended in raw_note_statement on insert
  const insQ = queries.find((q) => q.sql.startsWith("INSERT INTO question_units"))!;
  assert.equal(insQ.params[1], "HIGHSCHOOL_2");
  assert.equal(insQ.params[4], "<div><strong>[힌트]</strong></div>\n<p>힌트1</p>\n<p>풀이1</p>");
  assert.equal(insQ.params[8], 105);
  assert.equal(insQ.params[9], 22);
  assert.equal(insQ.params[10], 4);

  // Verify join tables & COMMIT
  assert.ok(queries.some((q) => q.sql.startsWith("INSERT INTO math_concept_question_units")));
  assert.ok(queries.some((q) => q.sql.startsWith("INSERT INTO question_concept_pair")));
  assert.ok(queries.some((q) => q.sql.startsWith("UPDATE math_chapter_question_units")));
  assert.ok(queries.some((q) => q.sql.startsWith("UPDATE question_units")));
  assert.equal(queries[0].sql, "BEGIN");
  assert.equal(queries.at(-1)!.sql, "COMMIT");
});

test("legacyWriteDb: 오류 시 ROLLBACK + release, mariaConceptId null 시 fallbackCurriculumType 사용", async () => {
  // 1) Error -> ROLLBACK + release
  const failQueries: string[] = [];
  let failReleased = false;
  const failPool: MariaDbWritePool = {
    async getConnection() {
      return {
        release() {
          failReleased = true;
        },
        async query(sql: string) {
          const s = sql.trim();
          failQueries.push(s);
          if (s.startsWith("INSERT INTO question_units")) {
            throw new Error("duplicate error");
          }
          return [[]];
        },
      };
    },
  };

  await assert.rejects(
    insertImportedConceptExamplesToMariaDb(
      {
        concept: { conceptId: 5, mariaConceptId: null, fallbackCurriculumType: "MIDDLESCHOOL_2" },
        actor: "a",
        items: [
          {
            clientId: -1,
            sourceBook: "5.json",
            problemHtml: "<p>p</p>",
            solutionHtml: "",
            answerHtml: "",
            hintHtml: null,
            problemNum: 1,
          },
        ],
      },
      { pool: failPool }
    ),
    /duplicate error/
  );
  assert.equal(failReleased, true);
  assert.equal(failQueries[0], "BEGIN");
  assert.equal(failQueries.at(-1), "ROLLBACK");

  // 2) mariaConceptId null -> uses fallbackCurriculumType and skips concept/chapter join tables
  const okQueries: { sql: string; params: unknown[] }[] = [];
  const okPool: MariaDbWritePool = {
    async getConnection() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          const s = sql.trim();
          okQueries.push({ sql: s, params });
          if (s.startsWith("INSERT INTO question_units")) return [{ insertId: 6001 }];
          return [[]];
        },
      };
    },
  };

  const out = await insertImportedConceptExamplesToMariaDb(
    {
      concept: { conceptId: 9, mariaConceptId: null, fallbackCurriculumType: "MIDDLESCHOOL_2" },
      actor: "a",
      items: [
        {
          clientId: -1,
          sourceBook: "9.json",
          problemHtml: "<p>p</p>",
          solutionHtml: "<p>s</p>",
          answerHtml: "",
          hintHtml: null,
          problemNum: 1,
        },
      ],
    },
    { pool: okPool }
  );
  assert.equal(out[0].legacyQuestionUnitId, 6001);
  const insQ = okQueries.find((q) => q.sql.startsWith("INSERT INTO question_units"))!;
  assert.equal(insQ.params[1], "MIDDLESCHOOL_2");
  assert.equal(insQ.params[8], null);
  assert.equal(insQ.params[9], null);
  assert.equal(insQ.params[10], null);
  assert.ok(!okQueries.some((q) => q.sql.includes("math_concept_question_units")));
  assert.ok(!okQueries.some((q) => q.sql.includes("question_concept_pair")));
  assert.ok(!okQueries.some((q) => q.sql.includes("math_chapter_question_units")));
});
