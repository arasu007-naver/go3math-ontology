import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ProblemConceptToUnitTransferError,
  transferProblemConceptToUnit,
} from "./problemConceptToUnitTransfer.ts";
import type { TransactionalPool } from "./problemUnitTransfer.ts";

function makeDb(opts: { conceptEdge?: boolean; activeUnitEdges: Record<string, unknown>[] }) {
  const log: { kind: string; sql: string; params: unknown[] }[] = [];
  const db: TransactionalPool = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          const s = sql.trim();
          let kind = "other";
          if (s === "BEGIN" || s === "COMMIT" || s === "ROLLBACK") kind = s;
          else if (s.includes("FROM kg.problems")) kind = "select-problem";
          else if (s.includes("FROM kg.math_concepts")) kind = "select-concept";
          else if (s.includes("FROM kg.nodes")) kind = "select-unit";
          else if (s.includes("COUNT(DISTINCT p.id)")) kind = "count-unit";
          else if (s.includes("COUNT(DISTINCT pce.problem_id)")) kind = "count-concept";
          else if (s.startsWith("SELECT") && s.includes("kg.problem_concept_edges")) kind = "select-concept-edge";
          else if (s.startsWith("SELECT") && s.includes("MAX(display_order)")) kind = "next-order";
          else if (s.startsWith("SELECT") && s.includes("kg.problem_unit_edges")) kind = "select-unit-edges";
          else if (s.startsWith("UPDATE kg.problem_concept_edges")) kind = "retire-concept-edge";
          else if (s.includes("SET is_active = false")) kind = "retire-unit-edges";
          else if (s.includes("SET judged_by")) kind = "merge-edge";
          else if (s.startsWith("INSERT INTO kg.problem_unit_edges")) kind = "insert-edge";
          else if (s.includes("SET superseded_by")) kind = "link";
          log.push({ kind, sql, params });
          switch (kind) {
            case "select-problem":
              return { rows: [{ id: 1, external_id: "Q-1", source_book: null }] };
            case "select-concept":
              return { rows: [{ id: 45, source_id: "c", title: "이차방정식" }] };
            case "select-unit":
              return { rows: [{ id: "L4-HCM1-01", name: "다항식", subject_id: "L3-HIGH-CM1" }] };
            case "select-concept-edge":
              return { rows: opts.conceptEdge === false ? [] : [{ id: 654 }] };
            case "select-unit-edges":
              return { rows: opts.activeUnitEdges };
            case "next-order":
              return { rows: [{ next_order: 3 }] };
            case "insert-edge":
              return { rows: [{ id: 987 }] };
            case "count-concept":
              return { rows: [{ example_count: 3 }] };
            case "count-unit":
              return { rows: [{ problem_count: 58 }] };
            default:
              return { rows: [] };
          }
        },
      };
    },
  };
  return { db, log };
}

const input = { problemId: 1, fromConceptId: 45, toUnitId: "L4-HCM1-01", actor: "a@b.c" };

test("moves concept example to unit problem", async () => {
  const { db, log } = makeDb({
    activeUnitEdges: [
      { id: 321, unit_id: "L3-MID1-01", relation_kind: "chapter_problem" },
      { id: 322, unit_id: "L1-MATH", relation_kind: "essential_type" },
    ],
  });
  const logs: unknown[] = [];
  const r = await transferProblemConceptToUnit(input, { db, writeLog: async (e) => void logs.push(e) });
  assert.equal(r.edgeAction, "moved");
  assert.equal(r.newUnitEdgeId, 987);
  assert.equal(r.fromConceptExampleCount, 3);
  assert.equal(r.toUnitProblemCount, 58);
  assert.deepEqual(r.retiredUnitEdgeIds, [321, 322]);
  const kinds = log.map((l) => l.kind);
  assert.ok(kinds.includes("retire-concept-edge"));
  assert.ok(kinds.indexOf("retire-unit-edges") < kinds.indexOf("insert-edge"));
  const ins = log.find((l) => l.kind === "insert-edge")!;
  assert.ok(ins.sql.includes("concept-to-unit-transfer"));
  assert.equal(ins.params[2], "chapter_problem");
  assert.equal(logs.length, 1);
  assert.equal((logs[0] as { action: string }).action, "migrate");
});

test("merges when target unit edge already active", async () => {
  const { db, log } = makeDb({
    activeUnitEdges: [{ id: 500, unit_id: "L4-HCM1-01", relation_kind: "chapter_problem" }],
  });
  const r = await transferProblemConceptToUnit(input, { db });
  assert.equal(r.edgeAction, "merged");
  assert.equal(r.newUnitEdgeId, 500);
  assert.ok(!log.some((l) => l.kind === "insert-edge"));
});

test("404 and rollback when no concept edge", async () => {
  const { db, log } = makeDb({ conceptEdge: false, activeUnitEdges: [] });
  await assert.rejects(
    transferProblemConceptToUnit(input, { db }),
    (e: unknown) => e instanceof ProblemConceptToUnitTransferError && e.status === 404
  );
  assert.ok(log.some((l) => l.kind === "ROLLBACK"));
});

test("400 for unsupported unit id", async () => {
  const { db } = makeDb({ activeUnitEdges: [] });
  await assert.rejects(
    transferProblemConceptToUnit({ ...input, toUnitId: "foo" }, { db }),
    (e: unknown) => e instanceof ProblemConceptToUnitTransferError && e.status === 400
  );
});

test("writeLog failure does not fail the result", async () => {
  const { db } = makeDb({ activeUnitEdges: [] });
  const r = await transferProblemConceptToUnit(input, {
    db,
    writeLog: async () => {
      throw new Error("x");
    },
  });
  assert.equal(r.ok, true);
});
