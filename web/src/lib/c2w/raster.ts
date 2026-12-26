import "./fontEnv.ts"; // sharp 보다 먼저: fontconfig 에 편집기 글꼴 폴더를 등록
import sharp from "sharp";
import { LAYOUT, defaultTail, placeFormulaBox, textWidth, RASTER_VERSION, SEGMENT_MAX_BYTES, type PanelLayer, type BubbleTail, type PlacedBubble, type QaIssue, type Rect } from "./layout.ts";
import { BOARD, boardTextRows, layoutBoardLines, type BoardText } from "./boardText.ts";
import { mathToSvg } from "./mathSvg.ts";
import { serverFamilyOf } from "./editorFonts.ts";
import { TAIL_MARGIN } from "./tailEdit.ts";

// §10~§11 합성 래스터화(sharp). 원본 패널 그림 위에 말풍선·내레이션·수식 SVG 를 얹고, 화 스트립·세그먼트·썸네일을 만든다.
// 글자는 SVG <text>(librsvg + fontconfig)로, 수식은 MathJax 경로 SVG 로 그린다. 이미지 모델은 글자를 그리지 않는다.

// 글꼴(§10): 만화·교육 손글씨체(강원교육모두체 → 교보손글씨)를 우선 쓰고, 없으면 Noto Sans KR 로 대체한다.
export const FONT_FAMILY = process.env.C2W_FONT_FAMILY || "GangwonEdu_OTFBoldA, KyoboHand, Noto Sans KR, Noto Sans CJK KR, Apple SD Gothic Neo, NanumGothic, sans-serif";
export { RASTER_VERSION, SEGMENT_MAX_BYTES };
const WEBP_MAX_DIM = 16383;
const INK = "#111111";
const STROKE = "#222222";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const n = (v: number) => Number(v.toFixed(1));

// 말풍선 모양(§10): speech 유기적 타원 곡선+곡선 꼬리, thought 몽글 구름, shout 뾰족 폭발, narration 노트 박스
export function bubbleShape(b: PlacedBubble, panelH: number): string {
  const { x, y, w, h } = b.rect;
  const attrs = `fill="#ffffff" stroke="${STROKE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  if (b.kind === "narration") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ry="6" fill="#fff8dc" stroke="#333333" stroke-width="2.5"/>`;
  if (b.kind === "shout") {
    const pts: string[] = [];
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
    const spikes = 18;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (Math.PI * i) / spikes;
      const k = i % 2 ? 0.78 : 1; // 꼭짓점이 말풍선 칸 안에 머물게
      pts.push(`${n(cx + Math.cos(a) * rx * k)},${n(cy + Math.sin(a) * ry * k)}`);
    }
    return `<polygon points="${pts.join(" ")}" ${attrs}/>`;
  }
  const t = b.tail ?? defaultTail(b.rect, panelH);
  const down = t.side === "bottom";
  const cx = Math.max(x + TAIL_MARGIN, Math.min(x + w - TAIL_MARGIN, x + w * t.at));
  if (b.kind === "thought") {
    const base = down ? y + h : y;
    const sg = down ? 1 : -1;
    const tail = `<circle cx="${n(cx + t.dx * 0.25)}" cy="${n(base + sg * t.dy * 14 / 30)}" r="8" ${attrs}/><circle cx="${n(cx + t.dx * 0.75)}" cy="${n(base + sg * t.dy)}" r="5" ${attrs}/>`;
    return `${tail}<path d="${thoughtCloudPath(b.rect)}" ${attrs}/>`;
  }
  return `<path d="${speechPath(b.rect, cx, t)}" ${attrs}/>`;
}

// thought 구름 말풍선: 사각 알약 대신 몽글몽글한 구름 윤곽선
function thoughtCloudPath({ x, y, w, h }: Rect): string {
  const mx = x + w / 2, my = y + h / 2;
  const rx = w / 2, ry = h / 2;
  const bumps = Math.max(10, Math.min(18, Math.round((w + h) / 42) * 2));
  const p = (a: number, c: number) => `${n(a)} ${n(c)}`;
  const pts: [number, number][] = [];
  for (let i = 0; i < bumps; i++) {
    const th = (Math.PI * 2 * i) / bumps;
    pts.push([mx + Math.cos(th) * rx * 0.92, my + Math.sin(th) * ry * 0.9]);
  }
  const segs = [`M ${p(pts[0][0], pts[0][1])}`];
  for (let i = 0; i < bumps; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % bumps];
    const midAngle = (Math.PI * 2 * (i + 0.5)) / bumps;
    const ctrlX = mx + Math.cos(midAngle) * rx * 1.04;
    const ctrlY = my + Math.sin(midAngle) * ry * 1.06;
    segs.push(`Q ${p(ctrlX, ctrlY)} ${p(x2, y2)}`);
  }
  segs.push("Z");
  return segs.join(" ");
}

// speech 말풍선: 단순 둥근 사각형 대신 완만한 곡선 타원(슈퍼엘립스) 몸통 + 부드럽게 휘어진 꼬리를 한 윤곽선으로.
// 꼬리 밑변은 cx±14, 끝은 (cx+dx, 변±dy). 몸통과 꼬리 접합부에 선이 남지 않는다.
// 꼬리가 모서리에 가까우면 꼬리가 붙은 변의 모서리 곡선(cL·cR)만 줄여 밑변이 늘 곧은 변 위에 오게 한다(윤곽선이 꼬이지 않게).
function speechPath({ x, y, w, h }: Rect, cx: number, t: BubbleTail): string {
  const down = t.side === "bottom";
  const cX = Math.min(w * 0.22, 44);
  const cY = Math.min(h * 0.36, 40);
  const tl = cx - TAIL_MARGIN, tr = cx + TAIL_MARGIN;
  const cL = Math.max(0, Math.min(cX, tl - x)), cR = Math.max(0, Math.min(cX, x + w - tr));
  const tx = cx + t.dx, dy = t.dy;
  const p = (a: number, c: number) => `${n(a)} ${n(c)}`;
  const topEdge = down
    ? `Q ${p(x + w / 2, y - 4)} ${p(x + w - cX, y)}`
    : `L ${p(tl, y)} Q ${p(tl + t.dx * 0.35, y - dy * 0.55)} ${p(tx, y - dy)} Q ${p(tr + t.dx * 0.15, y - dy * 0.45)} ${p(tr, y)} L ${p(x + w - cR, y)}`;
  const bottomEdge = down
    ? `L ${p(tr, y + h)} Q ${p(tr + t.dx * 0.15, y + h + dy * 0.45)} ${p(tx, y + h + dy)} Q ${p(tl + t.dx * 0.35, y + h + dy * 0.55)} ${p(tl, y + h)} L ${p(x + cL, y + h)}`
    : `Q ${p(x + w / 2, y + h + 4)} ${p(x + cX, y + h)}`;
  return [
    `M ${p(down ? x + cX : x + cL, y)}`,
    topEdge,
    `Q ${p(x + w + 2, y)} ${p(x + w, y + cY)}`,
    `Q ${p(x + w + 4, y + h / 2)} ${p(x + w, y + h - cY)}`,
    `Q ${p(x + w + 2, y + h)} ${p(x + w - (down ? cR : cX), y + h)}`,
    bottomEdge,
    `Q ${p(x - 2, y + h)} ${p(x, y + h - cY)}`,
    `Q ${p(x - 4, y + h / 2)} ${p(x, y + cY)}`,
    `Q ${p(x - 2, y)} ${p(down ? x + cX : x + cL, y)}`,
    "Z",
  ].join(" ");
}

// 고른 글꼴(편집기 value)이 있으면 그 family 를 앞에 두고 기존 FONT_FAMILY 를 대체 글꼴로 붙인다(서버에 글꼴이 없어도 글자가 사라지지 않게)
export function fontStack(family?: string): string {
  const first = serverFamilyOf(family);
  return first ? `${first}, ${FONT_FAMILY}` : FONT_FAMILY;
}

const textEl = (x: number, y: number, font: number, text: string, anchor = "start", color = INK, family?: string) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${font}" font-family="${esc(fontStack(family))}" fill="${color}" text-anchor="${anchor}" xml:space="preserve">${esc(text)}</text>`;

// 글자 조각의 실제 폭: 같은 글꼴로 그려 잘라 본다(librsvg 는 글자 폭을 알려 주지 않는다). 앞뒤 공백은 추정 폭을 더한다.
const widthCache = new Map<string, number>();
export async function measureText(text: string, font: number, family?: string): Promise<number> {
  const key = `${family ?? ""}\u0000${font}\u0000${text}`;
  const hit = widthCache.get(key);
  if (hit !== undefined) return hit;
  const core = text.trim();
  const spaces = (text.length - text.trimStart().length + (text.length - text.trimEnd().length)) * font * 0.3;
  let w = spaces;
  if (core) {
    const box = Math.ceil(textWidth(core, font) * 2 + font * 2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${Math.ceil(font * 2)}"><rect width="100%" height="100%" fill="#ffffff"/>${textEl(font / 2, font * 1.4, font, core, "start", INK, family)}</svg>`;
    try {
      const { info } = await sharp(Buffer.from(svg)).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
      w += info.width + font * 0.08; // 글자 좌우 여백(사이드 베어링)
    } catch {
      w += textWidth(core, font);
    }
  }
  widthCache.set(key, w);
  return w;
}

// 한 줄 = 글자 조각과 $수식$ 조각. 수식이 없으면 가운데 정렬 <text> 하나, 있으면 조각마다 실제 폭을 재서 이어 붙인다.
// x 는 align 이 middle 이면 가운데, start 면 왼쪽 끝, end 면 오른쪽 끝
async function lineSvg(line: string, cx: number, baselineY: number, font: number, issues: QaIssue[], panelId: string, color = INK, align: "middle" | "start" | "end" = "middle", family?: string): Promise<{ svg: string; width: number; up: number; down: number }> {
  const parts = line.split(/(\$[^$]+\$)/).filter(Boolean);
  const pieces: { w: number; draw: (x: number) => string }[] = [];
  let up = font * 0.95, down = font * 0.4; // 기준선 위·아래로 차지하는 높이(분수 같은 높은 수식은 더 크다)
  for (const p of parts) {
    if (p.startsWith("$") && p.endsWith("$") && p.length > 2) {
      const m = await mathToSvg(p.slice(1, -1), font, color);
      if (m) {
        up = Math.max(up, m.height - m.baseline);
        down = Math.max(down, m.baseline);
        pieces.push({ w: m.width, draw: (x) => m.svg.replace("<svg ", `<svg x="${n(x)}" y="${n(baselineY - m.height + m.baseline)}" `) });
        continue;
      }
      issues.push({ panelId, code: "formula_render_failed", detail: `대사 수식을 그리지 못해 원문으로 둡니다: ${p}` });
    }
    const w = await measureText(p, font, family);
    pieces.push({ w, draw: (x) => textEl(x, baselineY, font, p, "start", color, family) });
  }
  const width = pieces.reduce((a, b) => a + b.w, 0);
  if (parts.length === 1 && pieces.length === 1 && !parts[0].startsWith("$")) return { svg: textEl(cx, baselineY, font, parts[0], align, color, family), width, up, down };
  let x = align === "middle" ? cx - width / 2 : align === "end" ? cx - width : cx;
  const svg = pieces.map((p) => {
    const s = p.draw(x);
    x += p.w;
    return s;
  }).join("");
  return { svg, width, up, down };
}

// 말풍선 1개(모양 + 글 줄, 패널 좌표). 패널 합성과 뷰어 편집기의 말풍선 객체가 같은 그림을 쓰게 한 곳에 둔다.
export async function bubbleSvg(b: PlacedBubble, panelH: number, issues: QaIssue[] = [], panelId = "", i = 0): Promise<string> {
  const out = [bubbleShape(b, panelH)];
  const lh = b.fontSize * LAYOUT.lineHeight;
  const top = b.rect.y + (b.rect.h - b.lines.length * lh) / 2;
  // 정렬: 왼쪽·오른쪽은 칸 안쪽 여백(줄을 감은 폭과 같은 LAYOUT.pad)에 붙인다
  const anchor = b.align === "left" ? "start" : b.align === "right" ? "end" : "middle";
  const ax = anchor === "start" ? b.rect.x + LAYOUT.pad : anchor === "end" ? b.rect.x + b.rect.w - LAYOUT.pad : b.rect.x + b.rect.w / 2;
  for (const [k, line] of b.lines.entries()) {
    if (!line.trim()) continue; // 빈 줄은 자리만 차지
    const r = await lineSvg(line, ax, top + k * lh + b.fontSize * 0.95, b.fontSize, issues, panelId, b.color ?? INK, anchor, b.fontFamily);
    if (r.width > b.rect.w - 8) issues.push({ panelId, code: "bubble_overflow", detail: `말풍선 ${i + 1} ${k + 1}번째 줄이 폭을 넘습니다(수식 폭)` });
    out.push(r.svg);
  }
  return out.join("");
}

// 패널 1장 위에 얹을 SVG(패널 크기 그대로)
export async function panelOverlaySvg(layer: PanelLayer): Promise<{ svg: string; issues: QaIssue[] }> {
  const issues: QaIssue[] = [];
  const out: string[] = [];
  for (const [i, b] of layer.bubbles.entries()) out.push(await bubbleSvg(b, layer.height, issues, layer.panelId, i));
  // 칠판·종이 위 수식: 흰 바탕을 깔아 대비를 확보(§18 4.5:1). 말풍선·내레이션·앞 수식과 겹치지 않게 옮긴다.
  const taken: Rect[] = layer.bubbles.map((b) => b.rect);
  for (const f of layer.formulas) {
    const m = await mathToSvg(f.latex, 40, INK, true);
    if (!m) {
      issues.push({ panelId: layer.panelId, code: "formula_render_failed", detail: `수식을 그리지 못했습니다: ${f.latex}` });
      continue;
    }
    const pad = 10;
    const want: Rect = {
      x: Math.max(0, Math.min(layer.width - m.width - pad * 2, f.x - m.width / 2 - pad)),
      y: Math.max(0, Math.min(layer.height - m.height - pad * 2, f.y - m.height / 2 - pad)),
      w: m.width + pad * 2,
      h: m.height + pad * 2,
    };
    const placed = placeFormulaBox(want, taken, layer.width, layer.height);
    if (!placed.ok) issues.push({ panelId: layer.panelId, code: "formula_overlap", detail: `수식 상자를 놓을 빈자리가 없어 말풍선과 겹칩니다: ${f.latex}` });
    const { x, y } = placed.rect;
    taken.push(placed.rect);
    out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(m.width + pad * 2)}" height="${n(m.height + pad * 2)}" rx="10" fill="#ffffff" fill-opacity="0.92" stroke="${STROKE}" stroke-width="2"/>`);
    out.push(m.svg.replace("<svg ", `<svg x="${n(x + pad)}" y="${n(y + pad)}" `));
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${layer.width}" height="${layer.height}" viewBox="0 0 ${layer.width} ${layer.height}">${out.join("")}</svg>`;
  return { svg, issues };
}

export type Encoded = { bytes: Uint8Array; width: number; height: number; format: "webp" | "png"; quality: number | null };

export interface Rasterizer {
  probe(png: Uint8Array): Promise<{ width: number; height: number }>;
  composePanel(raw: Uint8Array, layer: PanelLayer): Promise<{ png: Uint8Array; issues: QaIssue[] }>;
  stitch(width: number, height: number, parts: { png: Uint8Array; top: number }[]): Promise<Uint8Array>; // PNG
  encode(png: Uint8Array, opts?: { crop?: { top: number; height: number }; resizeWidth?: number; maxBytes?: number }): Promise<Encoded>;
  board(d: BoardDraw): Promise<BoardResult>; // 판서 패널: 패널 전체가 칠판(테두리 = 패널 테두리)
}

// ── 판서(칠판) 패널 ── 이미지 모델 없이 코드로 그린다. 글·수식은 분필색, 원고 이미지는 칠판 안쪽에 비율 유지로 붙인다.
export { BOARD };
export type BoardDraw = { panelId: string; width: number; height: number; kind: "text" | "image"; lines?: string[]; image?: Uint8Array | null; caption?: string };
export type BoardResult = { png: Uint8Array; overflow: boolean; issues: QaIssue[] };

export function boardFrameSvg(w: number, h: number, inner: string): string {
  const f = Math.round(Math.min(w, h) * 0.035);
  // 분필 자국: 위치가 크기로만 정해지는 옅은 얼룩(같은 입력 → 같은 그림)
  const smudges = [0.18, 0.42, 0.7, 0.86].map((k, i) => `<ellipse cx="${n(w * k)}" cy="${n(h * (0.25 + 0.17 * i))}" rx="${n(w * 0.16)}" ry="${n(h * 0.05)}" fill="#ffffff" fill-opacity="0.035"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect width="${w}" height="${h}" fill="${BOARD.wood}"/>`
    + `<rect x="${f * 0.35}" y="${f * 0.35}" width="${n(w - f * 0.7)}" height="${n(h - f * 0.7)}" fill="none" stroke="${BOARD.woodDark}" stroke-width="${n(f * 0.12)}"/>`
    + `<rect x="${f}" y="${f}" width="${w - f * 2}" height="${h - f * 2}" fill="${BOARD.face}" stroke="${BOARD.woodDark}" stroke-width="${n(f * 0.2)}"/>`
    + `<clipPath id="face"><rect x="${f}" y="${f}" width="${w - f * 2}" height="${h - f * 2}"/></clipPath><g clip-path="url(#face)">${smudges}</g>` + inner + `</svg>`;
}

export async function boardPanel(d: BoardDraw): Promise<BoardResult> {
  const { width: w, height: h } = d;
  const issues: QaIssue[] = [];
  const left = w * BOARD.pad, top = h * BOARD.pad, innerW = w - left * 2, innerH = h - top * 2;
  const out: string[] = [];
  let overflow = false;
  let image: { input: Buffer; left: number; top: number } | null = null;
  if (d.kind === "text") {
    const l = layoutBoardLines(d.lines ?? [], w, h);
    overflow = l.overflow;
    for (const [i, line] of l.groups.flat().entries()) {
      const r = await lineSvg(line, left, l.y0 + i * l.lh + l.font * 0.95, l.font, issues, d.panelId, BOARD.chalk, "start");
      if (r.width > innerW + 1) overflow = true;
      out.push(r.svg);
    }
  } else {
    const capH = d.caption ? BOARD.captionFont * 1.8 : 0;
    if (d.caption) out.push(textEl(w / 2, h - top - BOARD.captionFont * 0.5, BOARD.captionFont, d.caption, "middle", BOARD.chalk));
    if (d.image) {
      const boxH = Math.max(1, Math.round(innerH - capH)), boxW = Math.round(innerW);
      const fitted = await sharp(d.image).resize({ width: boxW, height: boxH, fit: "inside" }).png().toBuffer({ resolveWithObject: true });
      image = { input: fitted.data, left: Math.round(left + (boxW - fitted.info.width) / 2), top: Math.round(top + (boxH - fitted.info.height) / 2) };
    }
  }
  let img = sharp(Buffer.from(boardFrameSvg(w, h, out.join(""))));
  if (image) img = img.composite([image]);
  const png = new Uint8Array(await img.png().toBuffer());
  if (overflow) issues.push({ panelId: d.panelId, code: "bubble_overflow", detail: "칠판 판서가 칠판을 넘칩니다(최소 글꼴로도 들어가지 않음)" });
  return { png, overflow, issues };
}

// 칠판 글 객체 하나를 투명 PNG 로. x·y 는 그림 왼쪽 위(패널 좌표) — 글자가 잘리지 않게 글 칸보다 여백만큼 바깥이다.
export async function boardTextImage(t: BoardText, panelW: number): Promise<{ x: number; y: number; w: number; h: number; png: Uint8Array }> {
  const f = t.fontSize, lh = f * LAYOUT.lineHeight;
  const rows = boardTextRows(t, panelW);
  const drawn: { y: number; indent: number; svg: string; width: number; up: number; down: number }[] = [];
  for (const r of rows) {
    const s = await lineSvg(r.text, 0, 0, f, [], "", t.color, "start", t.fontFamily);
    const prev = drawn.at(-1);
    // 보통 줄 간격은 lh, 분수처럼 높은 수식이 있으면 앞줄과 겹치지 않게 벌린다
    drawn.push({ ...s, indent: r.indent, y: prev ? prev.y + Math.max(lh, prev.down + s.up) : f * 0.95 });
  }
  const padX = Math.ceil(f * 0.1);
  const padT = Math.ceil(Math.max(0, ...drawn.map((r) => r.up - r.y))) + 2;
  const bottom = Math.max(rows.length * lh, ...drawn.map((r) => r.y + r.down));
  const w = Math.min(4000, Math.ceil(Math.max(t.w ?? f, ...drawn.map((r) => r.indent + r.width))) + padX * 2);
  const h = Math.min(4000, Math.ceil(bottom) + padT + 2);
  const body = drawn.map((r) => `<g transform="translate(${n(padX + r.indent)} ${n(padT + r.y)})">${r.svg}</g>`).join("");
  const png = new Uint8Array(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer());
  return { x: t.x - padX, y: t.y - padT, w, h, png };
}

const QUALITIES = [85, 75, 65, 55];

export function sharpRasterizer(): Rasterizer {
  return {
    async probe(png) {
      const m = await sharp(png).metadata();
      return { width: m.width ?? 0, height: m.height ?? 0 };
    },
    async composePanel(raw, layer) {
      const { svg, issues } = await panelOverlaySvg(layer);
      const png = await sharp(raw)
        .resize(layer.width, layer.height, { fit: "cover", position: "centre" })
        .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
        .png()
        .toBuffer();
      return { png: new Uint8Array(png), issues };
    },
    async stitch(width, height, parts) {
      const png = await sharp({ create: { width, height: Math.max(1, height), channels: 3, background: "#ffffff" }, limitInputPixels: false })
        .composite(parts.map((p) => ({ input: Buffer.from(p.png), top: p.top, left: 0 })))
        .png()
        .toBuffer();
      return new Uint8Array(png);
    },
    board: boardPanel,
    async encode(png, opts = {}) {
      let img = sharp(png, { limitInputPixels: false });
      if (opts.crop) {
        const meta = await sharp(png, { limitInputPixels: false }).metadata();
        img = img.extract({ left: 0, top: opts.crop.top, width: meta.width ?? 0, height: opts.crop.height });
      }
      if (opts.resizeWidth) img = img.resize({ width: opts.resizeWidth });
      const base = await img.png().toBuffer();
      const meta = await sharp(base).metadata();
      const width = meta.width ?? 0, height = meta.height ?? 0;
      // WebP 는 한 변 16,383px 까지. 넘는 화 스트립은 PNG 로 둔다(세그먼트는 2,000px 라 항상 WebP)
      if (height > WEBP_MAX_DIM || width > WEBP_MAX_DIM) return { bytes: new Uint8Array(base), width, height, format: "png", quality: null };
      let last: Buffer | null = null;
      let q = QUALITIES[0];
      for (q of QUALITIES) {
        last = await sharp(base).webp({ quality: q }).toBuffer();
        if (!opts.maxBytes || last.length <= opts.maxBytes) break;
      }
      return { bytes: new Uint8Array(last!), width, height, format: "webp", quality: q };
    },
  };
}

// 글자 검출용 축소본: 긴 변 1,536px JPEG(업로드·토큰 절약, 글자 판독에는 충분)
export async function visionImage(png: Uint8Array, maxSide = 1536): Promise<{ mimeType: string; data: Uint8Array }> {
  const data = await sharp(png).resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer();
  return { mimeType: "image/jpeg", data: new Uint8Array(data) };
}
