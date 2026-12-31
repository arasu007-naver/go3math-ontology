import assert from "node:assert/strict";
import { test } from "node:test";
import type pg from "pg";
import type { MariaDbWritePool } from "./legacyWriteDb.ts";
import { TEXTBOOK_WRITER } from "../textbookSource.ts";
import {
  ConceptEditError,
  createConcept,
  deleteConcept,
  getConceptSource,
  updateConcept,
  type ConceptDeleteDeps,
  type ConceptEditDeps,
} from "./conceptEdit.ts";

type Opts = { kgFail?: string; row?: Record<string, unknown> | null; affected?: number; syncError?: string; moveError?: string; cacheError?: string };

function setup(opts: Opts = {}) {
  const calls: string[] = [];
  const params: Record<string, unknown[]> = {};
  const record = (db: string, sql: string, p?: unknown[]) => {
    const key = `${db}:${sql.replace(/\s+/g, " ").trim().split(" ").slice(0, 3).join(" ")}`;
    calls.push(key);
    if (p) params[key] = p;
  };
  const row =
    opts.row === null
      ? undefined
      : { source_id: 70, title: "옛 제목", statement: "옛 본문", html_title: "HT", html_statement: "HS", img_path: null, written_by: "x", unit_id: "L4-HCM1-01", ...opts.row };
  const pgQuery = async (sql: string, p?: unknown[]) => {
    record("pg", sql, p);
    if (opts.kgFail && sql.startsWith(opts.kgFail)) throw new Error("boom");
    if (sql.includes("INSERT INTO kg.math_concepts")) return { rows: [{ id: "9" }] };
    if (sql.includes("INSERT INTO kg.concept_unit_edges")) return { rows: [{ id: 1 }] };
    if (sql.includes("FROM kg.math_concepts c")) return { rows: row ? [row] : [] };
    return { rows: [] };
  };
  const deps = {
    db: { query: pgQuery, connect: async () => ({ query: pgQuery, release() { calls.push("pg:release"); } }) },
    maria: {
      getConnection: async () => ({
        async query(sql: string, p?: unknown[]) {
          record("maria", sql, p);
          return [{ insertId: 70, affectedRows: opts.affected ?? 1 }];
        },
        release() { calls.push("maria:release"); },
      }),
    },
    listUnits: async () => ["L4-HCM1-01", "L4-HCM1-02", "L4-HGEO-01", "L3-MID2-03"].map((unitId) => ({ unitId, path: unitId, school: "HIGHSCHOOL", areas: ["L1-GEO"] })),
    sync: async () => { calls.push("sync"); return { updated: false, error: opts.syncError }; },
    moveUnit: async (id: number, unit: string) => { calls.push(`move:${id}:${unit}`); if (opts.moveError) throw new Error(opts.moveError); },
    refreshCache: async (id: number, change: string) => {
      calls.push(`cache:${id}:${change}`);
      if (opts.cacheError) throw new Error(opts.cacheError);
      return { concept: null, status: "redis" };
    },
    writeLog: async (e: { action: string }) => { calls.push(`log:${e.action}`); },
  };
  return { deps: deps as unknown as ConceptEditDeps, calls, params };
}
const status = (n: number) => (e: unknown) => e instanceof ConceptEditError && e.status === n;
const draft = { title: " 제목 ", statement: "**굵게** $a<b$", unitId: "L4-HGEO-01", actor: "me" };

test("등록: MariaDB 저장 → KG 저장 → 두 DB 확정 → 캐시 → 이력", async () => {
  const { deps, calls, params } = setup();
  const r = await createConcept(draft, deps);
  const order = ["maria:INSERT INTO math_concepts", "pg:INSERT INTO kg.math_concepts", "pg:INSERT INTO kg.concept_unit_edges", "maria:COMMIT", "pg:COMMIT", "cache:9:created", "log:create"].map((k) => calls.indexOf(k));
  assert.ok(order.every((n, i) => n >= 0 && (i === 0 || n > order[i - 1])), calls.join("\n"));
  assert.deepEqual([r.conceptId, r.legacyConceptId, r.unitId], [9, 70, "L4-HGEO-01"]);
  const [chapterId, writer, field, curriculum, title, , statement] = params["maria:INSERT INTO math_concepts"];
  assert.deepEqual([chapterId, writer, field, curriculum, title], [114, "concept-form:me", "VECTORS", "HIGHSCHOOL_3", "제목"]);
  assert.match(String(statement), /<strong>굵게<\/strong> \$a\\lt b\$/);
  assert.equal(params["pg:INSERT INTO kg.math_concepts"][0], 70);
});

test("등록: KG 쓰기가 실패하면 MariaDB 도 되돌린다", async () => {
  const { deps, calls } = setup({ kgFail: "INSERT INTO kg.math_concepts" });
  await assert.rejects(createConcept(draft, deps), /boom/);
  assert.ok(calls.includes("maria:ROLLBACK") && !calls.includes("maria:COMMIT"));
  assert.ok(calls.includes("maria:release") && calls.includes("pg:release") && !calls.some((c) => c.startsWith("cache")));
});

test("등록: KG 확정만 실패하면 남은 원본 번호를 알린다", async () => {
  const { deps } = setup({ kgFail: "COMMIT" });
  await assert.rejects(createConcept(draft, deps), /math_concepts #70.*저장됐지만/);
});

test("등록: 없는 단원은 400, 중학 단원은 대단원 연결 없이 저장", async () => {
  const a = setup();
  await assert.rejects(createConcept({ ...draft, unitId: "nope" }, a.deps), status(400));
  assert.equal(a.calls.length, 0);
  const b = setup();
  await createConcept({ ...draft, unitId: "L3-MID2-03" }, b.deps);
  assert.deepEqual(b.params["maria:INSERT INTO math_concepts"].slice(0, 4), [null, "concept-form:me", "GEOMETRY", "MIDDLESCHOOL_2"]);
  assert.ok(!b.calls.includes("maria:INSERT IGNORE INTO"));
});

test("수정: 바꾼 칸만 새 값, 나머지는 KG 값 유지", async () => {
  const { deps, calls, params } = setup();
  await updateConcept({ conceptId: 9, title: "새 제목", actor: "me" }, deps);
  assert.deepEqual(params["maria:UPDATE math_concepts SET"], ["새 제목", "새 제목", "옛 본문", "HS", 70]);
  assert.ok(calls.indexOf("maria:COMMIT") < calls.indexOf("sync"));
  assert.ok(calls.includes("cache:9:content") && !calls.some((c) => c.startsWith("move")));
});

test("수정: 단원을 바꾸면 원본 대단원과 KG 주단원을 함께 옮긴다", async () => {
  const { deps, calls, params } = setup();
  const r = await updateConcept({ conceptId: 9, unitId: "L4-HGEO-01", actor: "me" }, deps);
  assert.deepEqual(params["maria:DELETE FROM math_concept_chapters"], [70, 94]);
  assert.deepEqual(params["maria:INSERT IGNORE INTO"], [70, 114]);
  assert.ok(calls.includes("move:9:L4-HGEO-01") && calls.includes("cache:9:moved"));
  assert.deepEqual([r.previousUnitId, r.unitId], ["L4-HCM1-01", "L4-HGEO-01"]);
});

test("수정: KG 반영 실패는 kgError 로 알리고 단원은 옛 값으로 답한다", async () => {
  for (const o of [{ syncError: "s" }, { moveError: "m" }]) {
    const r = await updateConcept({ conceptId: 9, unitId: "L4-HGEO-01", actor: "me" }, setup(o).deps);
    assert.ok(r.kgError);
    assert.equal(r.unitId, "L4-HCM1-01");
  }
});

test("수정: 개념 없음 404, 원본 없음 409, 원본 행 없음 404", async () => {
  const run = (o: Opts) => updateConcept({ conceptId: 9, title: "t", actor: "me" }, setup(o).deps);
  await assert.rejects(run({ row: null }), status(404));
  await assert.rejects(run({ row: { source_id: -200001 } }), status(409));
  await assert.rejects(run({ affected: 0 }), status(404));
});

test("조회: 교과서 문답 개념은 원본으로 덮어쓰지 않는다", async () => {
  const a = setup();
  assert.equal((await getConceptSource(9, a.deps)).unitId, "L4-HCM1-01");
  assert.ok(a.calls.includes("sync"));
  const b = setup({ row: { written_by: TEXTBOOK_WRITER } });
  await getConceptSource(9, b.deps);
  assert.ok(!b.calls.includes("sync"));
});

test("깨지는 수식은 어느 DB 에도 쓰지 않고 422 로 위치를 알린다", async () => {
  const cases: [string, RegExp][] = [
    ["$\\foobar{1}$", /본문의 "\\foobar\{1\}".*Undefined control sequence/],
    ["앞 $\\frac{1}{2$ 뒤", /본문의 .*frac/],
    ["$x+1 끝", /본문의 .*x\+1/],
  ];
  for (const [statement, message] of cases) {
    const { deps, calls } = setup();
    await assert.rejects(createConcept({ ...draft, statement }, deps), (e) => status(422)(e) && message.test((e as Error).message));
    assert.equal(calls.length, 0);
  }
  const { deps, calls } = setup();
  await assert.rejects(updateConcept({ conceptId: 9, title: "$\\foobar$", actor: "me" }, deps), status(422));
  assert.ok(!calls.some((c) => c.startsWith("maria")));
});

test("브라우저가 그릴 수 있는 수식과 금액 표기는 막지 않는다", async () => {
  const statement = "$B \\neq 0$, $6 \\times 3$, $\\mathbb{R}$, $\\text{한글}$, $\\ce{H2O}$, $\\bbox[red]{x}$, $\\unicode{x2460}$";
  for (const s of [statement, "값은 $5 이다", "$$\n\\begin{cases}x\\\\y\\end{cases}\n$$"]) {
    assert.equal((await createConcept({ ...draft, statement: s }, setup().deps)).ok, true);
  }
});

test("캐시 갱신이 실패해도 저장은 유지하고 failed 로 알린다", async () => {
  const r = await createConcept(draft, setup({ cacheError: "x" }).deps);
  assert.deepEqual([r.ok, r.cacheStatus], [true, "failed"]);
  assert.equal((await createConcept(draft, setup().deps)).cacheStatus, "redis");
});

function setupDelete(o: {
  conceptRow?: Record<string, unknown> | null;
  activeExamples?: number;
  activeEdgeIds?: number[];
  collision?: boolean;
  mariaRow?: Record<string, unknown> | null;
  mariaError?: string;
} = {}) {
  const order: string[] = [];
  const pgQueries: { sql: string; params?: unknown[] }[] = [];
  const mariaQueries: { sql: string; params?: unknown[] }[] = [];
  const logs: unknown[] = [];
  const cacheCalls: { conceptId: number; chapters: unknown[] }[] = [];

  const conceptRow =
    o.conceptRow === undefined
      ? { id: 3054, source_id: 1706, title: "다항식의 유클리드 호제법", written_by: "concept-form:u" }
      : o.conceptRow;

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
          if (q.startsWith("SELECT * FROM kg.math_concepts")) {
            return { rows: conceptRow ? [conceptRow] : [] };
          }
          if (q.includes("FROM kg.problem_concept_edges")) {
            return { rows: [{ n: o.activeExamples ?? 0 }] };
          }
          if (q.includes("FROM kg.concept_unit_edges")) {
            return { rows: (o.activeEdgeIds ?? [701]).map((id) => ({ id })) };
          }
          if (q.includes("SELECT 1 FROM kg.math_concepts WHERE source_id")) {
            return { rows: o.collision ? [{ "?column?": 1 }] : [] };
          }
          if (q.includes("MIN(source_id)")) {
            return { rows: [{ min_id: -150000 }] };
          }
          if (q.startsWith("UPDATE kg.concept_unit_edges")) {
            order.push("pg:edges");
            return { rows: [] };
          }
          if (q.startsWith("UPDATE kg.concept_unit_orders")) {
            order.push("pg:orders");
            return { rows: [] };
          }
          if (q.startsWith("UPDATE kg.math_concepts")) {
            order.push("pg:hide");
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
          if (q.startsWith("SELECT id, raw_title, is_on")) {
            return [o.mariaRow === undefined ? [{ id: 1706, raw_title: "유클리드", is_on: 1 }] : o.mariaRow ? [o.mariaRow] : [], undefined];
          }
          if (q.startsWith("UPDATE math_concepts")) {
            if (o.mariaError) throw new Error(o.mariaError);
            order.push("maria:is_on=0");
            return [{ affectedRows: 1 }, undefined];
          }
          return [[], undefined];
        },
      };
    },
  };

  const deps: ConceptDeleteDeps = {
    db,
    maria,
    fetchAffectedChapters: async () => [{ track: "high", unitId: "L4-HCM1-02" }],
    refreshDeleteCache: async (conceptId, chapters) => {
      order.push("cache");
      cacheCalls.push({ conceptId, chapters });
      return "redis";
    },
    writeLog: async (e) => {
      order.push("log");
      logs.push(e);
    },
  };

  return { deps, order, pgQueries, mariaQueries, logs, cacheCalls };
}

test("중복 개념 제거: MariaDB is_on=0 선반영 → PG 단원엣지 해제·순서 정리·source_id 숨김 → 캐시 전파 → 백업 로그", async () => {
  const ctx = setupDelete();
  const res = await deleteConcept(
    { conceptId: 3054, reason: "중복 등록", actor: "op@qoolla.com" },
    ctx.deps
  );

  assert.equal(res.ok, true);
  assert.equal(res.conceptId, 3054);
  assert.equal(res.legacyConceptId, 1706);
  assert.equal(res.previousSourceId, 1706);
  assert.equal(res.hiddenSourceId, -1706);
  assert.equal(res.cacheStatus, "redis");
  assert.deepEqual(res.affectedChapters, [{ track: "high", unitId: "L4-HCM1-02" }]);

  assert.ok(ctx.order.indexOf("maria:is_on=0") < ctx.order.indexOf("pg:hide"));
  assert.ok(ctx.order.indexOf("maria:COMMIT") < ctx.order.indexOf("pg:COMMIT"));
  assert.ok(ctx.order.indexOf("pg:COMMIT") < ctx.order.indexOf("cache"));
  assert.equal(ctx.cacheCalls.length, 1);
  assert.deepEqual(ctx.cacheCalls[0].chapters, [{ track: "high", unitId: "L4-HCM1-02" }]);
  assert.equal(ctx.logs.length, 1);
});

test("중복 개념 제거: -source_id 충돌 시 빈 음수 대역(-150001) 할당", async () => {
  const ctx = setupDelete({ collision: true });
  const res = await deleteConcept({ conceptId: 3054, actor: "op" }, ctx.deps);
  assert.equal(res.hiddenSourceId, -150001);
});

test("중복 개념 제거 차단: 예제 연결 있으면 409, 없는 개념 404, 이미 숨김 409, MariaDB 오류 시 롤백", async () => {
  const hasEx = setupDelete({ activeExamples: 2 });
  await assert.rejects(
    deleteConcept({ conceptId: 3053, actor: "op" }, hasEx.deps),
    (e: unknown) => status(409)(e) && /2개/.test((e as Error).message)
  );
  assert.equal(hasEx.mariaQueries.length, 0);
  assert.ok(hasEx.order.includes("pg:ROLLBACK"));

  await assert.rejects(
    deleteConcept({ conceptId: 9999, actor: "op" }, setupDelete({ conceptRow: null }).deps),
    status(404)
  );

  await assert.rejects(
    deleteConcept({ conceptId: 3052, actor: "op" }, setupDelete({ conceptRow: { id: 3052, source_id: -1704, title: "숨김" } }).deps),
    status(409)
  );

  const mFail = setupDelete({ mariaError: "MariaDB write failed" });
  await assert.rejects(
    deleteConcept({ conceptId: 3054, actor: "op" }, mFail.deps),
    /MariaDB write failed/
  );
  assert.ok(mFail.order.includes("maria:ROLLBACK"));
  assert.ok(mFail.order.includes("pg:ROLLBACK"));
  assert.ok(!mFail.order.includes("pg:COMMIT"));
});
