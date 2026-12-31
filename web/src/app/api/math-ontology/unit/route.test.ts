import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { PATCH } from "./route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});

function req(body: unknown) {
  return new Request("http://localhost/api/math-ontology/unit", {
    method: "PATCH",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("세션이 없으면 401", async () => {
  const res = await PATCH(req({ unitId: "L3-MID3-03", name: "곱셈공식과 인수분해" }));
  assert.equal(res.status, 401);
});

const bad: [string, unknown][] = [
  ["unitId 빈 문자열", { unitId: "", name: "곱셈공식과 인수분해" }],
  ["name 빈 문자열", { unitId: "L3-MID3-03", name: "   " }],
  ["name 128자 초과", { unitId: "L3-MID3-03", name: "가".repeat(128) }],
  ["JSON 아님", "not json"],
];

for (const [label, body] of bad) {
  test(`잘못된 본문(${label})은 400 {error, issues}`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "n" } };
    const res = await PATCH(req(body));
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(typeof json.error, "string");
    assert.ok(Array.isArray(json.issues));
  });
}
