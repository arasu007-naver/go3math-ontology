import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { EDIT_LIMITS, boardBackgroundPng, checkUploadPng, jsonTooBig, placeEditBubble, rebakePanel } from "./editRaster.ts";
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

test("rebakePanel: 원본 + 새 말풍선 → 덧그림 → 위·아래 잘라내기, 층도 함께 옮긴다", async () => {
  const base: PanelLayer = { panelId: "e1p01", episodeNo: 1, width: 800, height: 600, top: 0, bubbles: [], formulas: [], altText: "원래 설명" };
  const overlay = new Uint8Array(await sharp({ create: { width: 800, height: 600, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: await sharp({ create: { width: 10, height: 10, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 1 } } }).png().toBuffer(), left: 400, top: 350 }])
    .png().toBuffer());
  const r = await rebakePanel({ raw: await solid(1024, 768), base, bubbles: [{ speaker: "t", kind: "speech", text: "고친 대사", rect: { x: 40, y: 300, w: 300, h: 80 } }], overlay, crop: { top: 100, bottom: 100 } });
  assert.equal(r.height, 400);
  const m = await sharp(r.png).metadata();
  assert.deepEqual([m.width, m.height], [800, 400]);
  const red = await pixel(r.png, 405, 255);
  assert.ok(red[0] > 200 && red[1] < 50 && red[2] < 50, `red ${red}`);
  const blue = await pixel(r.png, 700, 20);
  assert.ok(blue[2] > 150 && blue[0] < 100, `blue ${blue}`);
  assert.equal(r.layer.height, 400);
  assert.equal(r.layer.altText, "원래 설명");
  assert.equal(r.layer.bubbles.length, 1);
  assert.equal(r.layer.bubbles[0].rect.y, 200);
  assert.equal(r.layer.bubbles[0].text, "고친 대사");
  // 말풍선이 그림에 구워졌는지: 말풍선 안쪽은 흰색
  const white = await pixel(r.png, 60, 240);
  assert.ok(white.slice(0, 3).every((v) => v > 230), `white ${white}`);
});

test("rebakePanel: 덧그림 크기가 다르거나 잘라낸 뒤 너무 낮으면 오류, 원본 없으면 기존 그림 위에 덧그림만", async () => {
  const base: PanelLayer = { panelId: "p", episodeNo: 1, width: 800, height: 600, top: 0, bubbles: [], formulas: [], altText: "" };
  await assert.rejects(rebakePanel({ raw: await solid(800, 600), base, bubbles: [], overlay: await solid(800, 500), crop: { top: 0, bottom: 0 } }), /덧그림/);
  await assert.rejects(rebakePanel({ raw: await solid(800, 600), base, bubbles: [], overlay: null, crop: { top: 300, bottom: 200 } }), /잘라/);
  const r = await rebakePanel({ raw: null, composed: await solid(800, 600, "#00ff00"), base, bubbles: [], overlay: null, crop: { top: 0, bottom: 100 } });
  assert.equal(r.height, 500);
  assert.deepEqual((await pixel(r.png, 10, 10)).slice(0, 3), [0, 255, 0]);
});

test("boardBackgroundPng: 웹툰 폭·요청 높이의 칠판(가운데는 칠판 초록, 테두리는 나무)", async () => {
  const png = await boardBackgroundPng(800, 600);
  const m = await sharp(png).metadata();
  assert.deepEqual([m.width, m.height], [800, 600]);
  assert.deepEqual((await pixel(png, 400, 300)).slice(0, 3), [0x1f, 0x3a, 0x2c]);
  assert.deepEqual((await pixel(png, 2, 300)).slice(0, 3), [0x6b, 0x44, 0x23]);
});

test("rebakePanel: 잘라낼 영역에 걸친 말풍선은 남는 영역 안으로 옮겨 굽는다(그림과 텍스트 층이 같은 자리)", async () => {
  const base: PanelLayer = { panelId: "p", episodeNo: 1, width: 800, height: 600, top: 0, bubbles: [], formulas: [], altText: "" };
  const r = await rebakePanel({ raw: await solid(800, 600), base, bubbles: [{ speaker: "t", kind: "speech", text: "아래에 걸친 말", rect: { x: 40, y: 450, w: 300, h: 90 } }], overlay: null, crop: { top: 0, bottom: 100 } });
  assert.equal(r.height, 500);
  assert.equal(r.layer.bubbles[0].rect.y, 410);
  const inside = await pixel(r.png, 60, 425); // 옮긴 말풍선(410~500) 안쪽은 흰색(원래 자리 450~ 에는 없는 곳)
  assert.ok(inside.slice(0, 3).every((v) => v > 230), `inside ${inside}`);
});

test("rebakePanel(원본 없음): 잘림선에 걸친 말풍선은 텍스트 층에서 뺀다(그림은 그냥 잘리므로)", async () => {
  const base: PanelLayer = { panelId: "p", episodeNo: 1, width: 800, height: 600, top: 0, formulas: [], altText: "",
    bubbles: [{ speaker: "t", kind: "speech", text: "걸침", latex: [], rect: { x: 40, y: 450, w: 300, h: 90 }, lines: ["걸침"], fontSize: 28 }, { speaker: "t", kind: "speech", text: "안", latex: [], rect: { x: 40, y: 100, w: 300, h: 90 }, lines: ["안"], fontSize: 28 }] };
  const r = await rebakePanel({ raw: null, composed: await solid(800, 600), base, bubbles: [], overlay: null, crop: { top: 0, bottom: 100 } });
  assert.deepEqual(r.layer.bubbles.map((b) => b.text), ["안"]);
});

test("jsonTooBig: 편집기 JSON 이 상한을 넘으면 알기 쉬운 오류", () => {
  assert.equal(jsonTooBig({ objects: [] }, "캔버스"), null);
  assert.equal(jsonTooBig(undefined, "캔버스"), null);
  assert.match(jsonTooBig({ s: "x".repeat(EDIT_LIMITS.maxJsonChars) }, "캔버스")!, /캔버스.*MB/);
});
