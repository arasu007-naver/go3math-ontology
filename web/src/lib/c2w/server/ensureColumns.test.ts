import { test } from "node:test";
import assert from "node:assert/strict";
import { ensureC2wColumns, isC2wColumnError, resetEnsureC2wColumns } from "./ensureColumns.ts";
import { errorResult } from "./errorResult.ts";
import { GateError } from "../runner.ts";

const fake = (failTimes = 0) => {
  const calls: string[] = [];
  let left = failTimes;
  return { calls, pool: { query: async (sql: string) => { calls.push(sql); if (left > 0) { left--; throw new Error("boom"); } return {}; } } };
};

test("프로세스당 한 번만 DDL 네 문장을 실행한다", async () => {
  resetEnsureC2wColumns();
  const { calls, pool } = fake();
  await ensureC2wColumns(pool);
  await ensureC2wColumns(pool);
  assert.equal(calls.length, 4);
  assert.match(calls[0], /add column if not exists manuscript text/);
  assert.match(calls[1], /create index if not exists c2w_script_manuscript/);
  assert.match(calls[2], /concept_webtoons add column if not exists title text/);
  assert.match(calls[3], /create table if not exists c2w.webtoon_draft/);
});

test("예전 DDL 목록으로 기억된 결과가 있으면(dev 코드 다시 불러오기) 새 목록으로 다시 실행한다", async () => {
  const g = globalThis as unknown as { __c2wColumnsReady?: Promise<void> | null; __c2wColumnsDdl?: string };
  g.__c2wColumnsReady = Promise.resolve();
  g.__c2wColumnsDdl = "예전 목록";
  const { calls, pool } = fake();
  await ensureC2wColumns(pool);
  assert.equal(calls.length, 4);
});

test("실패하면 다음 호출 때 다시 실행한다", async () => {
  resetEnsureC2wColumns();
  const { calls, pool } = fake(1);
  await assert.rejects(ensureC2wColumns(pool));
  await ensureC2wColumns(pool);
  assert.equal(calls.length, 5); // 첫 문장 실패 1 + 다시 네 문장
});

test("열 누락 오류를 알아본다", () => {
  assert.equal(isC2wColumnError(new Error('column "manuscript" does not exist')), true);
  assert.equal(isC2wColumnError(Object.assign(new Error('column "manuscript" of relation'), { code: "42703" })), true);
  assert.equal(isC2wColumnError(new Error('relation "c2w.script" does not exist')), false);
});

test("errorResult: 열 누락은 503 + db:c2w 안내", () => {
  const r = errorResult(new Error('column "manuscript" does not exist'));
  assert.equal(r.status, 503);
  assert.match(r.error, /npm run db:c2w/);
});

test("errorResult: relation 누락은 기존 503 메시지, GateError는 자기 상태, 그 외 500", () => {
  const rel = errorResult(new Error('relation "c2w.script" does not exist'));
  assert.equal(rel.status, 503);
  assert.match(rel.error, /스키마가 없습니다/);
  assert.deepEqual(errorResult(new GateError("nope", 422)), { status: 422, error: "nope" });
  assert.equal(errorResult(new Error("x")).status, 500);
});
