// 뷰어 편집 모드의 서버 그림 처리: 업로드 PNG 검사, 패널 편집 저장(말풍선 다시 굽기 → 덧그림 → 잘라내기), 칠판 바탕.
import "./fontEnv.ts";
import sharp from "sharp";
import { cropLayer, type EditBubble } from "./editDraft.ts";
import { defaultBoardTexts, type BoardText } from "./boardText.ts";
import { inlineFormulas } from "./latex.ts";
import { LAYOUT, placeFormulaBox, wrapText, type PanelLayer, type PlacedBubble, type Rect } from "./layout.ts";
import { mathToSvg } from "./mathSvg.ts";
import { boardFrameSvg, boardTextImage, bubbleSvg } from "./raster.ts";
import { EDIT_LIMITS, panelHeightError, panelHeightRange } from "./editLimits.ts";
import { GateError } from "./runner.ts";

export { EDIT_LIMITS };
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// 편집기에서 내보낸 패널 그림: PNG, 폭 = 웹툰 폭, 높이 = 허용 비율(panelHeightRange), 5MB 이하
export async function checkUploadPng(bytes: Uint8Array, width: number): Promise<{ height: number } | { error: string }> {
  if (bytes.length > EDIT_LIMITS.maxBytes) return { error: `그림이 ${EDIT_LIMITS.maxBytes / 1024 / 1024}MB 를 넘습니다.` };
  if (bytes.length < 8 || PNG_SIG.some((b, i) => bytes[i] !== b)) return { error: "PNG 그림이 아닙니다." };
  let m: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    m = await sharp(bytes).metadata();
  } catch {
    return { error: "PNG 그림을 읽을 수 없습니다." };
  }
  if (m.format !== "png" || !m.width || !m.height) return { error: "PNG 그림을 읽을 수 없습니다." };
  if (m.width !== width) return { error: `그림 폭 ${m.width}px 이 웹툰 폭 ${width}px 과 다릅니다.` };
  const bad = panelHeightError(width, m.height);
  if (bad) return { error: bad };
  return { height: m.height };
}

// 편집기에서 옮긴·고친 말풍선을 합성용으로: 상자 폭에 맞춰 줄바꿈, 글꼴 28→22, 그래도 넘치면 상자를 아래로 키운다(placeBubbles 와 같은 규칙)
// 글꼴·글자색(있을 때만 넘긴다: 없으면 기존 그림 그대로)
const style = (b: EditBubble) => ({ ...(b.fontFamily ? { fontFamily: b.fontFamily } : {}), ...(b.color ? { color: b.color } : {}) });

export function placeEditBubble(b: EditBubble): PlacedBubble {
  const rect = { x: Math.round(b.rect.x), y: Math.round(b.rect.y), w: Math.round(b.rect.w), h: Math.round(b.rect.h) };
  const fixed = b.fontSize !== undefined;
  let font: number = b.fontSize ?? LAYOUT.font;
  if (fixed) rect.w = Math.max(rect.w, Math.ceil(font + LAYOUT.pad * 2)); // 한 글자는 들어가게
  const inner = Math.max(1, rect.w - LAYOUT.pad * 2);
  // 글쓴이가 넣은 줄바꿈은 그 자리에서 나누고(빈 줄도 한 줄), 문단마다 칸 폭에 맞춰 다시 감는다
  const wrap = (f: number) => b.text.replace(/\r\n?/g, "\n").split("\n").flatMap((para) => (para.trim() ? wrapText(para, inner, f) : [""]));
  let lines = wrap(font);
  const need = () => lines.length * font * LAYOUT.lineHeight + LAYOUT.pad * 2;
  while (!fixed && need() > rect.h && font > LAYOUT.minFont) {
    font -= 1;
    lines = wrap(font);
  }
  if (need() > rect.h) rect.h = Math.ceil(need());
  return { speaker: b.speaker, kind: b.kind, text: b.text, latex: inlineFormulas(b.text), rect, lines, fontSize: font, ...(b.align ? { align: b.align } : {}), ...(b.tail ? { tail: b.tail } : {}), ...style(b) };
}

// 패널 편집 저장: 편집기 캔버스 스냅숏(바탕 그림 + 말풍선 + 덧그림, 잘라내기 전 패널 크기)을 그대로 패널 그림으로 쓴다 — 다시 굽지 않는다.
// 위·아래를 잘라내고, 텍스트 층은 편집기 말풍선(bubbles, 없으면 기존 층)을 잘라내기에 맞춰 옮긴다. 잘림선에 걸친 말풍선은 그림에서 그냥 잘리므로 층에서 뺀다.
export async function snapshotPanel(o: { png: Uint8Array; base: PanelLayer; bubbles: EditBubble[] | null; formulas?: PanelLayer["formulas"] | null; crop: { top: number; bottom: number } }): Promise<{ png: Uint8Array; layer: PanelLayer; height: number }> {
  const { width: w, height: h } = o.base;
  if (o.png.length > EDIT_LIMITS.maxBytes) throw new Error(`편집 그림이 ${EDIT_LIMITS.maxBytes / 1024 / 1024}MB 를 넘습니다.`);
  if (!PNG_SIG.every((b, i) => o.png[i] === b)) throw new Error("편집 그림이 PNG 가 아닙니다.");
  const m = await sharp(o.png).metadata().catch(() => null);
  if (!m || m.format !== "png") throw new Error("편집 그림이 PNG 가 아닙니다.");
  if (m.width !== w || m.height !== h) throw new Error(`편집 그림 ${m.width}×${m.height} 이 패널 ${w}×${h} 와 다릅니다.`);
  const top = Math.round(o.crop.top), bottom = Math.round(o.crop.bottom);
  if (top < 0 || bottom < 0) throw new Error("잘라내기 값이 0보다 작습니다.");
  const kept = h - top - bottom;
  const bad = panelHeightError(w, kept);
  if (bad && !(kept === h && h < panelHeightRange(w).min)) throw new Error(bad); // 이미 너무 낮은 기존 패널은 자르지 않으면 그대로 고칠 수 있다
  const png = new Uint8Array(await sharp(o.png).extract({ left: 0, top, width: w, height: h - top - bottom }).png().toBuffer());
  const layer: PanelLayer = { ...o.base, ...(o.bubbles ? { bubbles: o.bubbles.map(toPlaced) } : {}), ...(o.formulas ? { formulas: o.formulas } : {}) };
  return { png, layer: cropLayer(layer, { top, bottom }, h, "drop"), height: h - top - bottom };
}

// 패널 편집기에 올릴 수식 상자: 서버 합성(raster)과 같은 모양(흰 바탕·테두리, 40px)을 PNG 로, 같은 규칙(말풍선·앞 수식과 겹치지 않게)으로 놓는다.
// x·y 는 상자 왼쪽 위. 그리지 못한 수식은 뺀다.
export async function formulaImages(layer: PanelLayer): Promise<{ latex: string; x: number; y: number; w: number; h: number; png: Uint8Array }[]> {
  const taken: Rect[] = layer.bubbles.map((b) => b.rect);
  const out: { latex: string; x: number; y: number; w: number; h: number; png: Uint8Array }[] = [];
  const pad = 10;
  for (const f of layer.formulas) {
    const m = await mathToSvg(f.latex, 40, "#111111", true);
    if (!m) continue;
    const w = Math.ceil(m.width + pad * 2), h = Math.ceil(m.height + pad * 2);
    const want: Rect = { x: Math.max(0, Math.min(layer.width - w, f.x - w / 2)), y: Math.max(0, Math.min(layer.height - h, f.y - h / 2)), w, h };
    const { rect } = placeFormulaBox(want, taken, layer.width, layer.height);
    taken.push(rect);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="#ffffff" fill-opacity="0.92" stroke="#222222" stroke-width="2"/>${m.svg.replace("<svg ", `<svg x="${pad}" y="${pad}" `)}</svg>`;
    out.push({ latex: f.latex, x: Math.round(rect.x), y: Math.round(rect.y), w, h, png: new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()) });
  }
  return out;
}

// 편집기에서 온 말풍선: 이미 놓인 것(lines·fontSize 있음)은 그대로, 아니면 글을 상자에 맞춰 놓는다
export function toPlaced(b: EditBubble): PlacedBubble {
  return b.lines?.length && b.fontSize ? { speaker: b.speaker, kind: b.kind, text: b.text, latex: b.latex ?? [], rect: b.rect, lines: b.lines, fontSize: b.fontSize, ...(b.align ? { align: b.align } : {}), ...(b.tail ? { tail: b.tail } : {}), ...style(b) } : placeEditBubble(b);
}

export type EditObjectImage = { x: number; y: number; w: number; h: number; png: Uint8Array }; // x·y = 그림 왼쪽 위(패널 좌표)

// 패널 편집기 객체: 말풍선·내레이션(서버 합성과 같은 bubbleSvg 를 투명 PNG 로, 모양에 맞춰 잘라냄)과 수식 상자.
// 편집기는 이 그림을 객체로 올려 옮기고, 글·종류·크기를 바꾸면 다시 받는다 — '확인' 스냅숏의 말풍선이 게시 패널과 같은 모양이 된다.
export async function renderEditObjects(o: { width: number; height: number; bubbles: EditBubble[]; formulas: PanelLayer["formulas"] }): Promise<{ bubbles: (EditObjectImage & { placed: PlacedBubble })[]; formulas: (EditObjectImage & { latex: string })[] }> {
  const bubbles: (EditObjectImage & { placed: PlacedBubble })[] = [];
  for (const b of o.bubbles) {
    const placed = toPlaced(b);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}">${await bubbleSvg(placed, o.height)}</svg>`;
    const { data, info } = await sharp(Buffer.from(svg)).png().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 0 }).toBuffer({ resolveWithObject: true });
    bubbles.push({ placed, x: -(info.trimOffsetLeft ?? 0), y: -(info.trimOffsetTop ?? 0), w: info.width, h: info.height, png: new Uint8Array(data) });
  }
  const layer: PanelLayer = { panelId: "", episodeNo: 1, width: o.width, height: o.height, top: 0, bubbles: bubbles.map((b) => b.placed), formulas: o.formulas, altText: "" };
  return { bubbles, formulas: await formulaImages(layer) };
}

// 편집기 JSON 이 상한을 넘으면 사람이 읽을 오류, 아니면 null
export function jsonTooBig(v: unknown, label: string): string | null {
  const n = JSON.stringify(v ?? null).length;
  return n > EDIT_LIMITS.maxJsonChars ? `${label} 데이터가 ${(n / 1e6).toFixed(1)}MB 로 너무 큽니다(최대 ${EDIT_LIMITS.maxJsonChars / 1e6}MB). 수식 그림이나 획을 줄여 주세요.` : null;
}

// 판서 모달의 바탕: 작업 판서 패널과 같은 칠판(나무 테두리 + 초록 칠판)
export async function boardBackgroundPng(width: number, height: number): Promise<Uint8Array> {
  return new Uint8Array(await sharp(Buffer.from(boardFrameSvg(width, height, ""))).png().toBuffer());
}

// 칠판 글(글 판서 패널)의 텍스트 객체. 패널 크기는 잘라내기 전 높이(편집 층)와 초안 폭이다.
type BoardPanel = { id: string; editLayer?: { height: number }; textLayer: { height: number } | null; height: number; board?: { lines: string[]; items?: BoardText[] } };
export const boardHeight = (p: BoardPanel) => p.editLayer?.height ?? p.textLayer?.height ?? p.height;
export type BoardTextObject = { item: BoardText; x: number; y: number; w: number; h: number; url: string };
// POST .../draft/board 본문 처리: items 가 없으면 저장된 배치, 그것도 없으면 줄에서 계산한 기본 배치. 오류는 GateError(400·404)
export async function renderBoardTexts(d: { width: number; panels: BoardPanel[] }, x: { id: string; items?: BoardText[] }): Promise<{ items: BoardTextObject[] }> {
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (!p.board) throw new GateError("칠판 글이 있는 패널이 아닙니다.", 400);
  const items: BoardTextObject[] = [];
  for (const item of x.items ?? p.board.items ?? defaultBoardTexts(p.board.lines, d.width, boardHeight(p))) {
    const { png, ...at } = await boardTextImage(item, d.width);
    items.push({ item, ...at, url: `data:image/png;base64,${Buffer.from(png).toString("base64")}` });
  }
  return { items };
}
