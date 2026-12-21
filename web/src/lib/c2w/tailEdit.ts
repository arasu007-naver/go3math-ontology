// 말풍선 꼬리 편집의 순수 계산(패널 편집기 핸들·꼬리 방향 버튼). 좌표는 패널 좌표.
import { defaultTail, type BubbleTail, type Rect } from "./layout.ts";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const TAIL_MARGIN = 14; // 밑동 중심이 모서리에서 떨어지는 최소 거리(raster 와 같음)

export const tailOf = (rect: Rect, tail: BubbleTail | undefined, panelH: number): BubbleTail => tail ?? defaultTail(rect, panelH);

// 밑동 중심·꼬리 끝 좌표(raster.bubbleShape 와 같은 규칙)
export function tailPoints(rect: Rect, t: BubbleTail): { base: { x: number; y: number }; tip: { x: number; y: number } } {
  const cx = clamp(rect.x + rect.w * t.at, rect.x + TAIL_MARGIN, rect.x + rect.w - TAIL_MARGIN);
  const edge = t.side === "bottom" ? rect.y + rect.h : rect.y;
  const sg = t.side === "bottom" ? 1 : -1;
  return { base: { x: cx, y: edge }, tip: { x: cx + t.dx, y: edge + sg * t.dy } };
}

// 밑동 핸들을 끈 자리 → 테두리 위에 붙인 자리(가까운 위·아래 변, x 는 [x+14, x+w-14])
export function snapBase(rect: Rect, p: { x: number; y: number }): { side: "top" | "bottom"; x: number; y: number } {
  const side = Math.abs(p.y - rect.y) <= Math.abs(p.y - (rect.y + rect.h)) ? "top" : "bottom";
  return { side, x: clamp(p.x, rect.x + TAIL_MARGIN, rect.x + rect.w - TAIL_MARGIN), y: side === "bottom" ? rect.y + rect.h : rect.y };
}

// 핸들 두 개의 자리 → 새 tail. 끝은 그대로 두고 밑동만 옮긴 경우도 끝의 절대 위치를 지킨다.
export function tailFromHandles(rect: Rect, base: { x: number; y: number }, tip: { x: number; y: number }): BubbleTail {
  const s = snapBase(rect, base);
  const outward = s.side === "bottom" ? tip.y - s.y : s.y - tip.y;
  return { side: s.side, at: clamp((s.x - rect.x) / rect.w, 0, 1), dx: Math.round(tip.x - s.x), dy: Math.round(clamp(outward, 8, 400)) };
}

// 꼬리 방향: dx <= 0 이면 왼쪽
export const tailDir = (t: BubbleTail): "left" | "right" => (t.dx <= 0 ? "left" : "right");
export function withTailDir(t: BubbleTail, dir: "left" | "right"): BubbleTail {
  const m = Math.abs(t.dx) || 24;
  return { ...t, dx: dir === "left" ? -m : m };
}
export const tailDirLabel = (t: BubbleTail, dir: "left" | "right") => `${dir === "left" ? "왼쪽" : "오른쪽"} ${t.side === "bottom" ? "아래" : "위"}`;
