import { inlineFormulas } from "./latex.ts";
import { panelHeightRange } from "./editLimits.ts";
import type { BubbleKind, Panel, Storyboard } from "./types.ts";

// §10 말풍선 배치·줄바꿈, §11 세로 스크롤 레이아웃. 순수 계산(이미지 합성은 이 결과를 따른다).
export const LAYOUT = {
  width: 800, // D7
  gap: 120,
  quizAnswerGap: 400,
  segmentMax: 2000,
  font: 28,
  minFont: 22,
  lineHeight: 1.35,
  pad: 16,
  thumbnailWidth: 400,
} as const;
export const BOARD_WIDTH = 1600; // 판서(칠판) 패널 원본 폭
export const COMPOSE_VERSION = "c2w-compose-v1";
export const RASTER_VERSION = "c2w-raster-v3"; // v2: 수식 상자가 말풍선·내레이션과 겹치지 않게 배치, v3: speech 말풍선 몸통·꼬리를 한 윤곽선으로
export const SEGMENT_MAX_BYTES = 1.5 * 1024 * 1024; // §11 세그먼트당 1.5MB

export type Rect = { x: number; y: number; w: number; h: number };
export type TextAlign = "left" | "center" | "right";
// align: 칸 안 글 정렬(뷰어 편집기에서 정한 것만 있음, 없으면 가운데)
// speech·thought 꼬리: side 변에 붙고, at = rect.x 부터 rect.w 에 대한 밑동 중심 비율(0~1), dx = 밑동 중심에서 끝까지 가로(px), dy = 변에서 바깥쪽 길이(px)
export type BubbleTail = { side: "top" | "bottom"; at: number; dx: number; dy: number };
export const defaultTail = (rect: Rect, panelH: number): BubbleTail => ({ side: rect.y + rect.h + 34 <= panelH ? "bottom" : "top", at: 0.3, dx: -24, dy: 30 });
export type PlacedBubble = { speaker: string | null; kind: BubbleKind; text: string; latex: string[]; rect: Rect; lines: string[]; fontSize: number; align?: TextAlign; tail?: BubbleTail; fontFamily?: string; color?: string };
export type PanelLayer = {
  panelId: string;
  episodeNo: number;
  width: number;
  height: number;
  top: number; // 화 스트립 안의 y
  bubbles: PlacedBubble[];
  formulas: { latex: string; x: number; y: number }[];
  altText: string;
};
export type Segment = { episodeNo: number; no: number; top: number; height: number; panelIds: string[] };
export type QaIssue = { panelId: string | null; code:
    | "bubble_overflow" | "bubble_overlap" | "font_min" | "panel_too_tall" | "panel_ratio" | "segment_cut" | "width" | "alt_missing" | "text_layer_missing"
    | "formula_render_failed" | "formula_overlap" | "segment_too_large"; detail: string };
export type Layout = { width: number; panels: PanelLayer[]; segments: Segment[]; episodeHeights: Record<number, number>; qa: QaIssue[] };

export const ratio = (aspect: string) => {
  const [a, b] = aspect.split(":").map(Number);
  return a > 0 && b > 0 ? a / b : 4 / 3;
};

// 글자 폭 추정(줄바꿈용): 한글·전각 1em, 좁은 문장부호 0.3em, 대문자 0.65em, 그 외 0.55em. 합성 때는 실제 폭을 잰다.
export function textWidth(s: string, font: number): number {
  let w = 0;
  for (const ch of s.replace(/\$/g, "")) {
    w += /[ㄱ-힣　-〿＀-￯]/.test(ch) ? font : ch === " " ? font * 0.3 : /[.,:;!'|il1()[\]]/.test(ch) ? font * 0.3 : /[A-Z]/.test(ch) ? font * 0.65 : font * 0.55;
  }
  return w;
}

// 한국어 어절 단위 줄바꿈. 한 어절이 폭보다 길면 글자 단위로 자른다.
export function wrapText(text: string, maxWidth: number, font: number): string[] {
  const lines: string[] = [];
  let cur = "";
  // $수식$ 은 공백이 있어도 한 어절로 둔다(줄 중간에서 수식을 자르지 않음)
  for (const word of text.match(/(?:[^\s$]*\$[^$]*\$[^\s$]*)+|\S+/g) ?? []) {
    const next = cur ? `${cur} ${word}` : word;
    if (textWidth(next, font) <= maxWidth) {
      cur = next;
      continue;
    }
    if (cur) lines.push(cur);
    if (textWidth(word, font) <= maxWidth || word.includes("$")) cur = word;
    else {
      let piece = "";
      for (const ch of word) {
        if (textWidth(piece + ch, font) > maxWidth && piece) {
          lines.push(piece);
          piece = ch;
        } else piece += ch;
      }
      cur = piece;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// 수식 상자: 말풍선·내레이션·앞 수식과 겹치면 원래 자리에서 가장 가까운 빈자리로 옮긴다(같은 x 에서 위아래 먼저, 그다음 좌우 끝).
// 빈자리가 없으면 원래 자리 그대로 ok=false.
export function placeFormulaBox(want: Rect, obstacles: Rect[], width: number, height: number, gap = 12): { rect: Rect; ok: boolean } {
  const free = (r: Rect) => obstacles.every((o) => !overlaps(r, { x: o.x - gap, y: o.y - gap, w: o.w + gap * 2, h: o.h + gap * 2 }));
  if (free(want)) return { rect: want, ok: true };
  const maxY = Math.max(0, height - want.h);
  const xs = [want.x, 0, Math.max(0, width - want.w)];
  const ys = new Set<number>([0, maxY]);
  for (const o of obstacles) for (const y of [o.y + o.h + gap, o.y - want.h - gap]) if (y >= 0 && y <= maxY) ys.add(Math.round(y));
  for (let y = 0; y <= maxY; y += 10) ys.add(y);
  let best: Rect | null = null;
  let bestD = Infinity;
  for (const x of xs) {
    for (const y of ys) {
      const r = { x, y, w: want.w, h: want.h };
      if (!free(r)) continue;
      const d = Math.abs(y - want.y) + Math.abs(x - want.x) * 2; // 좌우 이동은 더 비싸게(칠판 위치 유지)
      if (d < bestD) [best, bestD] = [r, d];
    }
  }
  return best ? { rect: best, ok: true } : { rect: want, ok: false };
}

export function placeBubbles(p: Panel, width: number, height: number, qa: QaIssue[]): PlacedBubble[] {
  const areas = p.reservedAreas.filter((a) => a.for !== "formula");
  const texts: { speaker: string | null; kind: BubbleKind; text: string }[] = [...p.bubbles.map((b) => ({ speaker: b.speaker, kind: b.kind, text: b.text })), ...(p.narration ? [{ speaker: null, kind: "narration" as const, text: p.narration }] : [])];
  const placed: PlacedBubble[] = [];
  let fallbackY = 0.03;
  texts.forEach((t, i) => {
    const a = areas[i] ?? { x: 0.05, y: fallbackY, w: 0.6, h: 0.18 };
    const rect: Rect = { x: a.x * width, y: a.y * height, w: a.w * width, h: a.h * height };
    const inner = rect.w - LAYOUT.pad * 2;
    let font: number = LAYOUT.font;
    let lines = wrapText(t.text, inner, font);
    const need = () => lines.length * font * LAYOUT.lineHeight + LAYOUT.pad * 2;
    while (need() > rect.h && font > LAYOUT.minFont) {
      font -= 1;
      lines = wrapText(t.text, inner, font);
    }
    if (font === LAYOUT.minFont && need() > rect.h) qa.push({ panelId: p.id, code: "font_min", detail: `말풍선 ${i + 1}: 최소 글자 크기에서도 넘쳐 말풍선을 키웠습니다` });
    if (need() > rect.h) rect.h = need(); // 넘치면 말풍선을 키운다
    if (!areas[i]) {
      // 예약 영역이 없는 말풍선: 글에 맞춰 줄이고, 앞 말풍선과 겹치지 않게 아래로 내린다
      rect.w = Math.min(rect.w, Math.max(...lines.map((l) => textWidth(l, font))) + LAYOUT.pad * 2 + 24);
      rect.h = need();
      for (const prev of placed) if (overlaps(prev.rect, rect)) rect.y = prev.rect.y + prev.rect.h + 40;
      fallbackY = (rect.y + rect.h + 40) / height;
    }
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > width + 0.5 || rect.y + rect.h > height + 0.5) qa.push({ panelId: p.id, code: "bubble_overflow", detail: `말풍선 ${i + 1} 이 패널 밖으로 나갑니다` });
    for (const prev of placed) if (overlaps(prev.rect, rect)) qa.push({ panelId: p.id, code: "bubble_overlap", detail: `말풍선 ${placed.indexOf(prev) + 1}·${i + 1} 이 겹칩니다` });
    placed.push({ speaker: t.speaker, kind: t.kind, text: t.text, latex: inlineFormulas(t.text), rect: round(rect), lines, fontSize: font });
  });
  return placed;
}
const round = (r: Rect): Rect => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });

// 패널 크기: 실제 이미지가 있으면 그 비율, 없으면 aspect. 폭은 LAYOUT.width, 높이는 허용 비율 범위에 맞춘다(넘는 부분은 합성 때 가운데를 남기고 잘린다).
export function layoutStoryboard(sb: Storyboard, imageSize: (panelId: string) => { width: number; height: number } | null = () => null, width: number = LAYOUT.width): Layout {
  const qa: QaIssue[] = [];
  const panels: PanelLayer[] = [];
  const segments: Segment[] = [];
  const episodeHeights: Record<number, number> = {};
  const range = panelHeightRange(width);
  for (const e of sb.episodes) {
    let y = 0;
    let seg: Segment | null = null;
    e.panels.forEach((p, i) => {
      const img = imageSize(p.id);
      const want = Math.round(img ? (width * img.height) / img.width : width / ratio(p.aspect));
      const h = Math.min(range.max, Math.max(range.min, want));
      if (Math.abs(want - h) > h * 0.02) qa.push({ panelId: p.id, code: "panel_ratio", detail: `패널 높이 ${want}px 을 인스타그램 허용 범위(${range.min}~${range.max}px)에 맞춰 ${h}px 로 바꿨습니다` });
      const gap = i === 0 ? 0 : p.quizRole === "answer" ? LAYOUT.quizAnswerGap : LAYOUT.gap;
      const top = y + gap;
      if (h > LAYOUT.segmentMax) qa.push({ panelId: p.id, code: "panel_too_tall", detail: `패널 높이 ${h}px > ${LAYOUT.segmentMax}px` });
      // 세그먼트: 높이 최대 2,000px, 패널 중간을 자르지 않는다(간격은 앞 세그먼트 끝에 붙인다)
      if (!seg || top + h - seg.top > LAYOUT.segmentMax) {
        if (seg) seg.height = top - seg.top;
        seg = { episodeNo: e.no, no: segments.filter((s) => s.episodeNo === e.no).length + 1, top, height: 0, panelIds: [] };
        segments.push(seg);
      }
      seg.panelIds.push(p.id);
      seg.height = top + h - seg.top;
      if (!p.altText?.trim()) qa.push({ panelId: p.id, code: "alt_missing", detail: "altText 없음" });
      panels.push({
        panelId: p.id,
        episodeNo: e.no,
        width,
        height: h,
        top,
        bubbles: placeBubbles(p, width, h, qa),
        formulas: p.formulas.map((f) => ({ latex: f.latex, x: Math.round(f.x * width), y: Math.round(f.y * h) })),
        altText: p.altText,
      });
      y = top + h;
    });
    episodeHeights[e.no] = y;
  }
  // 세그먼트 경계가 패널을 자르지 않는지 확인(T15)
  for (const p of panels) {
    const s = segments.find((x) => x.panelIds.includes(p.panelId))!;
    if (p.top < s.top || p.top + p.height > s.top + s.height) qa.push({ panelId: p.panelId, code: "segment_cut", detail: "세그먼트 경계가 패널을 자릅니다" });
    if (p.width !== width) qa.push({ panelId: p.panelId, code: "width", detail: `폭 ${p.width}` });
  }
  return { width, panels, segments, episodeHeights, qa };
}

// §18 텍스트 레이어: 모든 대사·내레이션·수식이 들어 있는지(T20)
export function textLayerCovers(sb: Storyboard, layout: Layout): QaIssue[] {
  const out: QaIssue[] = [];
  for (const e of sb.episodes) {
    for (const p of e.panels) {
      const l = layout.panels.find((x) => x.panelId === p.id);
      const texts = new Set(l?.bubbles.map((b) => b.text) ?? []);
      const ok = !!l && p.bubbles.every((b) => texts.has(b.text)) && (!p.narration || texts.has(p.narration)) && p.formulas.every((f) => l.formulas.some((x) => x.latex === f.latex));
      if (!ok) out.push({ panelId: p.id, code: "text_layer_missing", detail: "텍스트 레이어에 빠진 대사·수식이 있습니다" });
    }
  }
  return out;
}
