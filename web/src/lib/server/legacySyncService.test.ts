import { test } from "node:test";
import assert from "node:assert/strict";
import { handleLegacySync, syncLegacySource } from "./legacySyncService.ts";

const raw = { rawTitle: "T", rawStatement: "S", htmlTitle: null, htmlStatement: null, conceptType: "a", mathField: "m", difficultyLevel: 2, imgPath: null, updatedAt: "2026-01-01" };
const kgRow = { source_id: 7, title: "T", statement: "S", html_title: null, html_statement: null, concept_type: "a", math_field: "m", difficulty_level: 2, img_path: null, written_by: "x" };
// 질의 순서: own(id,written_by) → (없으면 merged) / sync 의 SELECT → UPDATE
const fake = (own: unknown[], merged: unknown[] = [], full: unknown = kgRow) => {
  const calls: string[] = [];
  const pool = { query: async (sql: string) => {
    calls.push(sql);
    if (sql.includes("ANY(merged_source_ids)")) return { rows: merged };
    if (sql.includes("WHERE source_id")) return { rows: own };
    if (sql.startsWith("SELECT")) return { rows: [full] };
    return { rows: [] };
  } } as never;
  return { calls, pool };
};
const reader = (over = {}) => async () => [{ ...raw, ...over }] as never;

test("UNIT 은 DB 를 조회하지 않는다", async () => {
  const { calls, pool } = fake([]);
  assert.deepEqual(await syncLegacySource(pool, "UNIT", 5), { inKg: false, updated: false, conceptId: null, reason: "not_in_kg" });
  assert.equal(calls.length, 0);
});
test("updated", async () => {
  const { calls, pool } = fake([{ id: 3, written_by: "x" }]);
  assert.deepEqual(await syncLegacySource(pool, "MATH_CONCEPT", 7, reader({ rawStatement: "N" })), { inKg: true, updated: true, conceptId: 3, reason: "updated" });
  assert.ok(calls.some((c) => c.startsWith("UPDATE")));
});
test("no_change", async () => {
  const { calls, pool } = fake([{ id: 3, written_by: "x" }]);
  assert.equal((await syncLegacySource(pool, "CONCEPT", 7, reader())).reason, "no_change");
  assert.ok(!calls.some((c) => c.startsWith("UPDATE")));
});
test("merged_member", async () => {
  const { pool } = fake([], [{ id: 9 }]);
  assert.deepEqual(await syncLegacySource(pool, "MATH_CONCEPT", 7, reader()), { inKg: true, updated: false, conceptId: 9, reason: "merged_member" });
});
test("not_in_kg", async () => {
  const { pool } = fake([], []);
  assert.deepEqual(await syncLegacySource(pool, "MATH_CONCEPT", 7, reader()), { inKg: false, updated: false, conceptId: null, reason: "not_in_kg" });
});
test("textbook", async () => {
  const { calls, pool } = fake([{ id: 3, written_by: "seed:textbook-qa" }]);
  assert.equal((await syncLegacySource(pool, "MATH_CONCEPT", 7, reader({ rawStatement: "N" }))).reason, "textbook");
  assert.ok(!calls.some((c) => c.startsWith("UPDATE")));
});
test("error: legacy reader 예외", async () => {
  const { pool } = fake([{ id: 3, written_by: "x" }]);
  const r = await syncLegacySource(pool, "MATH_CONCEPT", 7, async () => { throw new Error("down"); });
  assert.deepEqual(r, { inKg: true, updated: false, conceptId: 3, reason: "error", error: "down" });
});
test("error: KG 조회 실패", async () => {
  const pool = { query: async () => { throw new Error("pg"); } } as never;
  assert.deepEqual(await syncLegacySource(pool, "MATH_CONCEPT", 7), { inKg: false, updated: false, conceptId: null, reason: "error", error: "pg" });
});

const SECRET = "0123456789abcdef-secret";
const req = (body: unknown, secret?: string) => new Request("http://x/api/external/legacy-sync", { method: "POST", headers: { "content-type": "application/json", ...(secret ? { "x-legacy-sync-secret": secret } : {}) }, body: JSON.stringify(body) });
const noDb = () => { throw new Error("DB 조회 금지"); };

test("route: 503 / 401 / 400", async () => {
  assert.equal((await handleLegacySync(req({}, SECRET), {}, noDb)).status, 503);
  assert.equal((await handleLegacySync(req({}, SECRET), { LEGACY_SYNC_SECRET: "short" }, noDb)).status, 503);
  const env = { LEGACY_SYNC_SECRET: SECRET };
  assert.equal((await handleLegacySync(req({ sourceType: "UNIT", sourceId: 1 }), env, noDb)).status, 401);
  assert.equal((await handleLegacySync(req({ sourceType: "UNIT", sourceId: 1 }, "wrong"), env, noDb)).status, 401);
  assert.equal((await handleLegacySync(req({ sourceType: "UNIT", sourceId: 1 }, SECRET.replace("0", "1")), env, noDb)).status, 401);
  for (const b of [{ sourceType: "X", sourceId: 1 }, { sourceType: "UNIT", sourceId: 0 }, { sourceType: "UNIT", sourceId: -1 }, { sourceType: "UNIT", sourceId: "1" }, { sourceType: "UNIT", sourceId: 1.5 }, null])
    assert.equal((await handleLegacySync(req(b, SECRET), env, noDb)).status, 400);
});
test("route: UNIT 200, 원본 실패 502", async () => {
  const env = { LEGACY_SYNC_SECRET: SECRET };
  const ok = await handleLegacySync(req({ sourceType: "UNIT", sourceId: 1 }, SECRET), env, noDb);
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true, sourceType: "UNIT", sourceId: 1, inKg: false, updated: false, conceptId: null, reason: "not_in_kg" });
  const { pool } = fake([{ id: 3, written_by: "x" }]);
  const bad = await handleLegacySync(req({ sourceType: "CONCEPT", sourceId: 7 }, SECRET), env, () => pool, async () => { throw new Error("down"); });
  assert.equal(bad.status, 502);
  assert.equal(((await bad.json()) as { reason: string }).reason, "error");
});
