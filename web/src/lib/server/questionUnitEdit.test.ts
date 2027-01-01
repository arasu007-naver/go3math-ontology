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
