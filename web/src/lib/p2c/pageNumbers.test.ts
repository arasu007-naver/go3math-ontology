import { test } from "node:test";
import assert from "node:assert/strict";
import { pageNumbers } from "./pageNumbers.ts";

test("7쪽 이하는 모두 보인다", () => {
  assert.deepEqual(pageNumbers(1, 1), [1]);
  assert.deepEqual(pageNumbers(3, 7), [1, 2, 3, 4, 5, 6, 7]);
});
test("7쪽 초과는 1·마지막·현재±2와 …", () => {
  assert.deepEqual(pageNumbers(1, 10), [1, 2, 3, "…", 10]);
  assert.deepEqual(pageNumbers(5, 10), [1, "…", 3, 4, 5, 6, 7, "…", 10]);
  assert.deepEqual(pageNumbers(10, 10), [1, "…", 8, 9, 10]);
  assert.deepEqual(pageNumbers(4, 10), [1, 2, 3, 4, 5, 6, "…", 10]);
});
