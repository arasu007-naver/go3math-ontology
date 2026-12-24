import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { composeCarousel, composeSlide, slideHeightFor } from "./image.ts";
import { slideSummary } from "./labels.ts";
import { readFileSync } from "node:fs";

const png = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 3, background: { r: 200, g: 0, b: 0 } } }).png().toBuffer();
const raw = async (b: Uint8Array) => (await sharp(b).raw().toBuffer({ resolveWithObject: true })).data;
const white = (d: Buffer, w: number, x: number, y: number) => d[(y * w + x) * 3 + 1] >= 250;

test("4:5 패널 → 1350, 좌우 끝까지 패널", async () => {
  assert.equal(slideHeightFor([[{ w: 800, h: 1000 }]]), 1350);
  const out = await composeSlide([await png(800, 1000)], 1350);
  assert.deepEqual([...out.slice(0, 3)], [0xff, 0xd8, 0xff]);
  const m = await sharp(out).metadata();
  assert.equal(m.width, 1080); assert.equal(m.height, 1350);
  const d = await raw(out);
  assert.ok(!white(d, 1080, 5, 675) && !white(d, 1080, 1074, 675));
});
test("800x600 단독 → 높이 810, 좌우 여백 없음", async () => {
  const h = slideHeightFor([[{ w: 800, h: 600 }]]);
  assert.ok(Math.abs(h - 810) <= 1);
  const out = await composeSlide([await png(800, 600)], h);
  const m = await sharp(out).metadata();
  assert.equal(m.height, h);
  const d = await raw(out);
  for (const x of [0, 1, 2, 1077, 1078, 1079]) assert.ok(!white(d, 1080, x, Math.floor(h / 2)));
});
test("서로 다른 비율 캐러셀은 같은 높이", async () => {
  const h = slideHeightFor([[{ w: 800, h: 1000 }], [{ w: 800, h: 600 }]]);
  assert.equal(h, 1350);
  const out = await composeSlide([await png(800, 600)], h);
  const m = await sharp(out).metadata();
  assert.equal(m.width, 1080); assert.equal(m.height, 1350);
  const d = await raw(out);
  assert.ok(!white(d, 1080, 0, 675) && !white(d, 1080, 1079, 675) && white(d, 1080, 540, 5));
});
test("넓은 패널도 566 미만이 되지 않음", () => {
  assert.equal(slideHeightFor([[{ w: 1910, h: 1000 }]]), 566);
});
test("세로로 긴 그림도 잘리지 않고 결정적", async () => {
  const p = await png(800, 2000);
  const a = await composeSlide([p], 1350);
  const b = await composeSlide([p], 1350);
  assert.deepEqual(Buffer.from(a), Buffer.from(b));
  const m = await sharp(a).metadata();
  assert.equal(m.height, 1350);
  const d = await raw(a);
  assert.ok(d[(5 * 1080 + 540) * 3 + 1] < 80 && d[(1344 * 1080 + 540) * 3 + 1] < 80);
});
test("여러 패널 쌓기", async () => {
  const out = await composeSlide([await png(800, 600), await png(800, 600)], 1350);
  assert.equal((await sharp(out).metadata()).height, 1350);
});
test("쌓은 높이가 slideH 이하이면 가운데 배치, 높이는 slideH", async () => {
  const out = await composeSlide([await png(800, 400), await png(800, 400)], 1350);
  const m = await sharp(out).metadata();
  assert.equal(m.height, 1350);
  const d = await raw(out);
  assert.ok(!white(d, 1080, 0, 675) && white(d, 1080, 540, 5));
});
test("쌓은 높이가 slideH 를 넘으면 contain 으로 줄이고 높이는 slideH", async () => {
  const out = await composeSlide([await png(800, 1000), await png(800, 1000)], 1350);
  const m = await sharp(out).metadata();
  assert.equal(m.width, 1080); assert.equal(m.height, 1350);
  const d = await raw(out);
  assert.ok(!white(d, 1080, 540, 5) && !white(d, 1080, 540, 1344));
});
test("composeCarousel: 비율이 다른 3장도 모두 같은 크기", async () => {
  const { height, jpgs } = await composeCarousel([[await png(800, 1000)], [await png(800, 600)], [await png(1910, 1000)]]);
  assert.equal(height, 1350);
  assert.equal(jpgs.length, 3);
  for (const j of jpgs) {
    const m = await sharp(j).metadata();
    assert.equal(m.width, 1080); assert.equal(m.height, 1350);
  }
});
test("runPost 는 composeCarousel 로 합성한다", () => {
  const src = readFileSync(new URL("../server/instagramService.ts", import.meta.url), "utf8");
  assert.match(src, /composeCarousel\(all\)/);
  assert.doesNotMatch(src, /composeSlide\(/);
});
test("확인 창 문구: 흰 여백 없음, 좌우 여백 없음 표시", () => {
  const t = slideSummary(3, 3);
  assert.ok(t.includes("좌우 여백 없음") && !t.includes("흰 여백"));
  const btn = readFileSync(new URL("../../components/instagram/InstagramPublishButton.tsx", import.meta.url), "utf8");
  assert.ok(btn.includes("slideSummary(") && !btn.includes("흰 여백"));
});
