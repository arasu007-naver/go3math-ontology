import assert from "node:assert/strict";
import { test } from "node:test";
import { type QuestionUnitEditDeps, QuestionUnitEditError, getQuestionUnitForProblem, saveQuestionUnit } from "./questionUnitEdit.ts";

function setup(opts: { legacy?: number | null; noRow?: boolean; affected?: number; syncError?: string; refreshThrows?: boolean } = {}) {
  const calls: string[] = [];
  const maria: { sql: string; params: unknown[] }[] = [];
  const deps = {
    pg: {
      async query(sql: string) {
        if (sql.includes("legacy_question_unit_id")) {
          return { rows: opts.noRow ? [] : [{ legacy_question_unit_id: opts.legacy === undefined ? 77 : opts.legacy }] };
        }
        return { rows: [{ problem_html: "P", solution_html: "S", answer_html: "A" }] };
      },
    },
    async maria(sql: string, params: unknown[]) {
      maria.push({ sql, params });
      if (sql.startsWith("UPDATE")) { calls.push("update"); return { rows: [], affectedRows: opts.affected ?? 1 }; }
      return { rows: [{ id: 77, raw_statement: "st", raw_note_statement: null, raw_choice_statement: "c", answer: "a" }], affectedRows: 0 };
    },
    async sync(_db: unknown, ids: number[]) {
      calls.push(`sync:${JSON.stringify(ids)}`);
      return { updatedIds: [5], checkedCount: 1, error: opts.syncError };
    },
    async refreshCache(c: number | null) {
      calls.push(`refresh:${c}`);
      if (opts.refreshThrows) throw new Error("x");
    },
    async writeLog(e: { summary: string }) { calls.push(`log:${e.summary}`); },
  };
  return { deps: deps as QuestionUnitEditDeps, calls, maria };
}
const input = { problemId: 5, conceptId: 9, rawStatement: "S", rawNoteStatement: "N", rawChoiceStatement: "C", answer: "ans", actor: "me" };

test("저장: UPDATE → sync → refreshCache 순서, answer_html = answer", async () => {
  const { deps, calls, maria } = setup();
  const r = await saveQuestionUnit(input, deps);
  assert.deepEqual(calls.slice(0, 3), ["update", "sync:[5]", "refresh:9"]);
  assert.match(maria[0].sql, /UPDATE question_units SET raw_statement = \?.*answer_html = \?, updated_at = NOW\(\) WHERE id = \?/);
  assert.deepEqual(maria[0].params, ["S", "N", "C", "ans", "ans", 77]);
  assert.equal(r.cacheRefreshed, true);
  assert.deepEqual(r.problem, { problemHtml: "P", solutionHtml: "S", answerHtml: "A" });
  assert.match(calls[3], /문제 원본 편집: #5 \(question_units #77\)/);
});

test("활성 행 없음 404, legacy id 없음 409, UPDATE 미호출", async () => {
  for (const [o, status] of [[{ noRow: true }, 404], [{ legacy: null }, 409], [{ legacy: 0 }, 409]] as const) {
    const { deps, calls } = setup(o);
    await assert.rejects(saveQuestionUnit(input, deps), (e: unknown) => e instanceof QuestionUnitEditError && e.status === status);
    assert.ok(!calls.includes("update"));
  }
});

test("affectedRows 0 이면 404", async () => {
  const { deps } = setup({ affected: 0 });
  await assert.rejects(saveQuestionUnit(input, deps), (e: unknown) => (e as QuestionUnitEditError).status === 404);
});

test("sync error 는 예외 없이 kgSync.error", async () => {
  const { deps } = setup({ syncError: "boom" });
  const r = await saveQuestionUnit(input, deps);
  assert.equal(r.kgSync.error, "boom");
});

test("refreshCache 예외는 cacheRefreshed false", async () => {
  const { deps } = setup({ refreshThrows: true });
  const r = await saveQuestionUnit(input, deps);
  assert.equal(r.cacheRefreshed, false);
  assert.equal(r.ok, true);
});

test("조회: NULL 은 빈 문자열", async () => {
  const { deps } = setup();
  const r = await getQuestionUnitForProblem(5, deps);
  assert.deepEqual(r, { problemId: 5, legacyQuestionUnitId: 77, rawStatement: "st", rawNoteStatement: "", rawChoiceStatement: "c", answer: "a" });
});

// ---- legacyQuestionUnitId 모드 ----
function setupLegacy(opts: { kgIds?: number[]; affected?: number; noMariaRow?: boolean } = {}) {
  const calls: string[] = [];
  const kgIds = opts.kgIds ?? [12];
  const deps = {
    pg: {
      async query(sql: string) {
        if (sql.includes("WHERE legacy_question_unit_id = $1")) return { rows: kgIds.map((id) => ({ id })) };
        return { rows: [{ problem_html: "P", solution_html: "S", answer_html: "A" }] };
      },
    },
    async maria(sql: string, params: unknown[]) {
      if (sql.startsWith("UPDATE")) { calls.push(`update:${params[5]}`); return { rows: [], affectedRows: opts.affected ?? 1 }; }
      return { rows: opts.noMariaRow ? [] : [{ id: 77, raw_statement: "st", raw_note_statement: null, raw_choice_statement: "c", answer: "a" }], affectedRows: 0 };
    },
    async sync(_db: unknown, ids: number[]) { calls.push(`sync:${JSON.stringify(ids)}`); return { updatedIds: ids, checkedCount: ids.length }; },
    async refreshCache(c: number | null) { calls.push(`refresh:${c}`); },
    async writeLog(e: { summary: string }) { calls.push(`log:${e.summary}`); },
  };
  return { deps: deps as QuestionUnitEditDeps, calls };
}
const legacyInput = { legacyQuestionUnitId: 77, rawStatement: "S", rawNoteStatement: "N", rawChoiceStatement: "C", answer: "ans", actor: "me" };

test("legacy 저장: UPDATE → sync([12]) → refresh(null)", async () => {
  const { deps, calls } = setupLegacy();
  const r = await saveQuestionUnit(legacyInput, deps);
  assert.deepEqual(calls.slice(0, 3), ["update:77", "sync:[12]", "refresh:null"]);
  assert.equal(calls[3], "log:문제 원본 편집: question_units #77");
  assert.equal(r.problemId, 12);
  assert.deepEqual(r.problem, { problemHtml: "P", solutionHtml: "S", answerHtml: "A" });
});

test("legacy 저장: conceptId 주면 refresh(conceptId)", async () => {
  const { deps, calls } = setupLegacy();
  await saveQuestionUnit({ ...legacyInput, conceptId: 9 }, deps);
  assert.ok(calls.includes("refresh:9"));
});

test("legacy 저장: KG 문제 없으면 MariaDB 만", async () => {
  const { deps, calls } = setupLegacy({ kgIds: [] });
  const r = await saveQuestionUnit(legacyInput, deps);
  assert.ok(!calls.some((c) => c.startsWith("sync") || c.startsWith("refresh")));
  assert.equal(r.problemId, null);
  assert.deepEqual(r.kgSync, { updated: false });
  assert.equal(r.cacheRefreshed, false);
  assert.deepEqual(r.problem, { problemHtml: "", solutionHtml: "", answerHtml: "" });
});

test("legacy 저장: affectedRows 0 이면 404, 이후 미호출", async () => {
  const { deps, calls } = setupLegacy({ affected: 0 });
  await assert.rejects(saveQuestionUnit(legacyInput, deps), (e: unknown) => (e as QuestionUnitEditError).status === 404);
  assert.deepEqual(calls, ["update:77"]);
});

test("legacy 조회", async () => {
  const { deps } = setupLegacy({ kgIds: [] });
  assert.deepEqual(await getQuestionUnitForProblem({ legacyQuestionUnitId: 77 }, deps), {
    problemId: null, legacyQuestionUnitId: 77, rawStatement: "st", rawNoteStatement: "", rawChoiceStatement: "c", answer: "a",
  });
  const { deps: d2 } = setupLegacy({ noMariaRow: true });
  await assert.rejects(getQuestionUnitForProblem({ legacyQuestionUnitId: 77 }, d2), (e: unknown) => (e as QuestionUnitEditError).status === 404);
});

// ---- createQuestionUnit ----
import { createQuestionUnit } from "./questionUnitEdit.ts";

function setupCreate(opts: { kgFails?: boolean; syncError?: string } = {}) {
  const calls: string[] = [];
  const mariaSql: string[] = [];
  const pgSql: { sql: string; params: unknown[] }[] = [];
  const deps = {
    listUnits: async () => [{ unitId: "L3-MID1-01" }, { unitId: "L4-HALG-01" }, { unitId: "L3-MID1:extra" }],
    mariaPool: {
      async getConnection() {
        return {
          async query(sql: string) {
            mariaSql.push(sql);
            calls.push(`maria:${sql.split(/\s+/).slice(0, 3).join(" ")}`);
            return [sql.startsWith("INSERT INTO question_units") ? { insertId: 321 } : {}];
          },
          release() {},
        };
      },
    },
    pgPool: {
      async connect() {
        return {
          async query(sql: string, params: unknown[] = []) {
            pgSql.push({ sql, params });
            const k = sql.trim().split(/\s+/).slice(0, 3).join(" ");
            calls.push(`pg:${k}`);
            if (opts.kgFails && sql.includes("INSERT INTO kg.problems")) throw new Error("kg boom");
            if (sql.includes("INSERT INTO kg.problems")) return { rows: [{ id: 555 }] };
            if (sql.includes("MAX(display_order)")) return { rows: [{ next_order: 3 }] };
            return { rows: [] };
          },
          release() {},
        };
      },
      async query() {
        return { rows: [{ problem_html: "P", solution_html: "S", answer_html: "A" }] };
      },
    },
    async sync(_db: unknown, ids: number[]) {
      calls.push(`sync:${JSON.stringify(ids)}`);
      return { updatedIds: [555], checkedCount: 1, error: opts.syncError };
    },
    async invalidate() { calls.push("invalidate"); },
    async writeLog() { calls.push("log"); },
  };
  return { deps: deps as unknown as QuestionUnitEditDeps, calls, mariaSql, pgSql };
}
const createInput = { unitId: "L3-MID1-01", rawStatement: "<p>S</p>", rawNoteStatement: "N", rawChoiceStatement: "", answer: "3", fromLegacyQuestionUnitId: 9, actor: "me" };

test("새로 등록: INSERT 순서와 응답", async () => {
  const { deps, calls, mariaSql, pgSql } = setupCreate();
  const r = await createQuestionUnit(createInput, deps);
  assert.deepEqual(calls.filter((c) => !c.startsWith("log")), [
    "maria:BEGIN", "pg:BEGIN", "maria:INSERT INTO question_units", "pg:INSERT INTO kg.problems",
    "pg:SELECT COALESCE(MAX(display_order), 0)::int", "pg:INSERT INTO kg.problem_unit_edges", "maria:COMMIT", "pg:COMMIT",
    "sync:[555]", "invalidate",
  ].map((c) => (c.startsWith("pg:SELECT") ? calls.find((x) => x.startsWith("pg:SELECT")) as string : c)));
  assert.ok(!mariaSql.some((s) => s.includes("math_chapter_question_units")));
  const edge = pgSql.find((q) => q.sql.includes("INSERT INTO kg.problem_unit_edges"));
  assert.deepEqual(edge?.params, [555, "L3-MID1-01", 3, "human:me"]);
  assert.equal(r.problemId, 555);
  assert.equal(r.legacyQuestionUnitId, 321);
  assert.deepEqual(r.problem, { problemHtml: "P", solutionHtml: "S", answerHtml: "A" });
  assert.equal(r.cacheRefreshed, true);
});

test("새로 등록: 고등 단원은 chapter 연결 INSERT", async () => {
  const { deps, mariaSql } = setupCreate();
  await createQuestionUnit({ ...createInput, unitId: "L4-HALG-01" }, deps);
  const { mariaChapterOf } = await import("./mariaUnitMapping.ts");
  assert.equal(mariaSql.some((s) => s.includes("math_chapter_question_units")), !!mariaChapterOf("L4-HALG-01"));
});

test("새로 등록: extra·없는 단원·빈 본문은 400, INSERT 없음", async () => {
  for (const inp of [{ ...createInput, unitId: "L3-MID1:extra" }, { ...createInput, unitId: "L3-MID9-99" }, { ...createInput, rawStatement: "  " }]) {
    const { deps, calls } = setupCreate();
    await assert.rejects(createQuestionUnit(inp, deps), (e: unknown) => e instanceof QuestionUnitEditError && e.status === 400);
    assert.equal(calls.length, 0);
  }
});

test("새로 등록: kg INSERT 실패면 양쪽 ROLLBACK, sync·invalidate 없음", async () => {
  const { deps, calls } = setupCreate({ kgFails: true });
  await assert.rejects(createQuestionUnit(createInput, deps), /kg boom/);
  assert.ok(calls.includes("maria:ROLLBACK") && calls.includes("pg:ROLLBACK"));
  assert.ok(!calls.some((c) => c.startsWith("sync") || c === "invalidate"));
});

test("새로 등록: sync error 는 200 + kgSync.error", async () => {
  const { deps } = setupCreate({ syncError: "bad" });
  const r = await createQuestionUnit(createInput, deps);
  assert.equal(r.ok, true);
  assert.equal(r.kgSync.error, "bad");
});
