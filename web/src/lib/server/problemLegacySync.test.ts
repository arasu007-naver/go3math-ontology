import test from "node:test";
import assert from "node:assert/strict";
import type pg from "pg";
import { syncProblemsFromLegacy, type LegacyQuestionUnitRow } from "./problemLegacySync.ts";

function fakePool(rows: Array<Record<string, unknown>>) {
  const updates: Array<{ sql: string; params: unknown[] }> = [];
  const pool = {
    async query(sql: string, params: unknown[] = []) {
      if (sql.trim().startsWith("SELECT")) return { rows };
      if (sql.trim().startsWith("UPDATE")) {
        updates.push({ sql, params });
        return { rows: [], rowCount: 1 };
      }
      return { rows: [] };
    },
  } as unknown as pg.Pool;
  return { pool, updates };
}

const kgRow = {
  id: 10,
  legacy_question_unit_id: "8533",
  problem_html: "<div>OLD PROBLEM</div>",
  solution_html: "<div>[출제의도] OLD<br /></div><div>OLD SOL</div>",
  answer_html: "36",
};

const mariaRow: LegacyQuestionUnitRow = {
  id: 8533,
  rawStatement: "<div>OLD PROBLEM</div>",
  rawNoteStatement: "<div>[출제의도] OLD<br /></div><div>OLD SOL</div>",
  answer: "36",
  answerHtml: "36",
  imgPath: null,
  updatedAt: "2026-12-25 16:00:00",
};

test("syncProblemsFromLegacy: MariaDB 원본이 수정되면 kg.problems 에 전파한다", async () => {
  const { pool, updates } = fakePool([kgRow]);
  const r = await syncProblemsFromLegacy(pool, [10], async () => [
    { ...mariaRow, rawStatement: "<div>FIXED IN COO</div>", answerHtml: "42" },
  ]);
  assert.deepEqual(r, { updatedIds: [10], checkedCount: 1 });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].params[1], "<div>FIXED IN COO</div>");
  assert.equal(updates[0].params[3], "42");
});

test("syncProblemsFromLegacy: 변경이 없으면 UPDATE 하지 않는다", async () => {
  const { pool, updates } = fakePool([kgRow]);
  const r = await syncProblemsFromLegacy(pool, [10], async () => [mariaRow]);
  assert.deepEqual(r, { updatedIds: [], checkedCount: 1 });
  assert.equal(updates.length, 0);
});

test("syncProblemsFromLegacy: MariaDB 연결 실패 시 예외를 던지지 않고 error 를 돌려준다", async () => {
  const { pool } = fakePool([kgRow]);
  const r = await syncProblemsFromLegacy(pool, [10], async () => {
    throw new Error("mariadb down");
  });
  assert.equal(r.updatedIds.length, 0);
  assert.match(r.error ?? "", /mariadb down/);
});
