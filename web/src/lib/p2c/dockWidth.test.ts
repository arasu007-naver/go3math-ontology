import { test } from "node:test";
import assert from "node:assert/strict";
import { clampDockWidth } from "./dockWidth.ts";

test("clampDockWidth", () => {
  assert.equal(clampDockWidth(384, 1920), 384);
  assert.equal(clampDockWidth(100, 1920), 320);
  assert.equal(clampDockWidth(5000, 1920), 960);
  assert.equal(clampDockWidth(900, 1000), 800);
  assert.equal(clampDockWidth(500, 300), 320);
  assert.equal(clampDockWidth(NaN, 1920), 384);
});
