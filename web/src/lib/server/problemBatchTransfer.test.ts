import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BatchProblemTransferError,
  transferProblemsBatch,
} from "./problemBatchTransfer.ts";
import type { TransactionalPool, TransferWorkLogPayload } from "./problemConceptTransfer.ts";

interface MockState {
  activeProblems?: number[];
  concepts?: Record<number, { title: string; source_id: number }>;
  conceptEdges?: Record<number, Array<{ id: number; concept_id: number; is_primary: boolean; relation_kind?: string }>>;
  unitEdges?: Record<number, Array<{ id: number; unit_id: string; relation_kind: string }>>;
  unitNodes?: Record<string, { name: string; subject_id: string | null }>;
}

function makeDb(s: MockState = {}) {
  const log: { sql: string; params: unknown[] }[] = [];
  let nextEdgeId = 500;
  const activeProblems = s.activeProblems ?? [10, 11, 20, 21];
  const concepts = s.concepts ?? {
    5: { title: "원본 개념", source_id: 50 },
    8: { title: "대상 개념", source_id: 80 },
  };
  const conceptEdges = s.conceptEdges ?? {
    10: [{ id: 100, concept_id: 5, is_primary: true, relation_kind: "primary_concept" }],
    11: [
      { id: 101, concept_id: 5, is_primary: true, relation_kind: "primary_concept" },
      { id: 102, concept_id: 8, is_primary: false, relation_kind: "secondary_concept" },
    ],
    20: [],
    21: [{ id: 103, concept_id: 8, is_primary: true, relation_kind: "primary_concept" }],
  };
  const unitEdges = s.unitEdges ?? {
    10: [{ id: 200, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem" }],
    20: [{ id: 201, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem" }],
    21: [
      { id: 202, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem" },
      { id: 203, unit_id: "L4-HCM1-02", relation_kind: "chapter_problem" },
    ],
  };
  const unitNodes = s.unitNodes ?? {
    "L4-HCM1-01": { name: "다항식의 연산", subject_id: "L3-HIGH-CM1" },
    "L4-HCM1-02": { name: "나머지정리", subject_id: "L3-HIGH-CM1" },
  };

  const db: TransactionalPool = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          const q = sql.trim();
          log.push({ sql: q, params });

          if (q === "BEGIN" || q === "COMMIT" || q === "ROLLBACK") return { rows: [] };

          if (q.includes("FROM kg.problems") && q.includes("ANY($1::bigint[])")) {
            const ids = (params[0] as number[]).filter((id) => activeProblems.includes(id));
            return { rows: ids.map((id) => ({ id, external_id: `E${id}`, source_book: "bk" })) };
          }

          if (q.includes("FROM kg.math_concepts") && q.includes("ANY($1::bigint[])")) {
            const ids = params[0] as number[];
            return {
              rows: ids
                .filter((id) => concepts[id])
                .map((id) => ({ id, source_id: concepts[id].source_id, title: concepts[id].title })),
            };
          }

          if (q.includes("FROM kg.math_concepts") && q.includes("WHERE id = $1")) {
            const id = Number(params[0]);
            const c = concepts[id];
            return { rows: c ? [{ id, source_id: c.source_id, title: c.title }] : [] };
          }

          if (q.includes("FROM kg.nodes n")) {
            const ids = params[0] as string[];
            return {
              rows: ids
                .filter((id) => unitNodes[id])
                .map((id) => ({ id, name: unitNodes[id].name, subject_id: unitNodes[id].subject_id })),
            };
          }

          if (q.startsWith("SELECT id, concept_id, is_primary") && q.includes("kg.problem_concept_edges")) {
            const pid = Number(params[0]);
            return { rows: conceptEdges[pid] ?? [] };
          }

          if (q.startsWith("SELECT concept_id::int AS concept_id, is_primary") && q.includes("kg.problem_concept_edges")) {
            const pid = Number(params[0]);
            return { rows: conceptEdges[pid] ?? [] };
          }

          if (q.startsWith("SELECT id::int AS id") && q.includes("kg.problem_concept_edges")) {
            const pid = Number(params[0]);
            const cid = Number(params[1]);
            const hit = (conceptEdges[pid] ?? []).filter((e) => e.concept_id === cid);
            return { rows: hit.map((e) => ({ id: e.id })) };
          }

          if (q.startsWith("SELECT id, unit_id, relation_kind") && q.includes("kg.problem_unit_edges")) {
            const pid = Number(params[0]);
            return { rows: unitEdges[pid] ?? [] };
          }

          if (q.includes("MAX(display_order)")) {
            return { rows: [{ max_order: 3, next_order: 4 }] };
          }

          if (q.startsWith("INSERT INTO kg.problem_concept_edges") || q.startsWith("INSERT INTO kg.problem_unit_edges")) {
            return { rows: [{ id: ++nextEdgeId }] };
          }

          if (q.includes("GROUP BY pce.concept_id")) {
            return {
              rows: [
                { concept_id: 5, example_count: 1 },
                { concept_id: 8, example_count: 7 },
              ],
            };
          }

          if (q.includes("AS example_count")) {
            return { rows: [{ example_count: 2 }] };
          }

          if (q.includes("AS problem_count")) {
            return { rows: [{ problem_count: 12 }] };
          }

          return { rows: [] };
        },
      };
    },
  };

  return { db, log };
}

test("예제 + 후보 혼합 일괄 개념 전이: 예제는 soft-supersede, 후보는 candidate-transfer 등록/갱신, 중복 ID는 예제 우선", async () => {
  const { db, log } = makeDb();
  const logs: TransferWorkLogPayload[] = [];
  const res = await transferProblemsBatch(
    {
      exampleProblemIds: [10, 11],
      candidateProblemIds: [10, 20, 21], // 10은 예제와 중복이므로 예제 전이 우선
      fromConceptId: 5,
      fromUnitId: "L4-HCM1-01",
      target: { kind: "concept", conceptId: 8 },
      reason: "같은 유형 묶음",
      actor: "op@qoolla.com",
    },
    { db, writeLog: async (e) => { logs.push(e); } }
  );

  assert.equal(res.totalCount, 4);
  assert.equal(res.movedCount, 2); // 예제 10 moved + 후보 20 moved
  assert.equal(res.mergedCount, 2); // 예제 11 merged + 후보 21 merged
  assert.deepEqual(res.transferredExampleIds, [10, 11]);
  assert.deepEqual(res.transferredCandidateIds, [20, 21]);
  assert.equal(res.target.kind, "concept");
  if (res.target.kind === "concept") {
    assert.equal(res.target.conceptId, 8);
    assert.equal(res.target.conceptTitle, "대상 개념");
    assert.equal(res.target.exampleCount, 7);
  }
  assert.equal(res.fromConceptExampleCount, 1);

  // 후보 20은 candidate-transfer 소스로 INSERT, 후보 21은 candidate-transfer 소스로 UPDATE
  const candInsert = log.find(
    (l) => l.sql.startsWith("INSERT INTO kg.problem_concept_edges") && l.sql.includes("candidate-transfer")
  );
  assert.ok(candInsert);
  assert.equal(candInsert.params[0], 20);

  const candUpdate = log.find(
    (l) => l.sql.startsWith("UPDATE kg.problem_concept_edges") && l.sql.includes("candidate-transfer")
  );
  assert.ok(candUpdate);
  assert.equal(candUpdate.params[0], 21);

  assert.equal(log.at(-1)?.sql, "COMMIT");
  assert.equal(logs.length, 1);
  assert.equal(logs[0].itemCount, 4);
  assert.match(logs[0].summary, /일괄 개념 전이 \(예제 2 · 후보 2\)/);
});

test("예제 + 후보 혼합 일괄 단원 전이: 예제는 개념 엣지 해제 + 단원 이동, 후보는 단원 엣지 이동/병합", async () => {
  const { db, log } = makeDb();
  const res = await transferProblemsBatch(
    {
      exampleProblemIds: [10],
      candidateProblemIds: [20, 21],
      fromConceptId: 5,
      fromUnitId: "L4-HCM1-01",
      target: { kind: "unit", unitId: "L4-HCM1-02" },
      actor: "op@qoolla.com",
    },
    { db }
  );

  assert.equal(res.totalCount, 3);
  assert.equal(res.movedCount, 2); // 예제 10 moved + 후보 20 moved
  assert.equal(res.mergedCount, 1); // 후보 21은 이미 L4-HCM1-02 존재 -> merged
  assert.equal(res.target.kind, "unit");
  if (res.target.kind === "unit") {
    assert.equal(res.target.unitId, "L4-HCM1-02");
    assert.equal(res.target.unitName, "나머지정리");
    assert.equal(res.target.problemCount, 12);
  }
  assert.equal(res.fromConceptExampleCount, 2);
  assert.equal(log.at(-1)?.sql, "COMMIT");
});

test("예제만 선택한 경우 현재 단원(fromUnitId)으로도 단원 할당 가능, 후보만 선택한 경우 현재 개념으로도 등록 가능", async () => {
  const a = makeDb();
  const resA = await transferProblemsBatch(
    {
      exampleProblemIds: [10],
      candidateProblemIds: [],
      fromConceptId: 5,
      fromUnitId: "L4-HCM1-01",
      target: { kind: "unit", unitId: "L4-HCM1-01" },
      actor: "a",
    },
    { db: a.db }
  );
  assert.equal(resA.totalCount, 1);
  assert.equal(resA.mergedCount, 1);

  const b = makeDb();
  const resB = await transferProblemsBatch(
    {
      exampleProblemIds: [],
      candidateProblemIds: [20],
      fromConceptId: 5,
      fromUnitId: "L4-HCM1-01",
      target: { kind: "concept", conceptId: 5 },
      actor: "a",
    },
    { db: b.db }
  );
  assert.equal(resB.totalCount, 1);
  assert.equal(resB.movedCount, 1);
});

test("검증 실패: 빈 목록(400), 예제 포함 시 같은 개념(400), 후보 포함 시 같은 단원(400), 없는 문제(404 + ROLLBACK)", async () => {
  const { db } = makeDb();
  await assert.rejects(
    transferProblemsBatch({ target: { kind: "concept", conceptId: 8 }, actor: "a" }, { db }),
    (e: unknown) => e instanceof BatchProblemTransferError && e.status === 400
  );

  await assert.rejects(
    transferProblemsBatch(
      { exampleProblemIds: [10], fromConceptId: 5, target: { kind: "concept", conceptId: 5 }, actor: "a" },
      { db }
    ),
    (e: unknown) => e instanceof BatchProblemTransferError && e.status === 400
  );

  await assert.rejects(
    transferProblemsBatch(
      { candidateProblemIds: [20], fromUnitId: "L4-HCM1-01", target: { kind: "unit", unitId: "L4-HCM1-01" }, actor: "a" },
      { db }
    ),
    (e: unknown) => e instanceof BatchProblemTransferError && e.status === 400
  );

  const missing = makeDb({ activeProblems: [10] });
  await assert.rejects(
    transferProblemsBatch(
      { exampleProblemIds: [10, 99], fromConceptId: 5, target: { kind: "concept", conceptId: 8 }, actor: "a" },
      { db: missing.db }
    ),
    (e: unknown) => e instanceof BatchProblemTransferError && e.status === 404 && e.message.includes("99")
  );
  assert.ok(missing.log.some((l) => l.sql === "ROLLBACK"));
  assert.ok(!missing.log.some((l) => l.sql === "COMMIT"));
});
