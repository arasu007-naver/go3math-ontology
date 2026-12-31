import assert from "node:assert/strict";
import { test } from "node:test";
import { TEXTBOOK_WRITER } from "../textbookSource.ts";
import { ConceptEditError, createConcept, getConceptSource, updateConcept, type ConceptEditDeps } from "./conceptEdit.ts";

type Opts = { kgFail?: string; row?: Record<string, unknown> | null; affected?: number; syncError?: string; moveError?: string };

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
    refreshCache: async (id: number, changed: boolean) => { calls.push(`cache:${id}:${changed}`); return null; },
    writeLog: async (e: { action: string }) => { calls.push(`log:${e.action}`); },
  };
  return { deps: deps as unknown as ConceptEditDeps, calls, params };
}
const status = (n: number) => (e: unknown) => e instanceof ConceptEditError && e.status === n;
const draft = { title: " 제목 ", statement: "**굵게** $a<b$", unitId: "L4-HGEO-01", actor: "me" };

test("등록: MariaDB 저장 → KG 저장 → 두 DB 확정 → 캐시 → 이력", async () => {
  const { deps, calls, params } = setup();
  const r = await createConcept(draft, deps);
  const order = ["maria:INSERT INTO math_concepts", "pg:INSERT INTO kg.math_concepts", "pg:INSERT INTO kg.concept_unit_edges", "maria:COMMIT", "pg:COMMIT", "cache:9:true", "log:create"].map((k) => calls.indexOf(k));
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
  assert.ok(calls.includes("cache:9:false") && !calls.some((c) => c.startsWith("move")));
});

test("수정: 단원을 바꾸면 원본 대단원과 KG 주단원을 함께 옮긴다", async () => {
  const { deps, calls, params } = setup();
  const r = await updateConcept({ conceptId: 9, unitId: "L4-HGEO-01", actor: "me" }, deps);
  assert.deepEqual(params["maria:DELETE FROM math_concept_chapters"], [70, 94]);
  assert.deepEqual(params["maria:INSERT IGNORE INTO"], [70, 114]);
  assert.ok(calls.includes("move:9:L4-HGEO-01") && calls.includes("cache:9:true"));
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
