import test from "node:test";
import assert from "node:assert/strict";
import { filterConceptsByOwner, togglePicked } from "./conceptExamples.ts";

const cs = [{ exampleCount: 0 }, { exampleCount: 2 }];

test("filterConceptsByOwner", () => {
  assert.equal(filterConceptsByOwner(cs, "all").length, 2);
  assert.deepEqual(filterConceptsByOwner(cs, "with"), [{ exampleCount: 2 }]);
  assert.deepEqual(filterConceptsByOwner(cs, "without"), [{ exampleCount: 0 }]);
});

test("togglePicked: 추가·중복 방지·빼기는 개념별", () => {
  const p = { id: 1 };
  let m = togglePicked<{ id: number }>({}, 10, p, "add");
  m = togglePicked(m, 10, p, "add");
  assert.equal(m[10].length, 1);
  assert.equal((m[11] ?? []).length, 0);
  m = togglePicked(m, 10, p, "remove");
  assert.equal(m[10].length, 0);
});
