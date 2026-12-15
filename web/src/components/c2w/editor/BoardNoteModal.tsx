"use client";

// 판서 추가(초록 칠판·분필색·고딕) / 노트 추가(줄 노트·손글씨·짙은 회색) 모달. 저장하면 웹툰 폭 PNG + 캔버스 JSON + 대체 글.
import { useCallback, useRef, useState } from "react";
import { handwriting } from "@/app/fonts";
import FabricCanvasView, { type CanvasBackground, type FabricCanvasHandle } from "./FabricCanvas";
import { EditorModal, EditorToolbar, PRIMARY, SECONDARY, pngSize } from "./EditorParts";
import MathInput from "./MathInput";

export type BoardNoteResult = { png: string; canvas: unknown; altText: string };
type Mode = "board" | "note";

const LOOK = {
  board: {
    title: "판서",
    color: "#f4f1e8", // BOARD.chalk
    font: '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif',
    colors: [
      { name: "분필 흰색", value: "#f4f1e8" },
      { name: "노랑", value: "#ffe27a" },
      { name: "분홍", value: "#ffa8c0" },
      { name: "하늘", value: "#9fd3ff" },
    ],
  },
  note: {
    title: "노트",
    color: "#333333",
    font: handwriting.style.fontFamily,
    colors: [
      { name: "짙은 회색", value: "#333333" },
      { name: "파랑", value: "#1e4fd8" },
      { name: "빨강", value: "#d32f2f" },
      { name: "초록", value: "#2e7d32" },
    ],
  },
} as const;

// 새 패널 높이: 4:3 / 1:1 / 3:4 (폭 기준)
export const panelHeights = (w: number) => [
  { label: "가로 4:3", h: Math.round((w * 3) / 4) },
  { label: "정사각 1:1", h: w },
  { label: "세로 3:4", h: Math.round((w * 4) / 3) },
];

// 대체 글: 글상자 글을 위에서 아래로 이어 붙인다
function altFrom(json: unknown, mode: Mode): string {
  const objs = ((json as { objects?: { type?: string; text?: string; top?: number }[] })?.objects ?? []).filter((o) => o.type === "textbox" && o.text?.trim());
  const text = objs.sort((a, b) => (a.top ?? 0) - (b.top ?? 0)).map((o) => o.text!.trim().replace(/\s+/g, " ")).join(" / ");
  return `${LOOK[mode].title}: ${text || "그림"}`;
}

export default function BoardNoteModal({ mode, width, initial, onCancel, onSave }: {
  mode: Mode;
  width: number;
  initial?: { canvas: unknown; height: number };
  onCancel: () => void;
  onSave: (r: BoardNoteResult) => Promise<void>;
}) {
  const look = LOOK[mode];
  const ref = useRef<FabricCanvasHandle>(null);
  const [height, setHeight] = useState(initial?.height ?? Math.round((width * 3) / 4));
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const background: CanvasBackground = mode === "board" ? { kind: "image", url: `/api/c2w/webtoons/board-bg?w=${width}&h=${height}` } : { kind: "lined" };
  const onReady = useCallback(() => setReady(true), []);

  const save = async () => {
    const c = ref.current;
    if (!c) return;
    setBusy(true);
    setErr(null);
    try {
      const png = c.toPNG();
      const s = await pngSize(png);
      if (s.width !== width) throw new Error(`그림 폭 ${s.width}px 이 웹툰 폭 ${width}px 과 다릅니다.`);
      const canvas = c.toJSON();
      await onSave({ png, canvas, altText: altFrom(canvas, mode) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <EditorModal
      title={`${look.title} ${initial ? "고치기" : "추가"}`}
      onClose={onCancel}
      testId={`c2w-${mode}-modal`}
      footer={
        <>
          {err && <span className="mr-auto text-sm text-red-600" role="alert">{err}</span>}
          <button type="button" className={SECONDARY} onClick={onCancel}>취소</button>
          <button type="button" className={PRIMARY} disabled={!ready || busy} onClick={save}>{busy ? "저장 중…" : "저장"}</button>
        </>
      }
    >
      <EditorToolbar
        canvas={ref}
        colors={[...look.colors]}
        initialColor={look.color}
        extra={
          <select aria-label="패널 비율" className="ml-auto rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={height} onChange={(e) => setHeight(Number(e.target.value))}>
            {panelHeights(width).map((o) => <option key={o.h} value={o.h}>{o.label} ({width}×{o.h})</option>)}
            {!panelHeights(width).some((o) => o.h === height) && <option value={height}>지금 크기 ({width}×{height})</option>}
          </select>
        }
      />
      <div className="max-h-[70vh] overflow-auto border border-gray-200" style={{ width: width + 2 }}>
        <FabricCanvasView ref={ref} width={width} height={height} background={background} initialJson={initial?.canvas} color={look.color} fontFamily={look.font} onReady={onReady} />
      </div>
      <MathInput color={look.color} previewBg={mode === "board" ? "#1f3a2c" : "#ffffff"} fontFamily={look.font} onInsert={(u, w, h) => ref.current?.addImage(u, w, h)} />
    </EditorModal>
  );
}
