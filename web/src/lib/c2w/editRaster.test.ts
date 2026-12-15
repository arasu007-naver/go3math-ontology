import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { EDIT_LIMITS, boardBackgroundPng, checkUploadPng, formulaImages, jsonTooBig, placeEditBubble, snapshotPanel } from "./editRaster.ts";
import type { PanelLayer } from "./layout.ts";

const solid = async (w: number, h: number, color = "#3366cc", format: "png" | "jpeg" = "png") =>
  new Uint8Array(await sharp({ create: { width: w, height: h, channels: 3, background: color } })[format]().toBuffer());

const pixel = async (png: Uint8Array, x: number, y: number) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * 4;
  return [data[i], data[i + 1], data[i + 2], data[i + 3]];
};

test("checkUploadPng: PNG 아님·폭 다름·높이 범위 밖·크기 초과는 오류, 정상은 높이", async () => {
  assert.match((await checkUploadPng(await solid(800, 600, "#fff", "jpeg"), 800) as { error: string }).error, /PNG/);
  assert.match((await checkUploadPng(await solid(801, 600), 800) as { error: string }).error, /폭/);
  assert.match((await checkUploadPng(await solid(800, 150), 800) as { error: string }).error, /높이/);
  assert.match((await checkUploadPng(await solid(800, 2100), 800) as { error: string }).error, /높이/);
  const big = new Uint8Array(EDIT_LIMITS.maxBytes + 1);
  big.set(await solid(800, 600));
  assert.match((await checkUploadPng(big, 800) as { error: string }).error, /MB/);
  assert.match((await checkUploadPng(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2]), 800) as { error: string }).error, /PNG/);
  assert.deepEqual(await checkUploadPng(await solid(800, 600), 800), { height: 600 });
});

test("placeEditBubble: 글을 상자 폭으로 줄바꿈하고 수식을 뽑는다, 넘치면 상자를 키운다", () => {
  const b = placeEditBubble({ speaker: "t", kind: "speech", text: "근의 공식은 $x=\\frac{-b}{2a}$ 입니다", rect: { x: 10, y: 20, w: 200, h: 40 } });
  assert.deepEqual(b.latex, ["x=\\frac{-b}{2a}"]);
  assert.ok(b.lines.length >= 2);
  assert.ok(b.fontSize <= 28 && b.fontSize >= 22);
  assert.ok(b.rect.h >= 40);
  assert.equal(b.rect.w, 200);
});

test("boardBackgroundPng: 웹툰 폭·요청 높이의 칠판(가운데는 칠판 초록, 테두리는 나무)", async () => {
  const png = await boardBackgroundPng(800, 600);
  const m = await sharp(png).metadata();
  assert.deepEqual([m.width, m.height], [800, 600]);
  assert.deepEqual((await pixel(png, 400, 300)).slice(0, 3), [0x1f, 0x3a, 0x2c]);
  assert.deepEqual((await pixel(png, 2, 300)).slice(0, 3), [0x6b, 0x44, 0x23]);
});

test("jsonTooBig: 편집기 JSON 이 상한을 넘으면 알기 쉬운 오류", () => {
  assert.equal(jsonTooBig({ objects: [] }, "캔버스"), null);
  assert.equal(jsonTooBig(undefined, "캔버스"), null);
  assert.match(jsonTooBig({ s: "x".repeat(EDIT_LIMITS.maxJsonChars) }, "캔버스")!, /캔버스.*MB/);
});

// 위 100px 빨강, 나머지 파랑인 편집기 스냅숏
const banded = async (w: number, h: number) =>
  new Uint8Array(await sharp({ create: { width: w, height: h, channels: 3, background: "#2244cc" } })
    .composite([{ input: await sharp({ create: { width: w, height: 100, channels: 3, background: "#dd2222" } }).png().toBuffer(), top: 0, left: 0 }]).png().toBuffer());
const baseLayer = (bubbles: PanelLayer["bubbles"] = []): PanelLayer => ({ panelId: "p", episodeNo: 1, width: 800, height: 600, top: 0, bubbles, formulas: [], altText: "" });
const placed = (y: number, text: string): PanelLayer["bubbles"][number] => ({ speaker: "t", kind: "speech", text, latex: [], rect: { x: 40, y, w: 300, h: 90 }, lines: [text], fontSize: 28 });

test("snapshotPanel: 편집기 스냅숏을 그대로 잘라 패널 그림으로(다시 굽지 않음)", async () => {
  const r = await snapshotPanel({ png: await banded(800, 600), base: baseLayer(), bubbles: null, crop: { top: 100, bottom: 50 } });
  assert.equal(r.height, 450);
  const m = await sharp(r.png).metadata();
  assert.deepEqual([m.width, m.height], [800, 450]);
  const p = await pixel(r.png, 10, 5); // 빨간 띠는 잘려 나가고 파랑부터
  assert.ok(p[2] > 150 && p[0] < 80, `top ${p}`);
});

test("snapshotPanel: 스냅숏이 PNG 가 아니거나 패널 크기와 다르거나 잘라낸 뒤 너무 낮으면 오류", async () => {
  await assert.rejects(snapshotPanel({ png: await solid(800, 600, "#fff", "jpeg"), base: baseLayer(), bubbles: null, crop: { top: 0, bottom: 0 } }), /PNG/);
  await assert.rejects(snapshotPanel({ png: await solid(800, 500), base: baseLayer(), bubbles: null, crop: { top: 0, bottom: 0 } }), /800×600/);
  await assert.rejects(snapshotPanel({ png: await solid(800, 600), base: baseLayer(), bubbles: null, crop: { top: 300, bottom: 150 } }), /200px/);
});

test("snapshotPanel: 텍스트 층 — 편집기 말풍선(있으면) 또는 기존 층을 잘라내기에 맞춰 옮기고, 잘림선에 걸친 것은 뺀다", async () => {
  const bubbles = [{ speaker: "t", kind: "speech" as const, text: "안쪽", rect: { x: 40, y: 200, w: 300, h: 90 } }, { speaker: "t", kind: "speech" as const, text: "걸침", rect: { x: 40, y: 480, w: 300, h: 90 } }];
  const a = await snapshotPanel({ png: await solid(800, 600), base: baseLayer([placed(50, "옛 말풍선")]), bubbles, crop: { top: 100, bottom: 100 } });
  assert.deepEqual(a.layer.bubbles.map((b) => [b.text, b.rect.y]), [["안쪽", 100]]);
  assert.equal(a.layer.height, 400);
  const b = await snapshotPanel({ png: await solid(800, 600), base: baseLayer([placed(150, "구운 말풍선"), placed(20, "위 걸침")]), bubbles: null, crop: { top: 50, bottom: 0 } });
  assert.deepEqual(b.layer.bubbles.map((x) => [x.text, x.rect.y]), [["구운 말풍선", 100]]);
});

test("formulaImages: 텍스트 층 수식을 서버와 같은 상자(흰 바탕·테두리) PNG 로, 말풍선과 겹치지 않는 자리에", async () => {
  const layer = { ...baseLayer([placed(250, "말풍선")]), formulas: [{ latex: "n = 1,\\ 2,\\ \\cdots", x: 200, y: 290 }] };
  const [f] = await formulaImages(layer);
  assert.equal(f.latex, "n = 1,\\ 2,\\ \\cdots");
  const m = await sharp(f.png).metadata();
  assert.deepEqual([m.width, m.height], [f.w, f.h]);
  assert.ok(f.w > 40 && f.h > 30);
  const overlaps = f.y < 250 + 90 && f.y + f.h > 250 && f.x < 40 + 300 && f.x + f.w > 40;
  assert.ok(!overlaps, `formula ${JSON.stringify([f.x, f.y, f.w, f.h])}`);
  const corner = await pixel(f.png, Math.round(f.w / 2), 3); // 상자 안쪽 위는 흰 바탕
  assert.ok(corner[0] > 200 && corner[3] > 200, `${corner}`);
});

test("snapshotPanel: 편집기 수식(있으면)을 텍스트 층에 넣고 잘라내기에 맞춰 옮긴다", async () => {
  const r = await snapshotPanel({ png: await solid(800, 600), base: { ...baseLayer(), formulas: [{ latex: "옛", x: 100, y: 100 }] }, bubbles: [], formulas: [{ latex: "x^2", x: 400, y: 300 }], crop: { top: 100, bottom: 0 } });
  assert.deepEqual(r.layer.formulas, [{ latex: "x^2", x: 400, y: 200 }]);
});
