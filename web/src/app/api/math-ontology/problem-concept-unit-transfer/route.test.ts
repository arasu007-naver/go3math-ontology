import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "./route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});

function req(body: unknown) {
  return new Request("http://localhost/api/math-ontology/problem-concept-unit-transfer", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

test("세션이 없으면 401", async () => {
  const res = await POST(req({ problemId: 1, fromConceptId: 2, toUnitId: "L4-H1" }));
  assert.equal(res.status, 401);
});

test("problemId가 없으면 400과 error", async () => {
  g.__testSession = { user: { id: "u", email: "a@b.c", name: "n" } };
  const res = await POST(req({ fromConceptId: 2, toUnitId: "L4-H1" }));
  assert.equal(res.status, 400);
  const body = (await res.json()) as { error?: string };
  assert.ok(body.error);
});
