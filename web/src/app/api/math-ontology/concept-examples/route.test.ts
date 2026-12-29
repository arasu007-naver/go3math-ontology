import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "./route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});

function req(body: unknown) {
  return new Request("http://localhost/api/math-ontology/concept-examples", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("세션이 없으면 401", async () => {
  const res = await POST(req({ conceptId: 1, problemIds: [1] }));
  assert.equal(res.status, 401);
});

const bad: [string, unknown][] = [
  ["problemIds 빈 배열", { conceptId: 1, problemIds: [] }],
  ["problemIds 비정수", { conceptId: 1, problemIds: [1.5] }],
  ["problemIds 문자열", { conceptId: 1, problemIds: ["a"] }],
  ["problemIds 201개", { conceptId: 1, problemIds: Array.from({ length: 201 }, (_, i) => i + 1) }],
  ["conceptId 0", { conceptId: 0, problemIds: [1] }],
  ["conceptId 음수", { conceptId: -3, problemIds: [1] }],
  ["본문이 JSON이 아님", "not json"],
];
for (const [name, body] of bad) {
  test(`잘못된 본문(${name})은 400 {error, issues}`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
    const res = await POST(req(body));
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(typeof json.error, "string");
    assert.ok(Array.isArray(json.issues));
  });
}
