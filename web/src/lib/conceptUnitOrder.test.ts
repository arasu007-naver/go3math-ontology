import assert from "node:assert/strict";
import { test } from "node:test";
import { applySavedOrder, swapWithUpper } from "./conceptUnitOrder.ts";

const c = (...ids: number[]) => ids.map((id) => ({ id }));
const ids = (list: { id: number }[]) => list.map((x) => x.id);

test("저장한 순서를 적용하고, 빠진 개념은 무시한다", () => {
  assert.deepEqual(ids(applySavedOrder(c(1, 2, 3), [])), [1, 2, 3]);
  assert.deepEqual(ids(applySavedOrder(c(1, 2, 3), [3, 1, 2])), [3, 1, 2]);
  assert.deepEqual(ids(applySavedOrder(c(1, 3), [3, 9, 1, 3])), [3, 1]);
});

test("저장한 뒤 들어온 개념은 기본 순서의 앞 개념 뒤에 놓는다", () => {
  assert.deepEqual(ids(applySavedOrder(c(1, 2, 4, 5, 3), [3, 2, 1])), [3, 2, 4, 5, 1]);
  assert.deepEqual(ids(applySavedOrder(c(9, 1, 2), [2, 1])), [9, 2, 1]);
});

test("앞에 있는 개념과만 자리를 바꾼다", () => {
  assert.deepEqual(swapWithUpper([1, 2, 3], 3, 2), [1, 3, 2]);
  assert.deepEqual(swapWithUpper([1, 2, 3], 3, 1), [3, 2, 1], "필터로 가려진 개념은 제자리");
  assert.equal(swapWithUpper([1, 2, 3], 1, 2), null);
  assert.equal(swapWithUpper([1, 2, 3], 1, 1), null);
  assert.equal(swapWithUpper([1, 2, 3], 9, 1), null);
});
