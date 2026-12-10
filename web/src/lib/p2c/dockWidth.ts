// 개념 독 너비 제한: 최소 320, 최대 min(960, 창 너비의 80%)
export const DOCK_DEFAULT_WIDTH = 384;
export const DOCK_MIN_WIDTH = 320;
export const DOCK_MAX_WIDTH = 960;

export function dockMaxWidth(viewportWidth: number): number {
  return Math.min(DOCK_MAX_WIDTH, Math.floor(viewportWidth * 0.8));
}

export function clampDockWidth(width: number, viewportWidth: number): number {
  const w = Number.isFinite(width) ? width : DOCK_DEFAULT_WIDTH;
  return Math.max(DOCK_MIN_WIDTH, Math.min(dockMaxWidth(viewportWidth), Math.round(w)));
}
