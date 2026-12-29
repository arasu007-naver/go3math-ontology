import assert from "node:assert/strict";
import { test } from "node:test";
import { ConceptExampleError, registerConceptExamples } from "./conceptExampleRegister.ts";
import type { TransactionalPool } from "./problemConceptTransfer.ts";

interface Opts {
  concept?: boolean;
  activeProblems?: number[];
  sameConcept?: number[];
  primary?: number[];
  maxOrder?: number;
}

function makeDb(o: Opts = {}) {
  const log: { kind: string; sql: string; params: unknown[] }[] = [];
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
            if (o.concept !== false) rows = [{ id: 5, title: "<b>개념</b>" }];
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
