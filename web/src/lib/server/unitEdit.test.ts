import assert from "node:assert/strict";
import { test } from "node:test";
import type pg from "pg";
import type { MariaDbWritePool } from "./legacyWriteDb.ts";
import { UnitEditError, renameUnit, type RenameUnitDeps } from "./unitEdit.ts";

interface MockOpts {
  node?: { id: string; type: string; props: Record<string, unknown> } | null;
  mariaExclusiveRow?: { id: number; chapter_title: string } | null;
  mariaExactRows?: Array<{ id: number; chapter_title: string }>;
  mariaError?: string;
}

function makeDeps(o: MockOpts = {}) {
  const order: string[] = [];
  const pgQueries: { sql: string; params?: unknown[] }[] = [];
  const mariaQueries: { sql: string; params?: unknown[] }[] = [];
  const logs: unknown[] = [];
  const cacheCalls: string[] = [];

  const node =
    o.node === undefined
      ? { id: "L3-MID3-03", type: "level", props: { name: "다항식의 곱셈과 인수분해", grade: 3, level: 3, order: 3, category: "대단원" } }
      : o.node;

  const db = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params?: unknown[]) {
          const q = sql.trim();
          pgQueries.push({ sql: q, params });
          if (q === "BEGIN" || q === "COMMIT" || q === "ROLLBACK") {
            order.push(`pg:${q}`);
            return { rows: [] };
          }
          if (q.includes("FROM kg.nodes")) {
            return { rows: node ? [node] : [] };
          }
          if (q.startsWith("UPDATE kg.nodes")) {
            order.push("pg:UPDATE");
            return { rows: [] };
          }
          return { rows: [] };
        },
      };
    },
  } as unknown as pg.Pool;

  const maria: MariaDbWritePool = {
    async getConnection() {
      return {
        release() {},
        async query(sql: string, params?: unknown[]): Promise<[unknown, unknown?]> {
          const q = sql.trim();
          mariaQueries.push({ sql: q, params });
          if (q === "BEGIN" || q === "COMMIT" || q === "ROLLBACK") {
            order.push(`maria:${q}`);
            return [[], undefined];
          }
          if (o.mariaError && q.startsWith("UPDATE math_chapters")) {
            throw new Error(o.mariaError);
          }
          if (q.includes("WHERE id = ? AND is_on = 1")) {
            return [o.mariaExclusiveRow ? [o.mariaExclusiveRow] : [], undefined];
          }
          if (q.includes("WHERE is_on = 1")) {
            return [o.mariaExactRows ?? [], undefined];
          }
          if (q.startsWith("UPDATE math_chapters")) {
            order.push("maria:UPDATE");
            return [{ affectedRows: 1 }, undefined];
          }
          return [[], undefined];
        },
      };
    },
  };

  const deps: RenameUnitDeps = {
    db,
    maria,
    refreshCache: async (uid) => {
      order.push("cache");
      cacheCalls.push(uid);
      return "redis";
    },
    writeLog: async (e) => {
      order.push("log");
      logs.push(e);
    },
  };

  return { deps, order, pgQueries, mariaQueries, logs, cacheCalls };
}

test("기본 과정 단원명 변경(L3-MID3-03): PG 갱신 → 캐시 전파 → work_log, 대응 없는 MariaDB 행 미수정", async () => {
  const ctx = makeDeps();
  const res = await renameUnit(
    { unitId: "L3-MID3-03", name: "곱셈공식과 인수분해", actor: "op@qoolla.com" },
    ctx.deps
  );
  assert.equal(res.ok, true);
  assert.equal(res.changed, true);
  assert.equal(res.previousName, "다항식의 곱셈과 인수분해");
  assert.equal(res.name, "곱셈공식과 인수분해");
  assert.deepEqual(res.mariaChapterIds, []);
  assert.equal(res.cacheStatus, "redis");

  const pgUpd = ctx.pgQueries.find((q) => q.sql.startsWith("UPDATE kg.nodes"));
  assert.ok(pgUpd);
  assert.deepEqual(pgUpd.params, ["L3-MID3-03", "곱셈공식과 인수분해"]);
  assert.deepEqual(ctx.cacheCalls, ["L3-MID3-03"]);
  assert.equal(ctx.logs.length, 1);
  assert.ok(ctx.order.indexOf("maria:COMMIT") < ctx.order.indexOf("pg:COMMIT"));
  assert.ok(ctx.order.indexOf("pg:COMMIT") < ctx.order.indexOf("cache"));
});

test("1:1 매핑 고등 단원(L4-HCM1-07 -> MariaDB #97): 로마 숫자 접두사 유지하며 MariaDB 선반영 → PG → 캐시", async () => {
  const ctx = makeDeps({
    node: { id: "L4-HCM1-07", type: "level", props: { name: "행렬", level: 4, order: 7, category: "대단원" } },
    mariaExclusiveRow: { id: 97, chapter_title: "Ⅳ. 행렬" },
  });
  const res = await renameUnit(
    { unitId: "L4-HCM1-07", name: "행렬과 그 연산", actor: "op@qoolla.com" },
    ctx.deps
  );
  assert.deepEqual(res.mariaChapterIds, [97]);
  const mariaUpd = ctx.mariaQueries.find((q) => q.sql.startsWith("UPDATE math_chapters"));
  assert.ok(mariaUpd);
  assert.deepEqual(mariaUpd.params, ["Ⅳ. 행렬과 그 연산", 97]);
  assert.ok(ctx.order.indexOf("maria:UPDATE") < ctx.order.indexOf("pg:UPDATE"));
  assert.ok(ctx.order.indexOf("maria:COMMIT") < ctx.order.indexOf("pg:COMMIT"));
});

test("동일 단원명이면 변경 없이 changed=false 반환, 쓰기 없음", async () => {
  const ctx = makeDeps();
  const res = await renameUnit(
    { unitId: "L3-MID3-03", name: "다항식의 곱셈과 인수분해", actor: "op" },
    ctx.deps
  );
  assert.equal(res.changed, false);
  assert.equal(ctx.mariaQueries.length, 0);
  assert.equal(ctx.cacheCalls.length, 0);
  assert.ok(ctx.order.includes("pg:ROLLBACK"));
});

test("검증 및 오류: 고정/가상 단원(400), 빈 이름(400), 127자 초과(400), 없는 단원(404), MariaDB 오류 시 롤백", async () => {
  const base = makeDeps();
  await assert.rejects(
    renameUnit({ unitId: "L1-EXPR", name: "새 이름", actor: "a" }, base.deps),
    (e: unknown) => e instanceof UnitEditError && e.status === 400
  );
  await assert.rejects(
    renameUnit({ unitId: "L1-EXPR:extra", name: "새 이름", actor: "a" }, base.deps),
    (e: unknown) => e instanceof UnitEditError && e.status === 400
  );
  await assert.rejects(
    renameUnit({ unitId: "L3-MID3-03", name: "   ", actor: "a" }, base.deps),
    (e: unknown) => e instanceof UnitEditError && e.status === 400
  );
  await assert.rejects(
    renameUnit({ unitId: "L3-MID3-03", name: "가".repeat(128), actor: "a" }, base.deps),
    (e: unknown) => e instanceof UnitEditError && e.status === 400
  );

  const missing = makeDeps({ node: null });
  await assert.rejects(
    renameUnit({ unitId: "L3-MID9-99", name: "새 이름", actor: "a" }, missing.deps),
    (e: unknown) => e instanceof UnitEditError && e.status === 404
  );

  const mFail = makeDeps({
    node: { id: "L4-HCM1-07", type: "level", props: { name: "행렬", level: 4, order: 7, category: "대단원" } },
    mariaExclusiveRow: { id: 97, chapter_title: "Ⅳ. 행렬" },
    mariaError: "MariaDB down",
  });
  await assert.rejects(
    renameUnit({ unitId: "L4-HCM1-07", name: "행렬과 연산", actor: "a" }, mFail.deps),
    /MariaDB down/
  );
  assert.ok(mFail.order.includes("maria:ROLLBACK"));
  assert.ok(mFail.order.includes("pg:ROLLBACK"));
  assert.ok(!mFail.order.includes("pg:COMMIT"));
  assert.equal(mFail.cacheCalls.length, 0);
});
