import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { PANEL_RATIO, panelHeightError, panelHeightRange } from "./editLimits.ts";
import { checkUploadPng, snapshotPanel } from "./editRaster.ts";
import { layoutStoryboard, ratio, type PanelLayer } from "./layout.ts";
import { boardSize } from "./runner.ts";
import { mockStoryboard } from "./adapters/mock.ts";
import { ASPECTS, codeCheck } from "./validate.ts";

// 웹툰 패널 비율은 인스타그램 게시물 허용 범위(4:5~1.91:1) 안에만 있다
const inRange = (w: number, h: number) => w / h >= PANEL_RATIO.min && w / h <= PANEL_RATIO.max;
const solid = async (w: number, h: number) => new Uint8Array(await sharp({ create: { width: w, height: h, channels: 3, background: "#3366cc" } }).png().toBuffer());
const layer = (height: number): PanelLayer => ({ panelId: "p", episodeNo: 1, width: 800, height, top: 0, bubbles: [], formulas: [], altText: "" });
const snap = async (height: number, top = 0, bottom = 0) => snapshotPanel({ png: await solid(800, height), base: layer(height), bubbles: null, crop: { top, bottom } });

test("ASPECTS 는 모두 허용 범위 안이고 세로는 4:5", () => {
  for (const a of ASPECTS) assert.ok(inRange(ratio(a), 1), a);
  assert.ok(ASPECTS.includes("4:5"));
});

test("panelHeightRange·panelHeightError: 폭 800 은 419~1000px", () => {
  assert.deepEqual(panelHeightRange(800), { min: 419, max: 1000 });
  assert.equal(panelHeightRange(1080).max, 1000);
  for (const h of [419, 600, 1000]) assert.equal(panelHeightError(800, h), null);
  assert.match(panelHeightError(1080, 1001)!, /최대 1000px/);
  assert.equal(panelHeightError(1080, 1000), null);
  for (let w = 1; w <= 2000; w++) { const r = panelHeightRange(w); assert.ok(r.min <= r.max && r.max <= 1000); }
  for (const h of [418, 1001]) assert.match(panelHeightError(800, h)!, /419~1000px/);
});

test("codeCheck: 범위 밖 비율은 오류", () => {
  for (const a of ["3:4", "2:3", "9:16", "1:4", "4:1"]) {
    const sb = mockStoryboard("t", 1);
    sb.episodes[0].panels[0].aspect = a;
    assert.ok(codeCheck(sb).some((i) => i.severity === "error" && i.detail.includes(a)), a);
  }
});

test("layoutStoryboard: 스크립트 비율·원본 그림이 범위 밖이면 높이를 범위로 맞추고 QA 에 남긴다", () => {
  const sb = mockStoryboard("t", 1);
  sb.episodes[0].panels[0].aspect = "9:16";
  const l = layoutStoryboard(sb, (id) => (id === "e1p02" ? { width: 2048, height: 512 } : id === "e1p03" ? { width: 1632, height: 2048 } : null));
  assert.deepEqual(l.panels.slice(0, 3).map((p) => p.height), [1000, 419, 1000]);
  for (const p of l.panels) assert.ok(inRange(p.width, p.height), p.panelId);
  // 모델이 16의 배수로 맞추며 생긴 작은 차이(e1p03)는 알리지 않는다
  assert.deepEqual(l.qa.filter((q) => q.code === "panel_ratio").map((q) => q.panelId), ["e1p01", "e1p02"]);
});

test("boardSize: 판서도 범위 안", () => {
  for (const a of [...ASPECTS, "9:16", "4:1"]) {
    const s = boardSize(a);
    assert.ok(inRange(s.width, s.height), a);
  }
});

test("checkUploadPng: 판서·노트 그림 높이는 허용 범위만", async () => {
  assert.deepEqual(await checkUploadPng(await solid(800, 1000), 800), { height: 1000 });
  for (const h of [400, 1067]) assert.match((await checkUploadPng(await solid(800, h), 800) as { error: string }).error, /419~1000px/);
});

test("snapshotPanel: 잘라낸 뒤 높이는 허용 범위만, 긴 기존 패널은 잘라내면 저장된다", async () => {
  await assert.rejects(snap(1067), /419~1000px/);
  assert.equal((await snap(1067, 67)).height, 1000);
  await assert.rejects(snap(600, 200), /419~1000px/);
});

test("snapshotPanel: 이미 너무 낮은 기존 패널은 자르지 않으면 글을 고쳐 저장할 수 있다", async () => {
  assert.equal((await snap(200)).height, 200);
  await assert.rejects(snap(300, 10), /419~1000px/);
});
