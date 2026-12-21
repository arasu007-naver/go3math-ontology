import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { sha256 } from "../e2c/hash.ts";
import { LAYOUT, layoutStoryboard, placeFormulaBox, SEGMENT_MAX_BYTES, type PanelLayer } from "./layout.ts";
import { mathToSvg } from "./mathSvg.ts";
import { bubbleShape, panelOverlaySvg, RASTER_VERSION, sharpRasterizer } from "./raster.ts";
import { reviewScript, runCompose, runRender, runScriptStage } from "./runner.ts";
import { memoryStorage } from "./server/s3.ts";
import { ctxOf, fakeImage, fakeText, memoryStore, mockStoryboard, rawConcept } from "./testkit.ts";

// §10~§11 합성 래스터화. 글꼴이 기계마다 달라 골든 이미지 대신 크기·픽셀 표본·결정성으로 확인한다.

const solid = (width: number, height: number, rgb = { r: 120, g: 160, b: 200 }) =>
  sharp({ create: { width, height, channels: 3, background: rgb } }).png().toBuffer().then((b) => new Uint8Array(b));

const noise = async (width: number, height: number) => {
  const px = Buffer.alloc(width * height * 3);
  let seed = 7;
  for (let i = 0; i < px.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    px[i] = seed >> 16;
  }
  return new Uint8Array(await sharp(px, { raw: { width, height, channels: 3 } }).png().toBuffer());
};

const pixel = async (png: Uint8Array, x: number, y: number) => {
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const i = (Math.round(y) * info.width + Math.round(x)) * info.channels;
  return [data[i], data[i + 1], data[i + 2]];
};

const layer = (over: Partial<PanelLayer> = {}): PanelLayer => ({
  panelId: "e1p03", episodeNo: 1, width: 800, height: 600, top: 0, altText: "칠판 앞 선생님",
  bubbles: [{ speaker: "teacher", kind: "speech", text: "정의는 $f(x)$ 야.", latex: ["f(x)"], rect: { x: 60, y: 40, w: 360, h: 110 }, lines: ["정의는 $f(x)$ 야."], fontSize: 28 }],
  formulas: [{ latex: "\\lim_{x \\to a} f(x) = L", x: 560, y: 420 }],
  ...over,
});

test("수식은 MathJax 경로 SVG(글꼴 없이 그려짐), 잘못된 LaTeX 는 null", async () => {
  const m = await mathToSvg("\\frac{x^2-4}{x-2}", 32);
  assert.ok(m && m.width > 10 && m.height > 20);
  assert.match(m.svg, /<path /);
  assert.doesNotMatch(m.svg, /<text|mjx-/);
  assert.equal(await mathToSvg("\\frac{1}{", 32), null);
  assert.ok(await mathToSvg("\\mathbb{R}", 32)); // 지연 로드 글리프
});

test("말풍선 모양: speech 꼬리, thought 구름 점, shout 뾰족, narration 사각", () => {
  const base = layer().bubbles[0];
  assert.match(bubbleShape(base, 600), /^<path d="M[^"]*Z"[^>]*\/>$/); // 몸통과 꼬리가 한 윤곽선
  assert.equal((bubbleShape({ ...base, kind: "thought" }, 600).match(/<circle/g) ?? []).length, 2);
  assert.equal((bubbleShape({ ...base, kind: "shout" }, 600).match(/,/g) ?? []).length, 36);
  assert.match(bubbleShape({ ...base, kind: "narration" }, 600), /^<rect[^>]*fill="#fff8dc"/);
  // 아래 공간이 없으면 꼬리는 위로
  const top = bubbleShape({ ...base, rect: { x: 60, y: 480, w: 360, h: 110 } }, 600);
  assert.match(top, /[ ,]450[ "]/);
});

// 말풍선 1개를 패널에 그려 본다
const drawShape = async (b: PanelLayer["bubbles"][number], h = 600) =>
  new Uint8Array(await sharp(await solid(800, h, { r: 90, g: 140, b: 90 })).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${h}">${bubbleShape(b, h)}</svg>`) }]).png().toBuffer());

test("speech 말풍선: 꼬리가 몸통에 붙는 자리에 테두리선이 없다(한 덩어리), 꼬리 바깥 테두리는 있다", async () => {
  for (const rect of [{ x: 60, y: 40, w: 360, h: 110 }, { x: 60, y: 480, w: 360, h: 110 }]) {
    const b = { ...layer().bubbles[0], rect };
    const png = await drawShape(b);
    const down = rect.y + rect.h + 34 <= 600;
    const cx = rect.x + rect.w * 0.3;
    const seamY = down ? rect.y + rect.h : rect.y;
    for (let dy = -3; dy <= 3; dy++)
      for (const dx of [-8, -4, 0, 4]) {
        const [r, g, bl] = await pixel(png, cx + dx, seamY + dy);
        assert.ok(r > 230 && g > 230 && bl > 230, `seam (${dx},${dy}) ${[r, g, bl]} ${down ? "down" : "up"}`);
      }
    // 몸통 테두리(꼬리에서 먼 곳)와 꼬리 끝 근처는 그대로 어둡다
    const [er] = await pixel(png, rect.x + rect.w * 0.7, seamY);
    assert.ok(er < 80, `body edge ${er}`);
  }
});

test("오버레이 SVG: 대사 속 $수식$ 과 칠판 수식이 경로로 들어가고, 실패한 수식은 QA", async () => {
  const ok = await panelOverlaySvg(layer());
  assert.deepEqual(ok.issues, []);
  assert.equal((ok.svg.match(/<svg /g) ?? []).length, 3); // 바깥 + 대사 수식 + 칠판 수식
  assert.match(ok.svg, /<text[^>]*>정의는 <\/text>/);
  const bad = await panelOverlaySvg(layer({ formulas: [{ latex: "\\frac{1}{", x: 100, y: 100 }] }));
  assert.equal(bad.issues[0].code, "formula_render_failed");
});

test("패널 합성: 레이아웃 크기로 맞추고 말풍선 안은 흰색, 밖은 원본 그대로, 결정적", async () => {
  const r = sharpRasterizer();
  const raw = await solid(1024, 768);
  const l = layer();
  const a = await r.composePanel(raw, l);
  const meta = await sharp(a.png).metadata();
  assert.deepEqual([meta.width, meta.height], [800, 600]);
  assert.deepEqual(await pixel(a.png, 70, 95), [255, 255, 255]); // 말풍선 왼쪽 안쪽 여백
  assert.deepEqual(await pixel(a.png, 20, 300), [120, 160, 200]); // 그림 그대로
  const fm = (await mathToSvg(l.formulas[0].latex, 40, "#111111", true))!;
  const [fr, fg, fb] = await pixel(a.png, 560 - fm.width / 2 - 4, 420); // 칠판 수식 흰 바탕의 왼쪽 여백
  assert.ok(fr > 200 && fg > 200 && fb > 200);
  const b = await r.composePanel(raw, l);
  assert.equal(sha256(Buffer.from(a.png).toString("base64")), sha256(Buffer.from(b.png).toString("base64")));
});

test("인코딩: 세그먼트는 WebP, 1.5MB 를 넘으면 품질을 낮춘다. 16,383px 넘는 스트립은 PNG", async () => {
  const r = sharpRasterizer();
  const big = await noise(800, 2000);
  const hi = await r.encode(big);
  const fit = await r.encode(big, { maxBytes: SEGMENT_MAX_BYTES });
  assert.equal(fit.format, "webp");
  assert.ok(fit.bytes.length <= SEGMENT_MAX_BYTES || fit.quality === 55);
  if (hi.bytes.length > SEGMENT_MAX_BYTES) assert.ok((fit.quality ?? 100) < (hi.quality ?? 0));
  const crop = await r.encode(big, { crop: { top: 500, height: 700 } });
  assert.deepEqual([crop.width, crop.height], [800, 700]);
  const thumb = await r.encode(big, { resizeWidth: 400 });
  assert.deepEqual([thumb.width, thumb.height], [400, 1000]);
  const tall = await r.stitch(800, 17000, []);
  assert.equal((await r.encode(tall)).format, "png");
});

test("render → compose: 합성 패널·화 스트립·세그먼트·썸네일 자산과 manifest 키가 맞는다", async () => {
  const store = memoryStore();
  const storage = memoryStorage();
  const raw = await solid(1024, 768, { r: 200, g: 220, b: 180 });
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage(() => ({ png: raw })), storage, rasterizer: sharpRasterizer() });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  await runRender(ctx, 101);
  const panelsRaw = store.assets.filter((a) => a.kind === "panel_raw");
  assert.ok(panelsRaw.every((a) => a.width === 1024 && a.height === 768)); // 렌더 때 크기를 잰다
  const c = await runCompose(ctx, 101);
  assert.equal(c.status, "qa_review");
  const m = c.manifest!;
  const count = (k: string) => store.assets.filter((a) => a.kind === k).length;
  const nPanels = mockStoryboard("x").episodes[0].panels.length;
  assert.equal(count("panel_composed"), nPanels);
  assert.equal(count("episode_strip"), 1);
  assert.equal(count("segment"), m.episodes[0].segments.length);
  assert.equal(count("thumbnail"), 1);
  assert.equal(m.rasterVersion, RASTER_VERSION);
  assert.match(m.thumbnailKey!, /thumbnail\.webp$/);
  assert.ok(m.panels.every((p) => p.composedKey && storage.objects.has(p.composedKey)));
  for (const s of m.episodes[0].segments) {
    const obj = storage.objects.get(s.key)!;
    assert.equal(obj.contentType, "image/webp");
    assert.ok(obj.bytes <= SEGMENT_MAX_BYTES);
    const meta = await sharp(obj.body).metadata();
    assert.deepEqual([meta.width, meta.height], [LAYOUT.width, s.height]);
    assert.ok(s.height <= LAYOUT.segmentMax);
  }
  const strip = storage.objects.get(m.episodes[0].stripKey!)!;
  assert.equal((await sharp(strip.body).metadata()).height, m.episodes[0].height);
  const thumb = storage.objects.get(m.thumbnailKey!)!;
  assert.equal((await sharp(thumb.body).metadata()).width, 400);
  assert.ok(storage.objects.has(`${m.panels[0].composedKey!.replace(/panels\/.*$/, "")}manifest.json`));
});

test("rasterizer 가 없으면(dry-run) 레이아웃·manifest 만, 이미지 자산 0", async () => {
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage() });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  await runRender(ctx, 101);
  const c = await runCompose(ctx, 101);
  assert.equal(c.manifest!.rasterVersion, null);
  assert.equal(store.assets.filter((a) => ["panel_composed", "segment", "episode_strip", "thumbnail"].includes(a.kind)).length, 0);
  assert.equal(layoutStoryboard(mockStoryboard("x")).width, 800);
});

test("원본 패널을 못 읽으면 합성하지 않고 human_review", async () => {
  const store = memoryStore();
  const storage = memoryStorage();
  const raw = await solid(1024, 768);
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage(() => ({ png: raw })), storage, rasterizer: sharpRasterizer() });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  await runRender(ctx, 101);
  storage.objects.delete(store.assets.find((a) => a.kind === "panel_raw")!.storageKey);
  const c = await runCompose(ctx, 101);
  assert.ok(c.qa.some((q) => q.code === "text_layer_missing"));
  assert.ok(c.reasons.includes("human_review"));
  assert.equal(store.assets.filter((a) => a.kind === "panel_composed").length, mockStoryboard("x").episodes[0].panels.length - 1);
});

test("수식에 < > 가 있어도 SVG 가 깨지지 않는다(MathJax data-latex 속성)", async () => {
  const m = (await mathToSvg("M < \\frac{1}{n+1}, \; a > b", 32))!;
  assert.ok(m);
  assert.equal(/="[^"]*[<>][^"]*"/.test(m.svg), false);
  const png = await sharp(Buffer.from(m.svg)).png().toBuffer(); // librsvg 파싱
  assert.ok(png.length > 0);
});

test("수식 상자 배치: 말풍선과 겹치면 가장 가까운 빈자리로, 자리가 없으면 그대로 두고 알린다", () => {
  const bubble = { x: 0, y: 0, w: 800, h: 120 };
  const want = { x: 100, y: 60, w: 300, h: 60 };
  const r = placeFormulaBox(want, [bubble], 800, 600);
  assert.equal(r.ok, true);
  assert.equal(r.rect.x, 100);
  assert.ok(r.rect.y >= 120, `y=${r.rect.y}`); // 말풍선 아래로
  assert.ok(r.rect.y <= 140);
  assert.deepEqual(placeFormulaBox({ x: 100, y: 300, w: 300, h: 60 }, [bubble], 800, 600), { rect: { x: 100, y: 300, w: 300, h: 60 }, ok: true }); // 안 겹치면 그대로
  const full = placeFormulaBox(want, [{ x: 0, y: 0, w: 800, h: 600 }], 800, 600);
  assert.equal(full.ok, false);
  assert.deepEqual(full.rect, want);
});

test("합성 SVG: 수식 상자가 내레이션 상자와 겹치지 않는다(e1p12 회귀)", async () => {
  const layer: PanelLayer = {
    panelId: "p", episodeNo: 1, width: 800, height: 600, top: 0, altText: "a",
    bubbles: [{ speaker: null, kind: "narration", text: "4단계 검토 완료: 조건 충족 여부와 계산 정확성 확인", latex: [], rect: { x: 40, y: 20, w: 480, h: 110 }, lines: ["4단계 검토 완료: 조건 충족 여부와", "계산 정확성 확인"], fontSize: 28 }],
    formulas: [{ latex: "a_1 = 2 > 0", x: 400, y: 80 }],
  };
  const { svg } = await panelOverlaySvg(layer);
  const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="10"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] }));
  assert.equal(rects.length, 1);
  const f = rects[0];
  const b = layer.bubbles[0].rect;
  assert.ok(!(f.x < b.x + b.w && b.x < f.x + f.w && f.y < b.y + b.h && b.y < f.y + f.h), JSON.stringify(f));
});

test("runCompose: 글 판서 패널은 매니페스트에 board 를 남기고 일반 패널은 남기지 않는다", async () => {
  const store = memoryStore();
  const raw = await solid(1024, 768, { r: 200, g: 220, b: 180 });
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage(() => ({ png: raw })), storage: memoryStorage(), rasterizer: sharpRasterizer() });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  store.scripts[0].storyboard.episodes[0].panels[0].board = { kind: "text", lines: ["1단계 x+1", "2단계 $x^2$"] };
  await runRender(ctx, 101);
  const c = await runCompose(ctx, 101);
  const panels = store.scripts[0].storyboard.episodes.flatMap((e) => e.panels);
  assert.ok(panels.length > 1);
  for (const p of panels) {
    const mp = c.manifest!.panels.find((q) => q.id === p.id)!;
    if (p.board) assert.deepEqual(mp.board, p.board);
    else assert.equal("board" in mp, false);
  }
  assert.equal(c.manifest!.panels.filter((q) => q.board).length, 1);
});
