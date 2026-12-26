import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ProblemUnitTransferError,
  parseTransferUnitId,
  transferProblemUnit,
  transferProblemUnitEdge,
  type Queryable,
  type TransactionalPool,
  type UnitTransferWorkLogPayload,
} from "./problemUnitTransfer.ts";

interface LoggedQuery {
  kind: string;
  sql: string;
  params: unknown[];
}

function classifySql(sql: string): string {
  const s = sql.trim();
  if (s === "BEGIN" || s === "COMMIT" || s === "ROLLBACK") return s;
  if (s.includes("FROM kg.problems") && !s.includes("problem_unit_edges")) return "select-problem";
  if (s.includes("FROM kg.nodes")) return "select-units";
  if (s.includes("COUNT(DISTINCT p.id)")) return "select-chapter-count";
  if (s.includes("FROM kg.edges") && s.includes("HAS_CHILD")) return "select-sibling-high-chapters";
  if (s.includes("MAX(display_order)")) return "select-next-order";
  if (s.startsWith("SELECT") && s.includes("kg.problem_unit_edges")) return "select-active-edges";
  if (s.includes("SET is_active = false")) return "retire-edges";
  if (s.includes("SET judged_by =")) return "merge-edge";
  if (s.startsWith("INSERT INTO kg.problem_unit_edges")) return "insert-edge";
  if (s.includes("SET superseded_by =")) return "link-superseded-by";
  return "other";
}

function makeEdgeClient(
  activeEdges: Record<string, unknown>[],
  opts?: {
    nextOrders?: number[];
    insertedIds?: number[];
    hasSiblingUnderFromSubject?: boolean;
  }
) {
  const log: LoggedQuery[] = [];
  let orderIdx = 0;
  let insertIdx = 0;
  const nextOrders = opts?.nextOrders ?? [4, 5];
  const insertedIds = opts?.insertedIds ?? [901, 902];

  const client: Queryable = {
    async query(sql, params = []) {
      const kind = classifySql(sql);
      log.push({ kind, sql, params });
      if (kind === "select-active-edges") return { rows: activeEdges };
      if (kind === "select-next-order") {
        const val = nextOrders[Math.min(orderIdx++, nextOrders.length - 1)];
        return { rows: [{ next_order: val }] };
      }
      if (kind === "insert-edge") {
        const id = insertedIds[Math.min(insertIdx++, insertedIds.length - 1)];
        return { rows: [{ id }] };
      }
      if (kind === "select-sibling-high-chapters") {
        return { rows: opts?.hasSiblingUnderFromSubject ? [{ found: 1 }] : [] };
      }
      return { rows: [] };
    },
  };
  return { client, log };
}

test("parseTransferUnitId accepts L3-MID*, L4-H*, and valid <L1-basic>:extra only", () => {
  assert.deepEqual(parseTransferUnitId("L3-MID1-01"), {
    unitId: "L3-MID1-01",
    kind: "basic-chapter",
    dbUnitId: "L3-MID1-01",
    extraL1: null,
  });
  assert.deepEqual(parseTransferUnitId("L4-HCM1-01"), {
    unitId: "L4-HCM1-01",
    kind: "high-chapter",
    dbUnitId: "L4-HCM1-01",
    extraL1: null,
  });
  assert.deepEqual(parseTransferUnitId("L1-EQ:extra"), {
    unitId: "L1-EQ:extra",
    kind: "extra",
    dbUnitId: "L1-EQ",
    extraL1: "L1-EQ",
  });

  assert.equal(parseTransferUnitId("L1-EQ"), null);
  assert.equal(parseTransferUnitId("L1-STUDY:extra"), null);
  assert.equal(parseTransferUnitId("L1-UNKNOWN:extra"), null);
  assert.equal(parseTransferUnitId("L3-HIGH-CM1"), null);
  assert.equal(parseTransferUnitId("L4-ESSAY-01"), null);
  assert.equal(parseTransferUnitId("L3-MID"), null);
  assert.equal(parseTransferUnitId("L4-H"), null);
  assert.equal(parseTransferUnitId("L3-MID1-01:extra"), null);
  assert.equal(parseTransferUnitId(""), null);
});

test("L3-MID -> L3-MID moved: retires fromEdge BEFORE inserting chapter_problem and links superseded_by", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 11, unit_id: "L3-MID1-01", relation_kind: "chapter_problem", display_order: 2 }],
    { nextOrders: [7], insertedIds: [701] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 42,
    fromUnitId: "L3-MID1-01",
    toUnitId: "L3-MID2-03",
    reason: "  이차부등식 단원으로 이동  ",
    actor: "alice@qoolla.com",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 701,
    retiredEdgeIds: [11],
  });

  const kinds = log.map((q) => q.kind);
  assert.deepEqual(kinds, [
    "select-active-edges",
    "retire-edges",
    "select-next-order",
    "insert-edge",
    "link-superseded-by",
  ]);
  assert.ok(kinds.indexOf("retire-edges") < kinds.indexOf("insert-edge"));

  assert.deepEqual(log[1].params, [[11]]);
  assert.deepEqual(log[3].params, [
    42,
    "L3-MID2-03",
    "chapter_problem",
    7,
    "human:alice@qoolla.com",
    "이차부등식 단원으로 이동",
  ]);
  assert.deepEqual(log[4].params, [[11], 701]);
});

test("L4-H -> L4-H moved across subjects: syncs subject_problem edge when no other L4-H under fromSubject", async () => {
  const { client, log } = makeEdgeClient(
    [
      { id: 21, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem", display_order: 1 },
      { id: 22, unit_id: "L3-HIGH-CM1", relation_kind: "subject_problem", display_order: 3 },
    ],
    { nextOrders: [10, 6], insertedIds: [801, 802] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 55,
    fromUnitId: "L4-HCM1-01",
    toUnitId: "L4-HALG-02",
    fromSubjectId: "L3-HIGH-CM1",
    toSubjectId: "L3-HIGH-ALG",
    reason: "대수 단원 적합",
    actor: "bob",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 801,
    retiredEdgeIds: [21, 22],
    newSubjectEdgeId: 802,
    retiredSubjectEdgeIds: [22],
  });

  assert.deepEqual(
    log.map((q) => q.kind),
    [
      "select-active-edges",
      "retire-edges",
      "select-next-order",
      "insert-edge",
      "link-superseded-by",
      "retire-edges",
      "select-next-order",
      "insert-edge",
      "link-superseded-by",
    ]
  );

  // Chapter edge move
  assert.deepEqual(log[1].params, [[21]]);
  assert.deepEqual(log[3].params, [55, "L4-HALG-02", "chapter_problem", 10, "human:bob", "대수 단원 적합"]);
  assert.deepEqual(log[4].params, [[21], 801]);

  // Subject edge sync
  assert.deepEqual(log[5].params, [[22]]);
  assert.deepEqual(log[7].params, [55, "L3-HIGH-ALG", 6, "human:bob", "대수 단원 적합"]);
  assert.deepEqual(log[8].params, [[22], 802]);
});

test("L4-H -> L4-H across subjects: merges into existing toSubject subject_problem edge", async () => {
  const { client, log } = makeEdgeClient(
    [
      { id: 25, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem", display_order: 1 },
      { id: 26, unit_id: "L3-HIGH-CM1", relation_kind: "subject_problem", display_order: 2 },
      { id: 27, unit_id: "L3-HIGH-ALG", relation_kind: "subject_problem", display_order: 4 },
    ],
    { nextOrders: [3], insertedIds: [811] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 56,
    fromUnitId: "L4-HCM1-01",
    toUnitId: "L4-HALG-02",
    fromSubjectId: "L3-HIGH-CM1",
    toSubjectId: "L3-HIGH-ALG",
    reason: null,
    actor: "bob",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 811,
    retiredEdgeIds: [25, 26],
    newSubjectEdgeId: 27,
    retiredSubjectEdgeIds: [26],
  });

  const subjectMerge = log.find((q) => q.kind === "merge-edge");
  assert.ok(subjectMerge);
  assert.deepEqual(subjectMerge.params, [27, "human:bob", null]);
  assert.deepEqual(log[log.length - 1].params, [[26], 27]);
});

test("L4-H -> L4-H across subjects: keeps fromSubject subject_problem edge when another L4-H under fromSubject remains", async () => {
  const { client, log } = makeEdgeClient(
    [
      { id: 31, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem", display_order: 1 },
      { id: 32, unit_id: "L4-HCM1-02", relation_kind: "chapter_problem", display_order: 2 },
      { id: 33, unit_id: "L3-HIGH-CM1", relation_kind: "subject_problem", display_order: 3 },
    ],
    { nextOrders: [2], insertedIds: [821], hasSiblingUnderFromSubject: true }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 57,
    fromUnitId: "L4-HCM1-01",
    toUnitId: "L4-HALG-02",
    fromSubjectId: "L3-HIGH-CM1",
    toSubjectId: "L3-HIGH-ALG",
    actor: "carol",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 821,
    retiredEdgeIds: [31],
  });
  assert.equal(log.filter((q) => q.kind === "retire-edges").length, 1);
  assert.ok(log.some((q) => q.kind === "select-sibling-high-chapters"));
});

test("L1:extra -> L3-MID moved: retires L1 edge and inserts chapter_problem on L3-MID", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 41, unit_id: "L1-EQ", relation_kind: "domain_review", display_order: 2 }],
    { nextOrders: [9], insertedIds: [831] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 60,
    fromUnitId: "L1-EQ:extra",
    toUnitId: "L3-MID1-04",
    actor: "dave",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 831,
    retiredEdgeIds: [41],
  });
  assert.deepEqual(log[1].params, [[41]]);
  assert.deepEqual(log[3].params, [60, "L3-MID1-04", "chapter_problem", 9, "human:dave", null]);
  assert.deepEqual(log[4].params, [[41], 831]);
});

test("L1:extra -> L1:extra moved: preserves L1-style relation_kind from retired edge", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 45, unit_id: "L1-EQ", relation_kind: "high_bridge", display_order: 1 }],
    { nextOrders: [3], insertedIds: [835] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 61,
    fromUnitId: "L1-EQ:extra",
    toUnitId: "L1-NUM:extra",
    actor: "dave",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 835,
    retiredEdgeIds: [45],
  });
  assert.deepEqual(log[3].params, [61, "L1-NUM", "high_bridge", 3, "human:dave", null]);
});

test("L3-MID -> L4-H cross-track: retires BOTH L3-MID and co-existing L1-* edges to prevent :extra leak", async () => {
  const { client, log } = makeEdgeClient(
    [
      { id: 51, unit_id: "L3-MID1-01", relation_kind: "chapter_problem", display_order: 1 },
      { id: 52, unit_id: "L1-NUM", relation_kind: "essential_type", display_order: 4 },
      { id: 53, unit_id: "L1-EXPR", relation_kind: "domain_review", display_order: 2 },
    ],
    { nextOrders: [8], insertedIds: [841] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 70,
    fromUnitId: "L3-MID1-01",
    toUnitId: "L4-HCM1-01",
    reason: "고등 다항식 범위",
    actor: "eve",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 841,
    retiredEdgeIds: [51, 52, 53],
  });

  const kinds = log.map((q) => q.kind);
  assert.ok(kinds.indexOf("retire-edges") < kinds.indexOf("insert-edge"));
  assert.deepEqual(log[1].params, [[51, 52, 53]]);
  assert.deepEqual(log[3].params, [70, "L4-HCM1-01", "chapter_problem", 8, "human:eve", "고등 다항식 범위"]);
  assert.deepEqual(log[4].params, [[51, 52, 53], 841]);
});

test("L3-MID -> L1:extra merge: retires L3-MID and other L1-* edges, merges into existing target L1 edge", async () => {
  const { client, log } = makeEdgeClient([
    { id: 61, unit_id: "L3-MID1-01", relation_kind: "chapter_problem", display_order: 1 },
    { id: 62, unit_id: "L1-NUM", relation_kind: "essential_type", display_order: 2 },
    { id: 63, unit_id: "L1-EQ", relation_kind: "domain_review", display_order: 3 },
  ]);

  const res = await transferProblemUnitEdge(client, {
    problemId: 75,
    fromUnitId: "L3-MID1-01",
    toUnitId: "L1-NUM:extra",
    reason: "심화 종합으로 이동",
    actor: "frank",
  });

  assert.deepEqual(res, {
    edgeAction: "merged",
    newEdgeId: 62,
    retiredEdgeIds: [61, 63],
  });

  const kinds = log.map((q) => q.kind);
  assert.deepEqual(kinds, ["select-active-edges", "retire-edges", "merge-edge", "link-superseded-by"]);
  assert.ok(kinds.indexOf("retire-edges") < kinds.indexOf("merge-edge"));
  assert.deepEqual(log[1].params, [[61, 63]]);
  assert.deepEqual(log[2].params, [62, "human:frank", "심화 종합으로 이동"]);
  assert.deepEqual(log[3].params, [[61, 63], 62]);
});

test("L3-MID -> L1:extra move: retires L3-MID and other L1-* edges, inserts essential_type when no L1 edge exists", async () => {
  const { client, log } = makeEdgeClient(
    [{ id: 71, unit_id: "L3-MID1-01", relation_kind: "chapter_problem", display_order: 1 }],
    { nextOrders: [12], insertedIds: [851] }
  );

  const res = await transferProblemUnitEdge(client, {
    problemId: 76,
    fromUnitId: "L3-MID1-01",
    toUnitId: "L1-GEO:extra",
    actor: "grace",
  });

  assert.deepEqual(res, {
    edgeAction: "moved",
    newEdgeId: 851,
    retiredEdgeIds: [71],
  });
  assert.deepEqual(log[3].params, [76, "L1-GEO", "essential_type", 12, "human:grace", null]);
});

test("same-unit transfer throws 400 ProblemUnitTransferError without touching DB", async () => {
  const { client, log } = makeEdgeClient([]);
  await assert.rejects(
    () =>
      transferProblemUnitEdge(client, {
        problemId: 10,
        fromUnitId: "L3-MID1-01",
        toUnitId: "L3-MID1-01",
        actor: "alice",
      }),
    (e: unknown) => {
      assert.ok(e instanceof ProblemUnitTransferError);
      assert.equal(e.status, 400);
      assert.equal(e.message, "같은 단원으로는 전이할 수 없습니다.");
      return true;
    }
  );
  assert.equal(log.length, 0);
});

test("invalid unitId throws 400 ProblemUnitTransferError without touching DB", async () => {
  const { client, log } = makeEdgeClient([]);
  for (const [fromUnitId, toUnitId] of [
    ["L1-NUM", "L3-MID1-01"],
    ["L3-MID1-01", "L1-INVALID:extra"],
    ["L3-HIGH-CM1", "L4-HCM1-01"],
    ["L4-HCM1-01", "L4-ESSAY-01"],
  ]) {
    await assert.rejects(
      () =>
        transferProblemUnitEdge(client, {
          problemId: 10,
          fromUnitId,
          toUnitId,
          actor: "alice",
        }),
      (e: unknown) => e instanceof ProblemUnitTransferError && e.status === 400
    );
  }
  assert.equal(log.length, 0);
});

test("missing active edge throws 404 ProblemUnitTransferError with no writes", async () => {
  const { client, log } = makeEdgeClient([
    { id: 81, unit_id: "L3-MID2-01", relation_kind: "chapter_problem", display_order: 1 },
  ]);

  await assert.rejects(
    () =>
      transferProblemUnitEdge(client, {
        problemId: 10,
        fromUnitId: "L3-MID1-01",
        toUnitId: "L3-MID2-02",
        actor: "alice",
      }),
    (e: unknown) => {
      assert.ok(e instanceof ProblemUnitTransferError);
      assert.equal(e.status, 404);
      assert.equal(e.message, "현재 단원에 연결된 문제를 찾을 수 없습니다.");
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
  units?: Record<string, unknown>[];
  activeEdges?: Record<string, unknown>[];
  chapterCounts?: number[];
  nextOrders?: number[];
  insertedIds?: number[];
}) {
  const events: string[] = [];
  const countQueries: { sql: string; params: unknown[] }[] = [];
  let released = false;
  let countIdx = 0;
  let orderIdx = 0;
  let insertIdx = 0;
  const counts = opts.chapterCounts ?? [3, 8];
  const nextOrders = opts.nextOrders ?? [2, 3];
  const insertedIds = opts.insertedIds ?? [500, 501];

  const db: TransactionalPool = {
    async connect() {
      return {
        async query(sql, params = []) {
          const kind = classifySql(sql);
          events.push(kind);
          if (kind === "select-problem") return { rows: opts.problem ? [opts.problem] : [] };
          if (kind === "select-units") return { rows: opts.units ?? [] };
          if (kind === "select-active-edges") return { rows: opts.activeEdges ?? [] };
          if (kind === "select-next-order") {
            const next_order = nextOrders[Math.min(orderIdx++, nextOrders.length - 1)];
            return { rows: [{ next_order }] };
          }
          if (kind === "insert-edge") {
            const id = insertedIds[Math.min(insertIdx++, insertedIds.length - 1)];
            return { rows: [{ id }] };
          }
          if (kind === "select-chapter-count") {
            countQueries.push({ sql, params });
            const problem_count = counts[Math.min(countIdx++, counts.length - 1)];
            return { rows: [{ problem_count }] };
          }
          return { rows: [] };
        },
        release() {
          released = true;
          events.push("release");
        },
      };
    },
  };

  return { db, events, countQueries, isReleased: () => released };
}

test("transferProblemUnit: commits full transaction, computes counts via buildChapterProblemsWhereSql, logs AFTER commit", async () => {
  const { db, events, countQueries, isReleased } = makeFakePool({
    problem: { id: 99, external_id: "P-MID-01-03", source_book: "개념원리_중1" },
    units: [
      { id: "L3-MID1-01", name: "소인수분해", subject_id: "L1-NUM" },
      { id: "L1-EQ", name: "방정식과 부등식", subject_id: "L1-EQ" },
    ],
    activeEdges: [
      { id: 11, unit_id: "L3-MID1-01", relation_kind: "chapter_problem", display_order: 1 },
    ],
    chapterCounts: [12, 5],
    nextOrders: [6],
    insertedIds: [512],
  });

  const logged: UnitTransferWorkLogPayload[] = [];
  const res = await transferProblemUnit(
    {
      problemId: 99,
      fromUnitId: "L3-MID1-01",
      toUnitId: "L1-EQ:extra",
      reason: "영역 심화로 분류",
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
    externalId: "P-MID-01-03",
    fromUnitId: "L3-MID1-01",
    fromUnitName: "소인수분해",
    fromSubjectName: "수와 연산",
    toUnitId: "L1-EQ:extra",
    toUnitName: "심화·영역 종합",
    toSubjectName: "방정식과 부등식",
    edgeAction: "moved",
    newEdgeId: 512,
    retiredEdgeIds: [11],
    fromUnitProblemCount: 12,
    toUnitProblemCount: 5,
  });

  // Verify :extra count query includes NOT EXISTS (L3-MID%) guard from buildChapterProblemsWhereSql
  assert.equal(countQueries.length, 2);
  assert.deepEqual(countQueries[0].params, ["L3-MID1-01"]);
  assert.deepEqual(countQueries[1].params, ["L1-EQ"]);
  assert.match(countQueries[1].sql, /NOT EXISTS/);
  assert.match(countQueries[1].sql, /L3-MID%/);

  assert.ok(events.indexOf("retire-edges") < events.indexOf("insert-edge"));
  assert.ok(events.indexOf("COMMIT") < events.indexOf("writeLog"));
  assert.equal(logged.length, 1);
  assert.equal(logged[0].category, "problem");
  assert.equal(logged[0].action, "migrate");
  assert.equal(logged[0].itemCount, 1);
  assert.equal(logged[0].bookStem, "개념원리_중1");
  assert.equal(logged[0].actor, "editor@qoolla.com");
  assert.match(logged[0].summary, /단원 문제 전이 \(P-MID-01-03\): 수와 연산 소인수분해 → 방정식과 부등식 심화·영역 종합/);
});

test("transferProblemUnit: rolls back and returns 404 when problem or source/target unit node is missing", async () => {
  let logCalled = false;

  const missingProb = makeFakePool({ problem: null });
  await assert.rejects(
    () =>
      transferProblemUnit(
        { problemId: 999, fromUnitId: "L3-MID1-01", toUnitId: "L3-MID1-02", actor: "editor" },
        {
          db: missingProb.db,
          writeLog: async () => {
            logCalled = true;
          },
        }
      ),
    (e: unknown) => e instanceof ProblemUnitTransferError && e.status === 404
  );
  assert.ok(missingProb.events.includes("ROLLBACK"));
  assert.equal(missingProb.isReleased(), true);
  assert.equal(logCalled, false);

  const missingTarget = makeFakePool({
    problem: { id: 99, external_id: "P-1", source_book: "book" },
    units: [{ id: "L3-MID1-01", name: "소인수분해", subject_id: "L1-NUM" }],
  });
  await assert.rejects(
    () =>
      transferProblemUnit(
        { problemId: 99, fromUnitId: "L3-MID1-01", toUnitId: "L3-MID9-99", actor: "editor" },
        {
          db: missingTarget.db,
          writeLog: async () => {
            logCalled = true;
          },
        }
      ),
    (e: unknown) => e instanceof ProblemUnitTransferError && e.status === 404
  );
  assert.ok(missingTarget.events.includes("ROLLBACK"));
  assert.equal(missingTarget.isReleased(), true);
  assert.equal(logCalled, false);

  const missingSource = makeFakePool({
    problem: { id: 99, external_id: "P-1", source_book: "book" },
    units: [{ id: "L3-MID1-02", name: "정수와 유리수", subject_id: "L1-NUM" }],
  });
  await assert.rejects(
    () =>
      transferProblemUnit(
        { problemId: 99, fromUnitId: "L3-MID9-99", toUnitId: "L3-MID1-02", actor: "editor" },
        {
          db: missingSource.db,
          writeLog: async () => {
            logCalled = true;
          },
        }
      ),
    (e: unknown) => e instanceof ProblemUnitTransferError && e.status === 404
  );
  assert.ok(missingSource.events.includes("ROLLBACK"));
  assert.equal(missingSource.isReleased(), true);
  assert.equal(logCalled, false);
});

test("transferProblemUnit: workLog failure after COMMIT never breaks the committed transfer", async () => {
  const { db, events } = makeFakePool({
    problem: { id: 12, external_id: "EX-12", source_book: "book" },
    units: [
      { id: "L4-HCM1-01", name: "다항식", subject_id: "L3-HIGH-CM1" },
      { id: "L4-HALG-02", name: "삼각함수", subject_id: "L3-HIGH-ALG" },
    ],
    activeEdges: [
      { id: 1, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem", display_order: 1 },
    ],
    chapterCounts: [4, 7],
  });

  const res = await transferProblemUnit(
    { problemId: 12, fromUnitId: "L4-HCM1-01", toUnitId: "L4-HALG-02", actor: "editor" },
    {
      db,
      writeLog: async () => {
        throw new Error("work_log unavailable");
      },
    }
  );

  assert.equal(res.ok, true);
  assert.equal(res.fromSubjectName, "공통수학1");
  assert.equal(res.toSubjectName, "대수");
  assert.equal(res.fromUnitProblemCount, 4);
  assert.equal(res.toUnitProblemCount, 7);
  assert.ok(events.includes("COMMIT"));
  assert.ok(!events.includes("ROLLBACK"));
});
