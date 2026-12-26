import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ProblemTransferError,
  transferProblemConcept,
  transferProblemConceptEdge,
  type Queryable,
  type TransactionalPool,
  type TransferWorkLogPayload,
} from "./problemConceptTransfer.ts";

interface LoggedQuery {
  kind: string;
  sql: string;
  params: unknown[];
}

function classifySql(sql: string): string {
  const s = sql.trim();
  if (s === "BEGIN" || s === "COMMIT" || s === "ROLLBACK") return s;
  if (s.includes("FROM kg.problems")) return "select-problem";
  if (s.includes("FROM kg.math_concepts")) return "select-concepts";
  if (s.includes("COUNT(DISTINCT pce.problem_id)")) return "select-counts";
  if (s.includes("MAX(display_order)")) return "select-next-order";
  if (s.startsWith("SELECT") && s.includes("kg.problem_concept_edges")) return "select-active-edges";
  if (s.includes("SET is_active = false")) return "retire-edge";
  if (s.includes("SET is_primary = true")) return "promote-edge";
  if (s.includes("SET rationale =")) return "update-rationale";
  if (s.startsWith("INSERT INTO kg.problem_concept_edges")) return "insert-edge";
  if (s.includes("SET superseded_by =")) return "link-superseded-by";
  return "other";
}

function makeEdgeClient(
  activeEdges: Record<string, unknown>[],
  opts?: { nextOrder?: number; insertedId?: number }
) {
  const log: LoggedQuery[] = [];
  const client: Queryable = {
    async query(sql, params = []) {
      const kind = classifySql(sql);
      log.push({ kind, sql, params });
      if (kind === "select-active-edges") return { rows: activeEdges };
      if (kind === "select-next-order") return { rows: [{ next_order: opts?.nextOrder ?? 4 }] };
      if (kind === "insert-edge") return { rows: [{ id: opts?.insertedId ?? 901 }] };
      return { rows: [] };
    },
  };
  return { client, log };
}

test("moved primary: retires fromEdge BEFORE inserting new primary edge and links superseded_by", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 11, concept_id: 100, is_primary: true, relation_kind: "primary_concept", display_order: 2 }],
    { nextOrder: 5, insertedId: 777 }
  );

  const res = await transferProblemConceptEdge(client, {
    problemId: 42,
    fromConceptId: 100,
    toConceptId: 200,
    reason: "  개념 내용과 불일치  ",
    actor: "alice@qoolla.com",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 777,
    retiredEdgeId: 11,
  });

  const kinds = log.map((q) => q.kind);
  assert.deepEqual(kinds, [
    "select-active-edges",
    "retire-edge",
    "select-next-order",
    "insert-edge",
    "link-superseded-by",
  ]);
  assert.ok(kinds.indexOf("retire-edge") < kinds.indexOf("insert-edge"));

  const retire = log[1];
  assert.deepEqual(retire.params, [11]);

  const insert = log[3];
  assert.deepEqual(insert.params, [
    42,
    200,
    true,
    "primary_concept",
    5,
    "human:alice@qoolla.com",
    "개념 내용과 불일치",
  ]);

  const sup = log[4];
  assert.deepEqual(sup.params, [11, 777]);
});

test("moved secondary/reference: preserves is_primary=false and relation_kind='reference_note'", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 21, concept_id: 100, is_primary: false, relation_kind: "reference_note", display_order: 1 }],
    { nextOrder: 3, insertedId: 808 }
  );

  const res = await transferProblemConceptEdge(client, {
    problemId: 55,
    fromConceptId: 100,
    toConceptId: 300,
    reason: "   ",
    actor: "bob",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 808,
    retiredEdgeId: 21,
  });

  const insert = log.find((q) => q.kind === "insert-edge");
  assert.ok(insert);
  assert.deepEqual(insert.params, [55, 300, false, "reference_note", 3, "human:bob", null]);
});

test("merged with promotion: retires primary fromEdge BEFORE promoting secondary target edge", async () => {
  const { client, log } = makeEdgeClient([
    { id: 31, concept_id: 100, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
    { id: 32, concept_id: 200, is_primary: false, relation_kind: "secondary_concept", display_order: 4 },
  ]);

  const res = await transferProblemConceptEdge(client, {
    problemId: 60,
    fromConceptId: 100,
    toConceptId: 200,
    reason: "주 개념 변경",
    actor: "carol",
  });

  assert.deepEqual(res, {
    edgeAction: "merged",
    newEdgeId: 32,
    retiredEdgeId: 31,
  });

  const kinds = log.map((q) => q.kind);
  assert.deepEqual(kinds, [
    "select-active-edges",
    "retire-edge",
    "promote-edge",
    "link-superseded-by",
  ]);
  assert.ok(kinds.indexOf("retire-edge") < kinds.indexOf("promote-edge"));
  assert.ok(!kinds.includes("insert-edge"));

  const promote = log[2];
  assert.deepEqual(promote.params, [32, "human:carol", "주 개념 변경"]);

  const sup = log[3];
  assert.deepEqual(sup.params, [31, 32]);
});

test("merged without promotion (no reason): retires secondary fromEdge and links superseded_by without extra writes", async () => {
  const { client, log } = makeEdgeClient([
    { id: 41, concept_id: 100, is_primary: false, relation_kind: "secondary_concept", display_order: 2 },
    { id: 42, concept_id: 200, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
  ]);

  const res = await transferProblemConceptEdge(client, {
    problemId: 70,
    fromConceptId: 100,
    toConceptId: 200,
    reason: null,
    actor: "dave",
  });

  assert.deepEqual(res, {
    edgeAction: "merged",
    newEdgeId: 42,
    retiredEdgeId: 41,
  });

  assert.deepEqual(
    log.map((q) => q.kind),
    ["select-active-edges", "retire-edge", "link-superseded-by"]
  );
  assert.deepEqual(log[2].params, [41, 42]);
});

test("merged without promotion (with reason): updates rationale on existingTarget without promoting", async () => {
  const { client, log } = makeEdgeClient([
    { id: 51, concept_id: 100, is_primary: false, relation_kind: "reference_note", display_order: 2 },
    { id: 52, concept_id: 200, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
  ]);

  const res = await transferProblemConceptEdge(client, {
    problemId: 71,
    fromConceptId: 100,
    toConceptId: 200,
    reason: "중복 연결 정리",
    actor: "eve",
  });

  assert.deepEqual(res, {
    edgeAction: "merged",
    newEdgeId: 52,
    retiredEdgeId: 51,
  });

  assert.deepEqual(
    log.map((q) => q.kind),
    ["select-active-edges", "retire-edge", "update-rationale", "link-superseded-by"]
  );
  assert.deepEqual(log[2].params, [52, "중복 연결 정리", "human:eve"]);
});

test("same-concept transfer throws 400 ProblemTransferError without touching DB", async () => {
  const { client, log } = makeEdgeClient([]);
  await assert.rejects(
    () =>
      transferProblemConceptEdge(client, {
        problemId: 10,
        fromConceptId: 100,
        toConceptId: 100,
        actor: "alice",
      }),
    (e: unknown) => {
      assert.ok(e instanceof ProblemTransferError);
      assert.equal(e.status, 400);
      assert.equal(e.message, "같은 개념으로는 전이할 수 없습니다.");
      return true;
    }
  );
  assert.equal(log.length, 0);
});

test("missing active edge throws 404 ProblemTransferError with no writes", async () => {
  const { client, log } = makeEdgeClient([
    { id: 61, concept_id: 999, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
  ]);

  await assert.rejects(
    () =>
      transferProblemConceptEdge(client, {
        problemId: 10,
        fromConceptId: 100,
        toConceptId: 200,
        actor: "alice",
      }),
    (e: unknown) => {
      assert.ok(e instanceof ProblemTransferError);
      assert.equal(e.status, 404);
      assert.equal(e.message, "현재 개념에 연결된 예제를 찾을 수 없습니다.");
      return true;
    }
  );
  assert.deepEqual(
    log.map((q) => q.kind),
    ["select-active-edges"]
  );
});

function makeFakePool(opts: {
  problem?: Record<string, unknown> | null;
  concepts?: Record<string, unknown>[];
  activeEdges?: Record<string, unknown>[];
  counts?: Record<string, unknown>[];
  nextOrder?: number;
  insertedId?: number;
}) {
  const events: string[] = [];
  let released = false;

  const db: TransactionalPool = {
    async connect() {
      return {
        async query(sql) {
          const kind = classifySql(sql);
          events.push(kind);
          if (kind === "select-problem") return { rows: opts.problem ? [opts.problem] : [] };
          if (kind === "select-concepts") return { rows: opts.concepts ?? [] };
          if (kind === "select-active-edges") return { rows: opts.activeEdges ?? [] };
          if (kind === "select-next-order") return { rows: [{ next_order: opts.nextOrder ?? 2 }] };
          if (kind === "insert-edge") return { rows: [{ id: opts.insertedId ?? 500 }] };
          if (kind === "select-counts") return { rows: opts.counts ?? [] };
          return { rows: [] };
        },
        release() {
          released = true;
          events.push("release");
        },
      };
    },
  };

  return { db, events, isReleased: () => released };
}

test("transferProblemConcept: full transaction commits, returns updated counts, and logs work AFTER commit", async () => {
  const { db, events, isReleased } = makeFakePool({
    problem: { id: 99, external_id: "I-T01-02-01", source_book: "수력충전_중등수학" },
    concepts: [
      { id: 10, source_id: 1001, title: "<b>소인수분해</b>" },
      { id: 20, source_id: 1002, title: "최대공약수" },
    ],
    activeEdges: [
      { id: 11, concept_id: 10, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
    ],
    // Concept 10 now has 0 examples (omitted by GROUP BY), concept 20 has 4
    counts: [{ concept_id: 20, example_count: 4 }],
    nextOrder: 4,
    insertedId: 512,
  });

  const logged: TransferWorkLogPayload[] = [];
  const res = await transferProblemConcept(
    {
      problemId: 99,
      fromConceptId: 10,
      toConceptId: 20,
      reason: "오배정 수정",
      actor: "editor@qoolla.com",
    },
    {
      db,
      writeLog: async (entry) => {
        events.push("writeLog");
        logged.push(entry);
      },
    }
  );

  assert.equal(isReleased(), true);
  assert.deepEqual(res, {
    ok: true,
    problemId: 99,
    externalId: "I-T01-02-01",
    fromConceptId: 10,
    fromConceptTitle: "소인수분해",
    toConceptId: 20,
    toConceptTitle: "최대공약수",
    edgeAction: "moved",
    newEdgeId: 512,
    retiredEdgeId: 11,
    fromConceptExampleCount: 0,
    toConceptExampleCount: 4,
  });

  assert.ok(events.indexOf("retire-edge") < events.indexOf("insert-edge"));
  assert.ok(events.indexOf("COMMIT") < events.indexOf("writeLog"));
  assert.equal(logged.length, 1);
  assert.equal(logged[0].category, "problem");
  assert.equal(logged[0].action, "migrate");
  assert.equal(logged[0].itemCount, 1);
  assert.equal(logged[0].bookStem, "수력충전_중등수학");
  assert.equal(logged[0].actor, "editor@qoolla.com");
  assert.match(logged[0].summary, /I-T01-02-01/);
  assert.match(logged[0].summary, /소인수분해/);
  assert.match(logged[0].summary, /최대공약수/);
});

test("transferProblemConcept: rolls back and returns 404 when problem or target concept is missing", async () => {
  const missingProb = makeFakePool({ problem: null });
  let logCalled = false;
  await assert.rejects(
    () =>
      transferProblemConcept(
        { problemId: 999, fromConceptId: 10, toConceptId: 20, actor: "editor" },
        {
          db: missingProb.db,
          writeLog: async () => {
            logCalled = true;
          },
        }
      ),
    (e: unknown) => e instanceof ProblemTransferError && e.status === 404
  );
  assert.ok(missingProb.events.includes("ROLLBACK"));
  assert.equal(missingProb.isReleased(), true);
  assert.equal(logCalled, false);

  const missingTarget = makeFakePool({
    problem: { id: 99, external_id: "P-1", source_book: "book" },
    concepts: [{ id: 10, source_id: 1001, title: "원본" }],
  });
  await assert.rejects(
    () =>
      transferProblemConcept(
        { problemId: 99, fromConceptId: 10, toConceptId: 20, actor: "editor" },
        {
          db: missingTarget.db,
          writeLog: async () => {
            logCalled = true;
          },
        }
      ),
    (e: unknown) => e instanceof ProblemTransferError && e.status === 404
  );
  assert.ok(missingTarget.events.includes("ROLLBACK"));
  assert.equal(missingTarget.isReleased(), true);
  assert.equal(logCalled, false);
});

test("transferProblemConcept: workLog failure after COMMIT never breaks the committed transfer", async () => {
  const { db, events } = makeFakePool({
    problem: { id: 12, external_id: "EX-12", source_book: "book" },
    concepts: [
      { id: 10, source_id: 1001, title: "A" },
      { id: 20, source_id: 1002, title: "B" },
    ],
    activeEdges: [
      { id: 1, concept_id: 10, is_primary: true, relation_kind: "primary_concept", display_order: 1 },
    ],
    counts: [
      { concept_id: 10, example_count: 2 },
      { concept_id: 20, example_count: 3 },
    ],
  });

  const res = await transferProblemConcept(
    { problemId: 12, fromConceptId: 10, toConceptId: 20, actor: "editor" },
    {
      db,
      writeLog: async () => {
        throw new Error("work_log unavailable");
      },
    }
  );

  assert.equal(res.ok, true);
  assert.equal(res.fromConceptExampleCount, 2);
  assert.equal(res.toConceptExampleCount, 3);
  assert.ok(events.includes("COMMIT"));
  assert.ok(!events.includes("ROLLBACK"));
});
