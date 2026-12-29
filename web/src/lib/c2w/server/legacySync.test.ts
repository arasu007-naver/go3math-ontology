import { test } from "node:test";
import assert from "node:assert/strict";
import { syncConceptFromLegacy, type LegacyConceptRaw } from "./legacySync.ts";

const kgRow = { source_id: 7, title: "T", statement: "S", html_title: null, html_statement: null, concept_type: "a", math_field: "m", difficulty_level: 2, img_path: null };
const raw: LegacyConceptRaw = { rawTitle: "T", rawStatement: "S", htmlTitle: null, htmlStatement: null, conceptType: "a", mathField: "m", difficultyLevel: 2, imgPath: null, updatedAt: "2026-01-01" };
const fake = (row: unknown) => {
  const calls: { sql: string; args: unknown[] }[] = [];
  return { calls, pool: { query: async (sql: string, args: unknown[]) => { calls.push({ sql, args }); return { rows: sql.startsWith("SELECT") && row ? [row] : [] }; } } as never };
};

test("원본 statement 가 다르면 갱신한다", async () => {
  const { calls, pool } = fake(kgRow);
  const r = await syncConceptFromLegacy(pool, 1, async () => [{ ...raw, rawStatement: "NEW" }]);
  assert.deepEqual(r, { updated: true });
  assert.equal(calls.length, 2);
  assert.match(calls[1].sql, /UPDATE/);
  assert.equal(calls[1].args[2], "NEW");
  assert.equal(calls[1].args[9], "2026-01-01");
});

test("같으면 UPDATE 하지 않는다", async () => {
  const { calls, pool } = fake(kgRow);
  assert.deepEqual(await syncConceptFromLegacy(pool, 1, async () => [raw]), { updated: false });
  assert.equal(calls.length, 1);
});

test("source_id 없음·원본 없음은 변화 없음", async () => {
  assert.deepEqual(await syncConceptFromLegacy(fake({ ...kgRow, source_id: null }).pool, 1, async () => [raw]), { updated: false });
  assert.deepEqual(await syncConceptFromLegacy(fake({ ...kgRow, source_id: -3 }).pool, 1, async () => [raw]), { updated: false });
  assert.deepEqual(await syncConceptFromLegacy(fake(kgRow).pool, 1, async () => []), { updated: false });
});

test("원본 조회 실패는 예외 없이 error 를 돌려준다", async () => {
  const { calls, pool } = fake(kgRow);
  const r = await syncConceptFromLegacy(pool, 1, async () => { throw new Error("down"); });
  assert.deepEqual(r, { updated: false, error: "down" });
  assert.equal(calls.length, 1);
});

test("교과서 문답으로 덮어쓴 개념은 원본이 달라도 그대로 둔다", async () => {
  const { calls, pool } = fake({ ...kgRow, written_by: "seed:textbook-qa" });
  assert.deepEqual(await syncConceptFromLegacy(pool, 1, async () => [{ ...raw, rawStatement: "NEW" }]), { updated: false });
  assert.equal(calls.length, 1);
});

test("수동 동기화(allowTextbookOverwrite)는 교과서 문답 개념도 MariaDB 원본으로 갱신하고 written_by 를 갱신한다", async () => {
  const { calls, pool } = fake({ ...kgRow, written_by: "seed:textbook-qa" });
  const r = await syncConceptFromLegacy(
    pool,
    57,
    async () => [{ ...raw, rawStatement: "NEW", writtenBy: "google_101324360846467565319" }],
    { skipCacheInvalidate: true, allowTextbookOverwrite: true },
  );
  assert.deepEqual(r, { updated: true });
  assert.equal(calls.length, 2);
  assert.match(calls[1].sql, /written_by = \$11/);
  assert.equal(calls[1].args[2], "NEW");
  assert.equal(calls[1].args[10], "google_101324360846467565319");
});
