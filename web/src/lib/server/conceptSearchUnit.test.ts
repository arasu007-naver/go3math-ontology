import assert from "node:assert/strict";
import { test } from "node:test";
import { unitNameField } from "./conceptSearchUnit.ts";

test("단원 이름이 있으면 unitName을 넣는다", () => {
  assert.deepEqual(unitNameField("이차함수"), { unitName: "이차함수" });
});

test("값이 없으면 필드를 생략한다", () => {
  assert.deepEqual(unitNameField(null), {});
  assert.deepEqual(unitNameField(undefined), {});
  assert.deepEqual(unitNameField(""), {});
  assert.ok(!("unitName" in unitNameField(null)));
});
