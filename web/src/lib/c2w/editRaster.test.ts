import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { EDIT_LIMITS, boardBackgroundPng, checkUploadPng, formulaImages, jsonTooBig, placeEditBubble, renderEditObjects, snapshotPanel, toPlaced } from "./editRaster.ts";
import { sharpRasterizer } from "./raster.ts";
import { LAYOUT } from "./layout.ts";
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
  await assert.rejects(snapshotPanel({ png: await solid(800, 600), base: baseLayer(), bubbles: null, crop: { top: 300, bottom: 150 } }), /419~1000px/);
});

test("snapshotPanel: 텍스트 층 — 편집기 말풍선(있으면) 또는 기존 층을 잘라내기에 맞춰 옮기고, 잘림선에 걸친 것은 뺀다", async () => {
  const bubbles = [{ speaker: "t", kind: "speech" as const, text: "안쪽", rect: { x: 40, y: 200, w: 300, h: 90 } }, { speaker: "t", kind: "speech" as const, text: "걸침", rect: { x: 40, y: 480, w: 300, h: 90 } }];
  const a = await snapshotPanel({ png: await solid(800, 600), base: baseLayer([placed(50, "옛 말풍선")]), bubbles, crop: { top: 100, bottom: 50 } });
  assert.deepEqual(a.layer.bubbles.map((b) => [b.text, b.rect.y]), [["안쪽", 100]]);
  assert.equal(a.layer.height, 450);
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

const speech = (text: string, rect = { x: 100, y: 120, w: 360, h: 110 }) => ({ speaker: "t", kind: "speech" as const, text, rect });

test("renderEditObjects: 말풍선을 서버 합성과 같은 모양(테두리·꼬리)의 투명 PNG 객체로, 자리는 그림 왼쪽 위", async () => {
  const r = await renderEditObjects({ width: 800, height: 600, bubbles: [speech("안녕하세요")], formulas: [] });
  const [b] = r.bubbles;
  assert.ok(b.x <= b.placed.rect.x && b.y <= b.placed.rect.y, `pos ${[b.x, b.y]}`);
  assert.ok(b.h > b.placed.rect.h + 20, "꼬리만큼 더 높다");
  const m = await sharp(b.png).metadata();
  assert.deepEqual([m.width, m.height], [b.w, b.h]);
  const inside = await pixel(b.png, b.placed.rect.x - b.x + 12, b.placed.rect.y - b.y + b.placed.rect.h / 2);
  assert.ok(inside[0] > 240 && inside[3] > 240, `inside ${inside}`);
  const corner = await pixel(b.png, b.w - 1, b.h - 1);
  assert.equal(corner[3], 0, "꼬리 밖 모서리는 투명");
});

test("renderEditObjects: 내레이션은 꼬리 없는 노란 상자, 수식 상자는 말풍선을 피해 놓는다", async () => {
  const r = await renderEditObjects({ width: 800, height: 600, bubbles: [{ speaker: null, kind: "narration", text: "한편 그 시각", rect: { x: 40, y: 40, w: 400, h: 80 } }], formulas: [{ latex: "x^2", x: 240, y: 80 }] });
  const [b] = r.bubbles;
  assert.ok(Math.abs(b.h - b.placed.rect.h) <= 4, `no tail ${b.h} vs ${b.placed.rect.h}`);
  const fill = await pixel(b.png, 10, Math.round(b.h / 2));
  assert.deepEqual(fill.slice(0, 3), [255, 248, 220]);
  const [f] = r.formulas;
  const hit = f.y < b.y + b.h && f.y + f.h > b.y && f.x < b.x + b.w && f.x + f.w > b.x;
  assert.ok(!hit, "수식이 내레이션과 겹치지 않음");
});

test("renderEditObjects: 객체를 패널 자리에 얹으면 서버 합성 말풍선과 같은 그림", async () => {
  const layer: PanelLayer = { ...baseLayer(), bubbles: [placeEditBubble(speech("같은 모양인가요?"))] };
  const server = await sharpRasterizer().composePanel(await solid(800, 600, "#88aa66"), layer);
  const r = await renderEditObjects({ width: 800, height: 600, bubbles: [layer.bubbles[0]], formulas: [] });
  const b = r.bubbles[0];
  const mine = new Uint8Array(await sharp(await solid(800, 600, "#88aa66")).composite([{ input: Buffer.from(b.png), left: b.x, top: b.y }]).png().toBuffer());
  const a = await sharp(server.png).removeAlpha().raw().toBuffer(), c = await sharp(mine).removeAlpha().raw().toBuffer();
  assert.equal(a.length, c.length);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - c[i]);
  assert.ok(diff / a.length < 1, `mean diff ${diff / a.length}`);
});

test("snapshotPanel: 이미 놓인 말풍선(lines·fontSize 있음)은 다시 줄바꿈하지 않고 그대로 층에 넣는다", async () => {
  const placedB = { ...speech("줄은 그대로"), latex: [], lines: ["줄은", "그대로"], fontSize: 24 };
  const r = await snapshotPanel({ png: await solid(800, 600), base: baseLayer(), bubbles: [placedB], crop: { top: 0, bottom: 0 } });
  assert.deepEqual([r.layer.bubbles[0].lines, r.layer.bubbles[0].fontSize], [["줄은", "그대로"], 24]);
});

test("placeEditBubble: 글의 줄바꿈(\\n)은 그 자리에서 줄을 나누고, 빈 줄도 지킨다", () => {
  const p = placeEditBubble({ ...speech("첫 줄\n\n셋째 줄"), rect: { x: 0, y: 0, w: 400, h: 200 } });
  assert.deepEqual(p.lines, ["첫 줄", "", "셋째 줄"]);
});

test("placeEditBubble: 정렬(align)을 층에 남긴다 — 없으면 가운데", () => {
  assert.equal(placeEditBubble(speech("가")).align, undefined);
  assert.equal(placeEditBubble({ ...speech("가"), align: "left" }).align, "left");
  assert.equal(toPlaced({ ...speech("가"), align: "right", lines: ["가"], fontSize: 24 }).align, "right");
});

// 글자 잉크의 가로 범위(내레이션 노란 바탕 위 어두운 화소)
async function inkSpan(png: Uint8Array): Promise<[number, number]> {
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  let lo = Infinity, hi = -Infinity;
  for (let y = 6; y < info.height - 6; y++)
    for (let x = 6; x < info.width - 6; x++) {
      const i = (y * info.width + x) * info.channels;
      if (data[i] < 120) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
  return [lo, hi];
}

test("renderEditObjects: 왼쪽·가운데·오른쪽 정렬로 글을 칸 안에서 그 쪽에 붙여 그린다", async () => {
  const at = async (align?: "left" | "center" | "right") => {
    const r = await renderEditObjects({ width: 800, height: 400, bubbles: [{ speaker: null, kind: "narration", text: "짧은 글", rect: { x: 40, y: 40, w: 600, h: 80 }, align }], formulas: [] });
    return inkSpan(r.bubbles[0].png);
  };
  const [l, c, rt] = [await at("left"), await at(), await at("right")];
  assert.ok(l[0] >= 16 && l[0] < 40, `left ${l}`);
  assert.ok(Math.abs((c[0] + c[1]) / 2 - 300) < 12, `center ${c}`);
  assert.ok(rt[1] <= 600 - 16 && rt[1] > 560, `right ${rt}`);
});

// ---- #305 꼬리·글꼴 고정 ----
import { bubbleShape } from "./raster.ts";
import { defaultTail, type PlacedBubble } from "./layout.ts";
import { TailSchema } from "./tailSchema.ts";
const Bubble = { safeParse: (v: object & { tail?: unknown }) => (v.tail === undefined ? { success: true } : TailSchema.safeParse(v.tail)) };

const tb = (over: object = {}) => ({ speaker: null, kind: "speech" as const, text: "안녕하세요", rect: { x: 100, y: 100, w: 300, h: 80 }, ...over });
const opaqueIn = async (png: Uint8Array, x0: number, y0: number, x1: number, y1: number) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (data[(y * info.width + x) * 4 + 3] > 200) return true;
  return false;
};

test("bubbleShape: tail 없음 = defaultTail 명시와 같은 문자열", () => {
  for (const kind of ["speech", "thought"] as const) {
    const b = { ...placeEditBubble(tb({ kind })) } as PlacedBubble;
    assert.equal(bubbleShape(b, 600), bubbleShape({ ...b, tail: defaultTail(b.rect, 600) }, 600));
  }
});

test("renderEditObjects: dx 부호가 꼬리 방향, dy 가 높이, top 은 위로", async () => {
  const run = async (tail: object) => (await renderEditObjects({ width: 800, height: 600, bubbles: [tb({ tail })], formulas: [] })).bubbles[0];
  const right = await run({ side: "bottom", at: 0.3, dx: 24, dy: 30 });
  const left = await run({ side: "bottom", at: 0.3, dx: -24, dy: 30 });
  const r = right.placed.rect, cx = r.x + r.w * 0.3;
  const area = (o: typeof right) => [Math.round(cx + 12 - o.x), Math.round(r.y + r.h + 10 - o.y), Math.round(cx + 30 - o.x), Math.round(r.y + r.h + 25 - o.y)] as const;
  assert.ok(await opaqueIn(right.png, ...area(right)));
  assert.ok(!(await opaqueIn(left.png, ...area(left))));
  const long = await run({ side: "bottom", at: 0.3, dx: 24, dy: 90 });
  assert.ok(Math.abs(long.h - right.h - 60) <= 4);
  const top = await run({ side: "top", at: 0.3, dx: 24, dy: 30 });
  assert.ok(Math.abs(top.y - (top.placed.rect.y - 30)) <= 4);
  assert.ok(top.y + top.h <= top.placed.rect.y + top.placed.rect.h + 4);
  assert.deepEqual(top.placed.tail, { side: "top", at: 0.3, dx: 24, dy: 30 });
});

test("bubbleShape: at 은 밑동 중심 비율, 0·1 은 [x+14, x+w-14] 로 제한", () => {
  const b = placeEditBubble(tb({ tail: { side: "bottom", at: 0.7, dx: 0, dy: 30 } }));
  const tip = (bb: PlacedBubble) => Number(new RegExp(` ([\\d.]+) ${bb.rect.y + bb.rect.h + 30} `).exec(bubbleShape(bb, 600))?.[1]);
  const x = b.rect.x, w = b.rect.w;
  assert.ok(Math.abs(tip(b) - (x + w * 0.7)) < 1);
  assert.ok(Math.abs(tip({ ...b, tail: { ...b.tail!, at: 0 } }) - (x + 14)) < 1);
  assert.ok(Math.abs(tip({ ...b, tail: { ...b.tail!, at: 1 } }) - (x + w - 14)) < 1);
  // 밑변 [중심-14, 중심+14] 은 모서리 곡선과 겹치지 않는다(윤곽선이 꼬이지 않게)
  for (const at of [0, 0.05, 0.5, 0.95, 1]) {
    const d = bubbleShape({ ...b, tail: { ...b.tail!, at } }, 600);
    const m = new RegExp(`Q [\\d.]+ [\\d.]+ ([\\d.]+) ${b.rect.y + b.rect.h} L ([\\d.]+) ${b.rect.y + b.rect.h} Q .* ([\\d.]+) ${b.rect.y + b.rect.h} L ([\\d.]+) ${b.rect.y + b.rect.h} Q`).exec(d);
    assert.ok(m, d);
    const [cornerR, tr, tl, cornerL] = m.slice(1).map(Number);
    assert.ok(cornerR >= tr && tr > tl && tl >= cornerL, `at ${at}: ${m.slice(1)}`);
  }
  const th = bubbleShape({ ...b, kind: "thought", tail: { side: "bottom", at: 0.5, dx: 40, dy: 30 } }, 600);
  const cs = [...th.matchAll(/<circle cx="([\d.-]+)"/g)].map((m) => Number(m[1]));
  assert.ok(cs[0] > x + w * 0.5 && cs[1] > cs[0]);
});

test("placeEditBubble: fontSize 고정은 줄이지 않고 rect.h 만 키운다, 폭 줄여도 글꼴 유지, 높이 하한", () => {
  const text = "근의 공식은 이차방정식의 해를 구하는 아주 중요한 공식입니다 꼭 외워 두세요";
  const a = placeEditBubble(tb({ text, fontSize: 28, rect: { x: 0, y: 0, w: 360, h: 40 } }));
  const c = placeEditBubble(tb({ text, fontSize: 28, rect: { x: 0, y: 0, w: 240, h: 40 } }));
  assert.equal(a.fontSize, 28);
  assert.equal(c.fontSize, 28);
  assert.ok(c.lines.length >= a.lines.length);
  assert.equal(a.rect.h, Math.ceil(a.lines.length * 28 * LAYOUT.lineHeight + LAYOUT.pad * 2));
  const tall = placeEditBubble(tb({ text: "짧은 글", fontSize: 28, rect: { x: 0, y: 0, w: 300, h: 500 } }));
  assert.equal(tall.rect.h, 500); // 줄이는 것은 편집기가 상자를 줄인 값 그대로
  assert.equal(placeEditBubble(tb({ fontSize: 28, rect: { x: 0, y: 0, w: 10, h: 80 } })).rect.w, 28 + LAYOUT.pad * 2);
  const tail = { side: "top" as const, at: 0.5, dx: 10, dy: 20 };
  assert.deepEqual(placeEditBubble(tb({ tail })).tail, tail);
  assert.deepEqual(toPlaced(tb({ tail, lines: ["a"], fontSize: 24 })).tail, tail);
  assert.equal(toPlaced(tb({ lines: ["a"], fontSize: 24 })).tail, undefined);
});

test("Bubble zod: 올바른 tail 통과, 범위 밖·side 오류는 거절, tail 없음 통과", () => {
  const ok = { ...tb(), tail: { side: "top", at: 0.5, dx: -10, dy: 20 } };
  assert.ok(Bubble.safeParse(ok).success);
  assert.ok(Bubble.safeParse(tb()).success);
  assert.ok(!Bubble.safeParse({ ...ok, tail: { ...ok.tail, at: 1.5 } }).success);
  assert.ok(!Bubble.safeParse({ ...ok, tail: { ...ok.tail, dy: 0 } }).success);
  assert.ok(!Bubble.safeParse({ ...ok, tail: { ...ok.tail, side: "left" } }).success);
});

test("칠판 글 객체: 기본 배치는 렌더한 칠판과 같은 모습, 저장된 items 우선, board 없는·없는 패널은 거절", async () => {
  const { boardBackgroundPng, renderBoardTexts } = await import("./editRaster.ts");
  const { boardPanel } = await import("./raster.ts");
  const lines = ["도형의 기본", "- 점, 선, 그리고 면", "", "- 이차방정식 $x^2+1$ 의 풀이를 아주 길게 적어서 여러 줄로 감기게 만든 판서 한 줄이다 정말로 길다"];
  const p = { id: "e1p01", width: 800, height: 300, textLayer: { height: 500 }, editLayer: { height: 600 }, board: { lines } };
  const d = { width: 800, panels: [p, { ...p, id: "e1p02", board: undefined }] };
  const r = await renderBoardTexts(d, { id: "e1p01" });
  assert.equal(r.items.length, 3);
  const bytes = (url: string) => Buffer.from(url.split(",")[1], "base64");
  const mine = await sharp(await boardBackgroundPng(800, 600)).composite(r.items.map((i) => ({ input: bytes(i.url), left: Math.round(i.x), top: Math.round(i.y) }))).png().toBuffer().then((b) => sharp(b).removeAlpha().blur(4).raw().toBuffer());
  const old = await sharp((await boardPanel({ panelId: "x", width: 1600, height: 1200, kind: "text", lines })).png).resize(800, 600).removeAlpha().blur(4).raw().toBuffer();
  let sum = 0;
  for (let i = 0; i < old.length; i++) sum += Math.abs(old[i] - mine[i]);
  assert.ok(sum / old.length < 2, `평균 차이 ${sum / old.length}`);
  const items = [{ text: "저장", x: 10, y: 20, fontSize: 30, color: "#ffe27a" }];
  assert.deepEqual((await renderBoardTexts({ ...d, panels: [{ ...p, board: { lines, items } }] }, { id: "e1p01" })).items.map((i) => i.item), items);
  assert.deepEqual((await renderBoardTexts({ ...d, panels: [{ ...p, board: { lines, items: [] } }] }, { id: "e1p01" })).items, []);
  await assert.rejects(renderBoardTexts(d, { id: "e1p02" }), { status: 400 });
  await assert.rejects(renderBoardTexts(d, { id: "zz" }), { status: 404 });
});
