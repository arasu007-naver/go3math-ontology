import { test } from "node:test";
import assert from "node:assert/strict";
import type pg from "pg";
import { memoryStore } from "../memoryStore.ts";
import type { PublishRow } from "../runner.ts";
import { resetEnsureC2wColumns } from "./ensureColumns.ts";
import { pgStore } from "./store.ts";

// 게시 테이블만 흉내 내는 가짜 풀: 모든 SQL 을 기록한다
function fakePool(active: { id: number; version: number } | null) {
  const sql: string[] = [];
  const q = async (s: string, params: unknown[] = []) => {
    sql.push(s);
    if (/FOR UPDATE/.test(s)) return { rows: active ? [active] : [] };
    if (/^\s*INSERT INTO kg\.concept_webtoons/.test(s)) return { rows: [{ id: 9, concept_id: params[0], version: (active?.version ?? 0) + 1, script_id: params[1], is_active: true, superseded_by: null }] };
    if (/^SELECT \* FROM kg\.concept_webtoons/.test(s)) return { rows: [] };
    return { rows: [] };
  };
  const pool = { query: q, connect: async () => ({ query: q, release() {} }) } as unknown as pg.Pool;
  return { pool, sql };
}
const row = (title: string | null): PublishRow => ({ conceptId: 7, scriptId: 6, bibleVersion: 1, manifestKey: "m", thumbnailKey: null, episodeCount: 1, panelCount: 1, altTexts: {}, textLayer: [], publishedBy: "a", title });

test("pgStore: 게시·조회는 스키마를 바꾸지 않고(CLI·prod 안전), 제목이 없으면 title 열 없이 넣는다", async () => {
  resetEnsureC2wColumns();
  const { pool, sql } = fakePool({ id: 1, version: 3 });
  const s = pgStore(pool);
  await s.listWebtoons(7);
  await s.publish(row(null));
  assert.equal(sql.filter((x) => /alter table|create table/i.test(x)).length, 0);
  assert.doesNotMatch(sql.find((x) => /INSERT INTO kg\.concept_webtoons/.test(x))!, /title/);
  const b = fakePool(null);
  await pgStore(b.pool).publish(row("제목"));
  assert.match(b.sql.find((x) => /INSERT INTO kg\.concept_webtoons/.test(x))!, /title/);
});

test("pgStore.publish: 기대한 활성 버전이 잠금 안에서 다르면 409 로 되돌린다", async () => {
  const { pool, sql } = fakePool({ id: 1, version: 4 });
  await assert.rejects(pgStore(pool).publish(row(null), { expectActiveVersion: 3 }), (e: Error & { status?: number }) => e.status === 409);
  assert.ok(sql.includes("ROLLBACK"));
  assert.equal(sql.filter((x) => /INSERT INTO kg\.concept_webtoons/.test(x)).length, 0);
});

test("memoryStore.publish: 기대한 활성 버전이 다르면 409, 같으면 게시", async () => {
  const m = memoryStore();
  await m.publish(row(null));
  await assert.rejects(m.publish(row(null), { expectActiveVersion: 2 }), (e: Error & { status?: number }) => e.status === 409);
  assert.equal((await m.publish(row(null), { expectActiveVersion: 1 })).version, 2);
});
