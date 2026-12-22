// 칠판 글 텍스트 객체(순수 계산, 서버·브라우저 공용): 기본 배치, 줄바꿈·들여쓰기, 크기 조절, 줄 모으기.
import { z } from "zod";
import { EDITOR_FONT_VALUES } from "./editorFonts.ts";
import { BOARD_WIDTH, LAYOUT, textWidth, wrapText } from "./layout.ts";

export const BOARD = { width: BOARD_WIDTH, chalk: "#f4f1e8", face: "#1f3a2c", wood: "#6b4423", woodDark: "#4a2e17", maxFont: 96, minFont: 32, fontStep: 4, pad: 0.08, captionFont: 44 } as const;
export const BOARD_TEXT_LIMITS = { maxItems: 60, maxChars: 1000, minFont: 8, maxFont: 300 } as const;

// 패널 좌표(px). x·y = 글 칸 왼쪽 위. w 가 없으면 글에 맞춘 폭(칠판 안쪽 폭을 넘으면 줄바꿈)
export type BoardText = { text: string; x: number; y: number; w?: number; fontSize: number; color: string; fontFamily?: string };
const L = BOARD_TEXT_LIMITS;
export const BoardTextSchema = z.object({
  text: z.string().max(L.maxChars).refine((t) => !!t.trim(), "칠판 글이 비었습니다."),
  x: z.number().min(-4000).max(4000), y: z.number().min(-4000).max(4000), w: z.number().min(1).max(4000).optional(),
  fontSize: z.number().min(L.minFont).max(L.maxFont), color: z.string().regex(/^#[0-9a-fA-F]{6}$/), fontFamily: z.enum(EDITOR_FONT_VALUES).optional(),
});
export const BoardTextsSchema = z.array(BoardTextSchema).max(L.maxItems);

// 글 판서 배치: 96px 에서 4px 씩 줄이며 높이가 들어가는 가장 큰 글꼴. 최소로도 넘치면 최소 글꼴로 위부터(overflow)
export function layoutBoardLines(lines: string[], w: number, h: number) {
  const left = w * BOARD.pad, top = h * BOARD.pad, innerW = w - left * 2, innerH = h - top * 2;
  let font: number = BOARD.minFont;
  let groups: string[][] = [];
  for (let f: number = BOARD.maxFont; f >= BOARD.minFont; f -= BOARD.fontStep) {
    groups = lines.map((l) => (l.trim() ? wrapText(l, innerW, f) : [""]));
    font = f;
    if (groups.flat().length * f * LAYOUT.lineHeight <= innerH) break;
  }
  const lh = font * LAYOUT.lineHeight;
  const rows = groups.flat().length;
  const overflow = rows * lh > innerH;
  return { groups, font, lh, left, innerW, y0: overflow ? top : top + (innerH - rows * lh) / 2, overflow };
}

// 저장된 배치가 없는 칠판 글: 한 줄에 객체 하나, 렌더한 칠판(폭 1600)과 같은 자리·크기로
export function defaultBoardTexts(lines: string[], width: number, height: number): BoardText[] {
  const k = width / BOARD.width;
  const l = layoutBoardLines(lines, BOARD.width, Math.round(height / k));
  const out: BoardText[] = [];
  let row = 0;
  lines.forEach((line, i) => {
    if (line.trim()) out.push({ text: line.trim().replace(/\s+/g, " "), x: l.left * k, y: (l.y0 + row * l.lh) * k, fontSize: l.font * k, color: BOARD.chalk });
    row += l.groups[i].length;
  });
  return out;
}

// 객체의 줄: 글쓴이 줄바꿈은 그대로, 줄 앞 공백은 들여쓰기(감긴 줄도 같은 만큼)
export function boardTextRows(t: BoardText, panelW: number): { text: string; indent: number }[] {
  const max = t.w ?? panelW * (1 - BOARD.pad * 2);
  return t.text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n").flatMap((raw) => {
    const para = raw.trimEnd();
    const body = para.trimStart();
    if (!body) return [{ text: "", indent: 0 }];
    const indent = Math.min(textWidth(para.slice(0, para.length - body.length), t.fontSize), Math.max(0, max - t.fontSize));
    const room = Math.max(t.fontSize, max - indent) + 0.01; // 배율 계산의 소수 오차로 줄이 갈리지 않게
    return (textWidth(body, t.fontSize) <= room ? [body] : wrapText(body, room, t.fontSize)).map((text) => ({ text, indent }));
  });
}

export const clampFont = (v: number) => Math.min(L.maxFont, Math.max(L.minFont, v));
// 편집기에서 끌어 바꾼 배율: 세로가 바뀌었으면(모서리) 글자 크기, 가로만 바뀌었으면(좌우 변) 글 폭
export function scaleBoardText(t: BoardText, sx: number, sy: number, drawnW: number): BoardText {
  if (Math.abs(sy - 1) > 1e-3) return { ...t, fontSize: Math.round(clampFont(t.fontSize * sy) * 10) / 10, ...(t.w ? { w: Math.max(1, t.w * sy) } : {}) };
  if (Math.abs(sx - 1) > 1e-3) return { ...t, w: Math.max(t.fontSize, drawnW * sx) };
  return t;
}

// 매니페스트 board.lines: 객체의 글을 위에서 아래로
export const boardTextLines = (items: BoardText[]): string[] =>
  [...items].sort((a, b) => a.y - b.y || a.x - b.x).flatMap((t) => t.text.split("\n").map((l) => l.trim()).filter(Boolean));
