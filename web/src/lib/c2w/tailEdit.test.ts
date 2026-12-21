import { test } from "node:test";
import assert from "node:assert/strict";
import { snapBase, tailDir, tailFromHandles, tailPoints, withTailDir } from "./tailEdit.ts";

const rect = { x: 100, y: 100, w: 300, h: 80 };
const t = { side: "bottom" as const, at: 0.3, dx: -24, dy: 30 };

test("tailPoints: 밑동은 변 위, 끝은 dx·dy 만큼", () => {
  assert.deepEqual(tailPoints(rect, t), { base: { x: 190, y: 180 }, tip: { x: 166, y: 210 } });
  assert.deepEqual(tailPoints(rect, { ...t, side: "top" }).tip, { x: 166, y: 70 });
  assert.equal(tailPoints(rect, { ...t, at: 0 }).base.x, 114);
  assert.equal(tailPoints(rect, { ...t, at: 1 }).base.x, 386);
});

test("snapBase: 가까운 변에 붙고 x 는 제한", () => {
  assert.deepEqual(snapBase(rect, { x: 50, y: 110 }), { side: "top", x: 114, y: 100 });
  assert.deepEqual(snapBase(rect, { x: 999, y: 170 }), { side: "bottom", x: 386, y: 180 });
});

test("tailFromHandles: 아래→위 이동, 안쪽으로 끌면 dy 최소 8", () => {
  const n = tailFromHandles(rect, { x: 250, y: 100 }, { x: 300, y: 60 });
  assert.deepEqual(n, { side: "top", at: 0.5, dx: 50, dy: 40 });
  assert.equal(tailFromHandles(rect, { x: 250, y: 180 }, { x: 250, y: 150 }).dy, 8);
  assert.equal(tailFromHandles(rect, { x: 250, y: 180 }, { x: 250, y: 900 }).dy, 400);
});

test("꼬리 방향: dx 부호만 뒤집고 길이는 유지, 0 이면 24", () => {
  assert.equal(tailDir(t), "left");
  assert.equal(tailDir({ ...t, dx: 0 }), "left");
  assert.deepEqual(withTailDir(t, "right"), { ...t, dx: 24 });
  assert.equal(withTailDir({ ...t, dx: 60 }, "left").dx, -60);
  assert.equal(withTailDir({ ...t, dx: 0 }, "right").dx, 24);
});
