import { test } from "node:test";
import assert from "node:assert/strict";
import { ensureC2wColumns, isC2wColumnError, resetEnsureC2wColumns } from "./ensureColumns.ts";

const fake = (failTimes = 0) => {
  const calls: string[] = [];
  let left = failTimes;
  return { calls, pool: { query: async (sql: string) => { calls.push(sql); if (left > 0) { left--; throw new Error("boom"); } return {}; } } };
};

test("프로세스당 한 번만 DDL 두 문장을 실행한다", async () => {
  resetEnsureC2wColumns();
  const { calls, pool } = fake();
  await ensureC2wColumns(pool);
  await ensureC2wColumns(pool);
  assert.equal(calls.length, 2);
  assert.match(calls[0], /add column if not exists manuscript text/);
  assert.match(calls[1], /create index if not exists c2w_script_manuscript/);
});

test("실패하면 다음 호출 때 다시 실행한다", async () => {
  resetEnsureC2wColumns();
  const { calls, pool } = fake(1);
  await assert.rejects(ensureC2wColumns(pool));
  await ensureC2wColumns(pool);
  assert.equal(calls.length, 3);
});

test("열 누락 오류를 알아본다", () => {
  assert.equal(isC2wColumnError(new Error('column "manuscript" does not exist')), true);
  assert.equal(isC2wColumnError(Object.assign(new Error('column "manuscript" of relation'), { code: "42703" })), true);
  assert.equal(isC2wColumnError(new Error('relation "c2w.script" does not exist')), false);
});
