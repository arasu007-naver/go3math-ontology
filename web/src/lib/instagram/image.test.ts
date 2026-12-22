import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { composeSlide } from "./image.ts";

const png = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 3, background: { r: 200, g: 0, b: 0 } } }).png().toBuffer();
test("800x600 → 1080x1350 JPEG, 흰 모서리", async () => {
  const out = await composeSlide([await png(800, 600)]);
  assert.deepEqual([...out.slice(0, 3)], [0xff, 0xd8, 0xff]);
  assert.ok(out.length <= 8 * 1024 * 1024);
  const m = await sharp(out).metadata();
  assert.equal(m.width, 1080); assert.equal(m.height, 1350);
  const { data } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
  const i = (5 * 1080 + 5) * 3;
  assert.ok(data[i] >= 250 && data[i + 1] >= 250 && data[i + 2] >= 250);
});
test("세로로 긴 그림도 잘리지 않고 결정적", async () => {
  const p = await png(800, 2000);
  const a = await composeSlide([p]);
  const b = await composeSlide([p]);
  assert.deepEqual(Buffer.from(a), Buffer.from(b));
  const m = await sharp(a).metadata();
  assert.equal(m.height, 1350);
  const { data } = await sharp(a).raw().toBuffer({ resolveWithObject: true });
  const g = (x: number, y: number) => data[(y * 1080 + x) * 3 + 1];
  assert.ok(g(540, 45) < 80 && g(540, 1304) < 80); // 위·아래 끝까지 그림(빨강)이 들어감
});
test("여러 패널 쌓기", async () => {
  const out = await composeSlide([await png(800, 600), await png(800, 600)]);
  assert.equal((await sharp(out).metadata()).height, 1350);
});
