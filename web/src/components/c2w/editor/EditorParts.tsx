"use client";

// 편집 모달 공통: 모달 틀, 도구 막대(선택·연필·지우개·글·도형·색·굵기·실행 취소·잘라내기·복사·붙이기·지우기)
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import type { DrawTool, FabricCanvasHandle } from "./FabricCanvas";

export function EditorModal({ title, children, footer, onClose, testId }: { title: string; children: ReactNode; footer: ReactNode; onClose: () => void; testId?: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={title} data-testid={testId}>
      <div className="flex w-fit max-w-full flex-col gap-3 rounded-lg bg-white p-4 text-gray-900 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" className="rounded px-2 text-gray-500 hover:bg-gray-100" aria-label="닫기" onClick={onClose}>✕</button>
        </div>
        {children}
        <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3">{footer}</div>
      </div>
    </div>
  );
}

const btn = "rounded border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-50 disabled:opacity-40";
const toolBtn = (active: boolean) => (active ? "rounded border border-gray-800 bg-gray-800 px-2 py-1 text-sm text-white" : btn);

export function EditorToolbar({ canvas, colors, initialColor, extra }: { canvas: RefObject<FabricCanvasHandle | null>; colors: { name: string; value: string }[]; initialColor: string; extra?: ReactNode }) {
  const [tool, setTool] = useState<DrawTool>("select");
  const [color, setColor] = useState(initialColor);
  const [width, setWidth] = useState(4);
  const pick = (t: DrawTool) => {
    setTool(t);
    canvas.current?.setTool(t);
  };
  const c = () => canvas.current;
  return (
    <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="편집 도구">
      <button type="button" className={toolBtn(tool === "select")} onClick={() => pick("select")}>선택</button>
      <button type="button" className={toolBtn(tool === "pencil")} onClick={() => pick("pencil")}>연필</button>
      <button type="button" className={toolBtn(tool === "eraser")} onClick={() => pick("eraser")} title="누르거나 끌어 지나간 객체를 지웁니다">지우개</button>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <button type="button" className={btn} onClick={() => { setTool("select"); c()?.addText(); }}>글</button>
      <button type="button" className={btn} onClick={() => { setTool("select"); c()?.addRect(); }}>사각형</button>
      <button type="button" className={btn} onClick={() => { setTool("select"); c()?.addCircle(); }}>원</button>
      <button type="button" className={btn} onClick={() => { setTool("select"); c()?.addLine(); }}>선</button>
      <button type="button" className={btn} onClick={() => { setTool("select"); c()?.addArrow(); }}>화살표</button>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      {colors.map((k) => (
        <button
          key={k.value}
          type="button"
          aria-label={`색 ${k.name}`}
          aria-pressed={color === k.value}
          title={k.name}
          className={`h-6 w-6 rounded-full border-2 ${color === k.value ? "border-blue-500" : "border-gray-300"}`}
          style={{ background: k.value }}
          onClick={() => {
            setColor(k.value);
            c()?.setColor(k.value);
          }}
        />
      ))}
      <select aria-label="굵기" className="rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={width} onChange={(e) => { setWidth(Number(e.target.value)); c()?.setBrushWidth(Number(e.target.value)); }}>
        {[2, 4, 8, 14].map((w) => <option key={w} value={w}>굵기 {w}</option>)}
      </select>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <button type="button" className={btn} onClick={() => c()?.undo()}>실행 취소</button>
      <button type="button" className={btn} onClick={() => c()?.cut()}>잘라내기</button>
      <button type="button" className={btn} onClick={() => c()?.copy()}>복사</button>
      <button type="button" className={btn} onClick={() => c()?.paste()}>붙이기</button>
      <button type="button" className={btn} onClick={() => c()?.deleteSelected()}>지우기</button>
      {extra}
    </div>
  );
}

export const PRIMARY = "rounded bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40";
export const SECONDARY = "rounded border border-gray-300 px-4 py-1.5 text-sm hover:bg-gray-50";

// 편집기 PNG data URL 의 크기(저장 전 클라이언트 점검)
export function pngSize(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res({ width: i.naturalWidth, height: i.naturalHeight });
    i.onerror = () => rej(new Error("그림을 읽지 못했습니다."));
    i.src = dataUrl;
  });
}
