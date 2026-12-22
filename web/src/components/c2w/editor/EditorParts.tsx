"use client";

// 편집 모달 공통: 모달 틀, 도구 막대(선택·연필·지우개·글·도형·색·굵기·실행 취소·잘라내기·복사·붙이기·지우기)
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { clampFont } from "@/lib/c2w/boardText";
import { DEFAULT_EDITOR_FONT, EDITOR_FONTS, cssFamilyOf, ensureFontStyle, loadEditorFont, valueOfCss } from "@/lib/c2w/editorFonts";
import type { DrawTool, FabricCanvasHandle } from "./FabricCanvas";

export function EditorModal({ title, children, footer, onClose, testId }: { title: string; children: ReactNode; footer: ReactNode; onClose: () => void; testId?: string }) {
  useEffect(() => ensureFontStyle(), []); // 글꼴 @font-face 는 문서에 한 번만(편집 모달 공통)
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

export const CHALKS = [
  { name: "분필 흰색", value: "#f4f1e8" },
  { name: "노랑", value: "#ffe27a" },
  { name: "분홍", value: "#ffa8c0" },
  { name: "하늘", value: "#9fd3ff" },
];
const btn = "rounded border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-50 disabled:opacity-40";
const toolBtn = (active: boolean) => (active ? "rounded border border-gray-800 bg-gray-800 px-2 py-1 text-sm text-white" : btn);

export function EditorToolbar({ canvas, colors, initialColor, initialFont = DEFAULT_EDITOR_FONT, extra, onAddText, onColor }: { canvas: RefObject<FabricCanvasHandle | null>; colors: { name: string; value: string }[]; initialColor: string; initialFont?: string /* 모달의 기본 글꼴(EDITOR_FONTS value) */; extra?: ReactNode; onAddText?: () => void /* 글 단추를 대신 처리(칠판 글) */; onColor?: (c: string) => void }) {
  const [tool, setTool] = useState<DrawTool>("select");
  const [color, setColor] = useState(initialColor);
  const [width, setWidth] = useState(4);
  const [font, setFont] = useState(40);
  const [grid, setGrid] = useState(false);
  const [family, setFamily] = useState(initialFont);
  useEffect(() => canvas.current?.onTextSelect((t) => {
    if (!t) return;
    setFont(t.fontSize);
    setFamily(valueOfCss(t.fontFamily)); // 고른 글상자의 글꼴을 보여 준다
  }), [canvas]);
  const pickFont = async (v: string) => {
    setFamily(v);
    await loadEditorFont(v);
    await canvas.current?.setFontFamily(cssFamilyOf(v));
  };
  const pickColor = (v: string) => {
    setColor(v);
    canvas.current?.setColor(v);
    onColor?.(v);
  };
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
      <button type="button" className={btn} onClick={() => { setTool("select"); if (onAddText) onAddText(); else c()?.addText(); }}>{onAddText ? "칠판 글 추가" : "글"}</button>
      {!onAddText && (
        <select aria-label="글꼴" className="max-w-32 rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={family} onChange={(e) => void pickFont(e.target.value)}>
          {EDITOR_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      )}
      {!onAddText && <FontSizeInput value={font} onChange={(v) => { setFont(v); c()?.setFontSize(v); }} />}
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
          onClick={() => pickColor(k.value)}
        />
      ))}
      <input type="color" aria-label="색 직접 고르기" title="색 직접 고르기" className="h-6 w-7 cursor-pointer" value={color} onChange={(e) => pickColor(e.target.value)} />
      <select aria-label="굵기" className="rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={width} onChange={(e) => { setWidth(Number(e.target.value)); c()?.setBrushWidth(Number(e.target.value)); }}>
        {[2, 4, 8, 14].map((w) => <option key={w} value={w}>굵기 {w}</option>)}
      </select>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <button type="button" className={toolBtn(grid)} aria-pressed={grid} title="24px 그리드에 맞춰 옮깁니다" onClick={() => { c()?.setGrid(!grid); setGrid(!grid); }}>그리드</button>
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

// 글자 크기: −/＋ 와 숫자 입력(Enter 나 칸을 벗어날 때 적용)
export function FontSizeInput({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min?: number; max?: number /* 기본: 칠판 글 범위(clampFont) */ }) {
  const clamp = (v: number) => (min === undefined && max === undefined ? clampFont(v) : Math.min(max ?? Infinity, Math.max(min ?? 0, v)));
  const [text, setText] = useState<string | null>(null); // 치는 중인 값
  const commit = (v: number) => {
    setText(null);
    if (Number.isFinite(v) && v > 0 && v !== value) onChange(Math.round(clamp(v)));
  };
  return (
    <span className="inline-flex items-center" role="group" aria-label="글자 크기">
      <button type="button" className={btn} aria-label="글자 작게" onClick={() => commit(value - 4)}>−</button>
      <input
        aria-label="글자 크기(px)"
        inputMode="numeric"
        className="w-12 border-y border-gray-300 bg-white py-1 text-center text-sm"
        value={text ?? String(value)}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== null && commit(parseFloat(text))}
        onKeyDown={(e) => e.key === "Enter" && text !== null && commit(parseFloat(text))}
      />
      <button type="button" className={btn} aria-label="글자 크게" onClick={() => commit(value + 4)}>＋</button>
    </span>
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
