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
