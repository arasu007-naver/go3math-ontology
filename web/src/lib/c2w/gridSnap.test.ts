import assert from "node:assert/strict";
import { test } from "node:test";
import { GRID, snapPos } from "./gridSnap.ts";

test("일반 객체: left/top 을 24 배수로", () => {
  assert.equal(GRID, 24);
  assert.deepEqual(snapPos({ left: 37, top: 11 }), { left: 48, top: 0 });
});
test("칠판 글: 글 시작 좌표(left+dx*sx)가 24 배수", () => {
  const r = snapPos({ left: 37, top: 11 }, { dx: 5, dy: 3, sx: 2, sy: 1 });
  assert.equal((r.left + 10) % 24, 0);
  assert.equal((r.top + 3) % 24, 0);
  assert.deepEqual(r, { left: 38, top: 21 });
});
