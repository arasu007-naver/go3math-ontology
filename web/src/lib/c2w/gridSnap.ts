// 편집 캔버스 24px 격자 맞춤(옮기기만)
export const GRID = 24;

const snap = (v: number) => Math.round(v / GRID) * GRID;

// 칠판 글(offset)은 글 시작 좌표(left + dx*sx, top + dy*sy)를 격자에 맞춘다
export function snapPos(p: { left: number; top: number }, offset?: { dx: number; dy: number; sx: number; sy: number }): { left: number; top: number } {
  const ox = offset ? offset.dx * offset.sx : 0;
  const oy = offset ? offset.dy * offset.sy : 0;
  return { left: snap(p.left + ox) - ox, top: snap(p.top + oy) - oy };
}
