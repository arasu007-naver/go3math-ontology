// 실행: npm run test:l2o
import { test } from "node:test";
import assert from "node:assert/strict";
import { planBind } from "./bind.ts";

test("planBind: 묶음 멤버를 모두 체크하면 그 묶음 그대로", () => {
  assert.deepEqual(planBind([1, 2], new Map([[10, [1, 2]]])), [{ groupId: 10, legacyIds: [1, 2], whole: true }]);
});

test("planBind: 일부만 체크하면 whole=false, 중복 id 는 한 번", () => {
  assert.deepEqual(
    planBind([3, 3, 5], new Map([[20, [3, 4]], [30, [5]]])),
    [
      { groupId: 20, legacyIds: [3], whole: false },
      { groupId: 30, legacyIds: [5], whole: true },
    ]
  );
});

test("planBind: 그룹 없는 id 는 groupId null", () => {
  assert.deepEqual(planBind([7], new Map()), [{ groupId: null, legacyIds: [7], whole: false }]);
});
