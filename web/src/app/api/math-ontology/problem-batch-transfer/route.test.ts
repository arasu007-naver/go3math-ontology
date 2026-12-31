import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "./route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});

function req(body: unknown) {
  return new Request("http://localhost/api/math-ontology/problem-batch-transfer", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("세션이 없으면 401", async () => {
  const res = await POST(
    req({
      exampleProblemIds: [1],
      fromConceptId: 2,
      target: { kind: "concept", conceptId: 3 },
    })
  );
  assert.equal(res.status, 401);
});

const bad: [string, unknown][] = [
  ["예제·후보 모두 빈 배열", { exampleProblemIds: [], candidateProblemIds: [], target: { kind: "concept", conceptId: 3 } }],
  ["예제·후보 모두 누락", { target: { kind: "concept", conceptId: 3 } }],
  ["음수 문제 ID", { exampleProblemIds: [-1], fromConceptId: 2, target: { kind: "concept", conceptId: 3 } }],
  [
    "합계 201개 초과",
    {
      exampleProblemIds: Array.from({ length: 101 }, (_, i) => i + 1),
      candidateProblemIds: Array.from({ length: 100 }, (_, i) => i + 200),
      fromConceptId: 2,
      target: { kind: "concept", conceptId: 3 },
    },
  ],
  ["잘못된 target kind", { exampleProblemIds: [1], target: { kind: "other", id: 3 } }],
  ["대상 conceptId 0", { exampleProblemIds: [1], target: { kind: "concept", conceptId: 0 } }],
  ["대상 unitId 빈 문자열", { candidateProblemIds: [1], target: { kind: "unit", unitId: "" } }],
  ["JSON 아님", "not json"],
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
