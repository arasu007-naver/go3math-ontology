import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GET, PUT } from "./route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});
const put = (body: unknown) =>
  new Request("http://localhost/api/math-ontology/question-unit", { method: "PUT", body: JSON.stringify(body) });
const ok = { problemId: 1, rawStatement: "a", rawNoteStatement: "", rawChoiceStatement: "", answer: "" };

test("세션이 없으면 401", async () => {
  assert.equal((await PUT(put(ok))).status, 401);
  assert.equal((await GET(new Request("http://localhost/x?problemId=1"))).status, 401);
});

for (const [name, body] of [
  ["rawStatement 공백", { ...ok, rawStatement: "   " }],
  ["problemId 비정수", { ...ok, problemId: 1.5 }],
  ["answer 너무 김", { ...ok, answer: "x".repeat(2001) }],
] as [string, unknown][]) {
  test(`PUT 잘못된 본문(${name})은 400`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
    const res = await PUT(put(body));
    assert.equal(res.status, 400);
    assert.ok(Array.isArray((await res.json()).issues));
  });
}

test("GET problemId 가 잘못되면 400", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
  assert.equal((await GET(new Request("http://localhost/x?problemId=abc"))).status, 400);
});

test("problemId/legacyQuestionUnitId 둘 다 또는 둘 다 없으면 400", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
  for (const q of ["", "?problemId=1&legacyQuestionUnitId=2"]) {
    const res = await GET(new Request(`http://localhost/x${q}`));
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, "problemId 또는 legacyQuestionUnitId 중 하나를 보내세요.");
  }
  assert.equal((await GET(new Request("http://localhost/x?legacyQuestionUnitId=abc"))).status, 400);
  const { problemId: _p, ...noId } = ok;
  assert.equal((await PUT(put(noId))).status, 400);
  const both = await PUT(put({ ...ok, legacyQuestionUnitId: 2 }));
  assert.equal(both.status, 400);
  assert.equal((await both.json()).error, "problemId 또는 legacyQuestionUnitId 중 하나를 보내세요.");
});

import { POST } from "./route.ts";
const post = (body: unknown) =>
  new Request("http://localhost/api/math-ontology/question-unit", { method: "POST", body: JSON.stringify(body) });
const createOk = { unitId: "L3-MID1-01", rawStatement: "a", rawNoteStatement: "", rawChoiceStatement: "", answer: "" };

test("POST 세션이 없으면 401", async () => {
  assert.equal((await POST(post(createOk))).status, 401);
});

for (const [name, body] of [
  ["rawStatement 공백", { ...createOk, rawStatement: "  " }],
  ["unitId 없음", { ...createOk, unitId: undefined }],
] as [string, unknown][]) {
  test(`POST 잘못된 본문(${name})은 400`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
    const res = await POST(post(body));
    assert.equal(res.status, 400);
    assert.ok(Array.isArray((await res.json()).issues));
  });
}
