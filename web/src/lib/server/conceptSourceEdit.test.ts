import assert from "node:assert/strict";
import { test } from "node:test";
import { type ConceptSourceEditDeps, ConceptSourceEditError, getConceptSource, saveConceptSource } from "./conceptSourceEdit.ts";

function setup(opts: { sourceId?: number | null; noRow?: boolean; affected?: number; syncError?: string; propagateThrows?: boolean } = {}) {
  const calls: string[] = [];
  const maria: { sql: string; params: unknown[] }[] = [];
  const deps = {
    pg: {
      async query() {
        return { rows: opts.noRow ? [] : [{ source_id: opts.sourceId === undefined ? 77 : opts.sourceId }] };
      },
    },
    async maria(sql: string, params: unknown[]) {
      maria.push({ sql, params });
      if (sql.startsWith("UPDATE")) { calls.push("update"); return { rows: [], affectedRows: opts.affected ?? 1 }; }
      return { rows: [{ id: 77, raw_title: "T", raw_statement: null, html_statement: "H" }], affectedRows: 0 };
    },
    async sync(_db: unknown, id: number, _r: unknown, o: unknown) {
      calls.push(`sync:${id}:${JSON.stringify(o)}`);
      return { updated: true, error: opts.syncError };
    },
    async propagate(i: unknown) {
      calls.push(`propagate:${JSON.stringify(i)}`);
      if (opts.propagateThrows) throw new Error("x");
      return { backend: "redis", mode: "targeted", updatedKeys: 3, concept: { id: 9 } };
    },
    async invalidate() { calls.push("invalidate"); },
    async writeLog(e: { summary: string }) { calls.push(`log:${e.summary}`); },
  };
  return { deps: deps as unknown as ConceptSourceEditDeps, calls, maria };
}
const input = { conceptId: 9, rawTitle: "T", rawStatement: "S", htmlStatement: "", actor: "me" };

test("조회: null 은 빈 문자열", async () => {
  const { deps } = setup();
  assert.deepEqual(await getConceptSource(9, deps), { conceptId: 9, sourceId: 77, rawTitle: "T", rawStatement: "", htmlStatement: "H" });
});

test("저장: UPDATE → sync → propagate 순서, 빈 html 은 NULL", async () => {
  const { deps, calls, maria } = setup();
  const r = await saveConceptSource(input, deps);
  assert.equal(calls[0], "update");
  assert.equal(calls[1], `sync:9:${JSON.stringify({ skipCacheInvalidate: true, allowTextbookOverwrite: true })}`);
  assert.equal(calls[2], `propagate:${JSON.stringify({ conceptId: 9, includeProblems: false })}`);
  assert.match(calls[3], /개념 원본 편집: #9 \(math_concepts #77\)/);
  assert.match(maria[0].sql, /UPDATE math_concepts SET raw_title = \?.*WHERE id = \?/);
  assert.deepEqual(maria[0].params, ["T", "S", null, 77]);
  assert.equal(r.cacheRefreshed, true);
  assert.deepEqual(r.cache, { backend: "redis", mode: "targeted", updatedKeys: 3 });
});

test("affectedRows 0 이면 404, sync/전파 미호출", async () => {
  const { deps, calls } = setup({ affected: 0 });
  await assert.rejects(saveConceptSource(input, deps), (e: unknown) => e instanceof ConceptSourceEditError && e.status === 404);
  assert.deepEqual(calls, ["update"]);
});

test("source_id 없음 409 / 개념 없음 404, MariaDB 미호출", async () => {
  for (const [o, status] of [[{ sourceId: null }, 409], [{ sourceId: 0 }, 409], [{ noRow: true }, 404]] as const) {
    const { deps, maria } = setup(o);
    await assert.rejects(saveConceptSource(input, deps), (e: unknown) => e instanceof ConceptSourceEditError && e.status === status);
    await assert.rejects(getConceptSource(9, deps), (e: unknown) => e instanceof ConceptSourceEditError && e.status === status);
    assert.equal(maria.length, 0);
  }
});

test("sync 오류면 200 + kgSync.error, invalidate 만 호출", async () => {
  const { deps, calls } = setup({ syncError: "boom" });
  const r = await saveConceptSource(input, deps);
  assert.equal(r.ok, true);
  assert.equal(r.kgSync.error, "boom");
  assert.ok(calls.includes("invalidate"));
  assert.ok(!calls.some((c) => c.startsWith("propagate")));
  assert.equal(r.cacheRefreshed, false);
});

test("propagate 예외면 invalidate 폴백, cacheRefreshed=false", async () => {
  const { deps, calls } = setup({ propagateThrows: true });
  const r = await saveConceptSource(input, deps);
  assert.equal(r.cacheRefreshed, false);
  assert.ok(calls.includes("invalidate"));
});

// ---- legacyId 모드 ----
function setupLegacy(opts: { kgIds?: number[]; affected?: number; noMariaRow?: boolean } = {}) {
  const calls: string[] = [];
  const kgIds = opts.kgIds ?? [7];
  const deps = {
    pg: {
      async query(sql: string, params: unknown[]) {
        calls.push(`pg:${params[0]}`);
        assert.match(sql, /WHERE source_id = \$1 ORDER BY id/);
        return { rows: kgIds.map((id) => ({ id })) };
      },
    },
    async maria(sql: string, params: unknown[]) {
      if (sql.startsWith("UPDATE")) { calls.push(`update:${params[3]}`); return { rows: [], affectedRows: opts.affected ?? 1 }; }
      return { rows: opts.noMariaRow ? [] : [{ id: 77, raw_title: "T", raw_statement: null, html_statement: "H" }], affectedRows: 0 };
    },
    async sync(_db: unknown, id: number, _r: unknown, o: unknown) {
      calls.push(`sync:${id}:${JSON.stringify(o)}`);
      return { updated: true };
    },
    async propagate(i: unknown) {
      calls.push(`propagate:${JSON.stringify(i)}`);
      return { backend: "redis", mode: "targeted", updatedKeys: 3, concept: { id: 7 } };
    },
    async invalidate() { calls.push("invalidate"); },
    async writeLog(e: { summary: string }) { calls.push(`log:${e.summary}`); },
  };
  return { deps: deps as unknown as ConceptSourceEditDeps, calls };
}
const legacyInput = { legacyId: 77, rawTitle: "T", rawStatement: "S", htmlStatement: "", actor: "me" };

test("legacyId 저장: UPDATE → sync(7) → propagate(7)", async () => {
  const { deps, calls } = setupLegacy();
  const r = await saveConceptSource(legacyInput, deps);
  assert.equal(calls[1], "update:77");
  assert.equal(calls[2], `sync:7:${JSON.stringify({ skipCacheInvalidate: true, allowTextbookOverwrite: true })}`);
  assert.equal(calls[3], `propagate:${JSON.stringify({ conceptId: 7, includeProblems: false })}`);
  assert.equal(calls[4], "log:개념 원본 편집: math_concepts #77");
  assert.equal(r.conceptId, 7);
  assert.equal(r.cacheRefreshed, true);
});

test("legacyId 저장: KG 개념 없으면 MariaDB 만", async () => {
  const { deps, calls } = setupLegacy({ kgIds: [] });
  const r = await saveConceptSource(legacyInput, deps);
  assert.ok(calls.includes("update:77"));
  assert.ok(!calls.some((c) => c.startsWith("sync") || c.startsWith("propagate") || c === "invalidate"));
  assert.equal(r.conceptId, null);
  assert.deepEqual(r.kgSync, { updated: false });
  assert.equal(r.cacheRefreshed, false);
  assert.equal(r.cache, null);
  assert.equal(r.concept, null);
});

test("legacyId 저장: affectedRows 0 이면 404, sync/캐시 미호출", async () => {
  const { deps, calls } = setupLegacy({ affected: 0 });
  await assert.rejects(saveConceptSource(legacyInput, deps), (e: unknown) => e instanceof ConceptSourceEditError && e.status === 404);
  assert.ok(!calls.some((c) => c.startsWith("sync") || c.startsWith("propagate") || c === "invalidate"));
});

test("legacyId 조회", async () => {
  const { deps } = setupLegacy({ kgIds: [] });
  assert.deepEqual(await getConceptSource({ legacyId: 77 }, deps), { conceptId: null, sourceId: 77, rawTitle: "T", rawStatement: "", htmlStatement: "H" });
  const { deps: d2 } = setupLegacy({ noMariaRow: true });
  await assert.rejects(getConceptSource({ legacyId: 77 }, d2), (e: unknown) => e instanceof ConceptSourceEditError && e.status === 404);
});
