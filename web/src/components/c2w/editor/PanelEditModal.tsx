"use client";

// 패널 편집 모달: 원본 그림(말풍선 없는 raw)을 바탕으로 말풍선을 객체로 옮기고(이동·크기·더블클릭으로 글 고치기·추가·잘라내기/붙이기),
// 그 위에 덧그림을 그리고, 위·아래를 잘라낸다. '확인'을 누르면 보이는 캔버스 그대로(바탕 + 말풍선 + 덧그림)의 스냅숏을 보내고,
// 서버가 잘라내 저장소에 두고 패널 그림을 그것으로 바꾼다. 원본이 없는 패널(판서 이미지 등)은 게시 그림 위에 덧그림·잘라내기만.
import { useCallback, useRef, useState } from "react";
import type { DraftPanel, EditBubble } from "@/lib/c2w/editDraft";
import type { PanelLayer } from "@/lib/c2w/layout";
import type { BubbleKind } from "@/lib/c2w/types";
import FabricCanvasView, { type FabricCanvasHandle } from "./FabricCanvas";
import type { FabricObject } from "./fabricTypes";
import { EditorModal, EditorToolbar, PRIMARY, SECONDARY } from "./EditorParts";
import MathInput from "./MathInput";

// snapshot: 잘라내기 전 패널 크기의 캔버스 PNG(data URL). bubbles·overlayJson·crop 은 다시 편집할 때 되살릴 편집 상태.
export type PanelEditResult = { snapshot: string; bubbles: EditBubble[]; formulas: PanelLayer["formulas"]; overlayJson: unknown; crop: { top: number; bottom: number } };
// 서버가 그린 수식 상자(x·y 왼쪽 위, url PNG data URL)
export type FormulaBox = { latex: string; x: number; y: number; w: number; h: number; url: string };

const KINDS: { kind: BubbleKind; label: string }[] = [
  { kind: "speech", label: "대사" },
  { kind: "thought", label: "생각" },
  { kind: "shout", label: "외침" },
  { kind: "narration", label: "내레이션" },
];
const COLORS = [
  { name: "검정", value: "#222222" },
  { name: "빨강", value: "#e53935" },
  { name: "파랑", value: "#1e4fd8" },
  { name: "흰색", value: "#ffffff" },
];
const MIN_H = 200;
const BUBBLE_FONT = 28;

export default function PanelEditModal({ width, panel, rawUrl, baseUrl, loadFormulas, onCancel, onSave }: {
  width: number;
  panel: DraftPanel;
  rawUrl: string | null; // 말풍선 없는 원본(있으면 말풍선을 객체로 편집)
  baseUrl: string; // 원본이 없을 때 바탕(편집 전 게시 그림)
  loadFormulas: () => Promise<FormulaBox[]>; // 원본 위 편집일 때 수식 상자(원본에는 수식이 없다)
  onCancel: () => void;
  onSave: (r: PanelEditResult) => Promise<void>;
}) {
  const ref = useRef<FabricCanvasHandle>(null);
  const layer: PanelLayer | null = panel.editLayer ?? panel.textLayer;
  const height = layer?.height ?? panel.height; // 잘라내기 전 높이
  const withBubbles = !!rawUrl;
  const [crop, setCrop] = useState(panel.crop ?? { top: 0, bottom: 0 });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [selKind, setSelKind] = useState<BubbleKind | null>(null);

  const bubbleBox = (f: NonNullable<ReturnType<FabricCanvasHandle["fabric"]>>["f"], b: { text: string; kind: BubbleKind; speaker: string | null; x: number; y: number; w: number; h: number }) =>
    new f.Textbox(b.text, {
      left: b.x, top: b.y, width: Math.max(80, b.w), fontSize: BUBBLE_FONT, fill: "#111111", backgroundColor: b.kind === "narration" ? "#fff6d6" : "#ffffff",
      fontFamily: '"Noto Sans KR", sans-serif', lineHeight: 1.35, padding: 8, borderColor: "#1e88e5",
      role: "bubble", data: { kind: b.kind, speaker: b.speaker, h: b.h }, splitByGrapheme: true,
    });

  const syncKind = () => {
    const o = ref.current?.fabric()?.canvas.getActiveObject();
    setSelKind(o?.role === "bubble" ? ((o.data?.kind as BubbleKind) ?? "speech") : null);
  };

  // 캔버스가 준비되면 말풍선 객체를 올린다(덧그림 JSON 은 initialJson 으로 먼저 올라와 있다)
  const onReady = useCallback(async () => {
    const s = ref.current?.fabric();
    if (s && withBubbles && layer) {
      for (const b of layer.bubbles) s.canvas.add(bubbleBox(s.f, { text: b.text, kind: b.kind, speaker: b.speaker, x: b.rect.x, y: b.rect.y, w: b.rect.w, h: b.rect.h }));
      s.canvas.on("selection:created", () => syncKind());
      s.canvas.on("selection:updated", () => syncKind());
      s.canvas.on("selection:cleared", () => setSelKind(null));
      // 수식 상자: 원본에는 수식이 없으므로 서버가 그린 상자를 옮길 수 있는 그림으로 올린다(스냅숏에 그대로 들어간다)
      try {
        for (const fm of await loadFormulas()) {
          const img = await new Promise<FabricObject>((res) => s.f.Image.fromURL(fm.url, (o) => res(o)));
          img.set({ left: fm.x, top: fm.y, role: "formula", data: { latex: fm.latex, text: fm.latex } });
          s.canvas.add(img);
        }
      } catch (e) {
        setErr(`수식을 불러오지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
      }
      s.canvas.renderAll();
    }
    ref.current?.resetHistory(); // 원래 말풍선·수식이 실행 취소로 사라지지 않게
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBubble = () => {
    const s = ref.current?.fabric();
    if (!s) return;
    const o = bubbleBox(s.f, { text: "새 말풍선", kind: "speech", speaker: null, x: width * 0.1, y: Math.max(crop.top + 20, 20), w: width * 0.5, h: 80 });
    s.canvas.add(o);
    ref.current?.setTool("select");
    s.canvas.setActiveObject(o);
    s.canvas.requestRenderAll();
  };

  const setKind = (k: BubbleKind) => {
    const s = ref.current?.fabric();
    const o = s?.canvas.getActiveObject();
    if (!s || !o || o.role !== "bubble") return;
    o.set({ data: { ...(o.data ?? {}), kind: k }, backgroundColor: k === "narration" ? "#fff6d6" : "#ffffff" });
    s.canvas.requestRenderAll();
    ref.current?.markChanged();
    setSelKind(k);
  };

  const maxCrop = height - MIN_H;
  const setCropPart = (part: "top" | "bottom", v: number) =>
    setCrop((c) => {
      const other = part === "top" ? c.bottom : c.top;
      return { ...c, [part]: Math.max(0, Math.min(Math.round(v) || 0, maxCrop - other)) };
    });

  const save = async () => {
    const c = ref.current;
    const s = c?.fabric();
    if (!c || !s) return;
    setBusy(true);
    setErr(null);
    try {
      const isBubble = (o: FabricObject) => o.role === "bubble";
      const objs = s.canvas.getObjects();
      const bubbles: EditBubble[] = withBubbles
        ? objs.filter(isBubble).map((o) => {
            const w = o.getScaledWidth();
            const h = Math.max(o.getScaledHeight(), Number(o.data?.h ?? 0) * (o.scaleY ?? 1));
            return { speaker: (o.data?.speaker as string | null) ?? null, kind: (o.data?.kind as BubbleKind) ?? "speech", text: String(o.text ?? ""), rect: { x: Math.round(o.left ?? 0), y: Math.round(o.top ?? 0), w: Math.round(w), h: Math.round(h) } };
          }).filter((b) => b.text.trim())
        : [];
      const formulas = withBubbles
        ? objs.filter((o) => o.role === "formula").map((o) => ({ latex: String(o.data?.latex ?? ""), x: Math.round((o.left ?? 0) + o.getScaledWidth() / 2), y: Math.round((o.top ?? 0) + o.getScaledHeight() / 2) })).filter((f) => f.latex)
        : [];
      const json = c.toJSON() as { objects: { role?: string }[] };
      const overlayJson = { objects: json.objects.filter((o) => o.role !== "bubble" && o.role !== "formula") }; // 말풍선·수식은 층에서 다시 올린다
      const snapshot = c.toPNG(); // 보이는 그대로(선택 표시는 빼고)
      await onSave({ snapshot, bubbles, formulas, overlayJson, crop });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const kept = height - crop.top - crop.bottom;
  return (
    <EditorModal
      title={`패널 편집 · ${panel.id}`}
      onClose={onCancel}
      testId="c2w-panel-edit-modal"
      footer={
        <>
          {err && <span className="mr-auto text-sm text-red-600" role="alert">{err}</span>}
          <button type="button" className={SECONDARY} onClick={onCancel}>취소</button>
          <button type="button" className={PRIMARY} disabled={!ready || busy} onClick={save}>{busy ? "저장 중…" : "확인"}</button>
        </>
      }
    >
      <EditorToolbar
        canvas={ref}
        colors={COLORS}
        initialColor="#222222"
        extra={
          withBubbles ? (
            <span className="ml-2 flex items-center gap-1">
              <button type="button" className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-sm text-blue-800 hover:bg-blue-100" onClick={addBubble}>말풍선 추가</button>
              <select aria-label="말풍선 종류" className="rounded border border-gray-300 bg-white px-1 py-1 text-sm disabled:opacity-40" disabled={!selKind} value={selKind ?? "speech"} onChange={(e) => setKind(e.target.value as BubbleKind)}>
                {KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}
              </select>
            </span>
          ) : null
        }
      />
      <p className="text-xs text-gray-500">
        {withBubbles ? "말풍선은 끌어 옮기고 모서리로 크기를 바꾸며, 두 번 눌러 글을 고칩니다($…$ 는 수식). '확인'을 누르면 보이는 그대로 패널 그림이 됩니다." : "이 패널은 말풍선 없는 원본이 없어 덧그림과 잘라내기만 할 수 있습니다."}
      </p>
      <div className="flex items-start gap-3">
        <div className="relative max-h-[70vh] overflow-auto border border-gray-200" style={{ width: width + 2 }}>
          <div className="relative" style={{ width, height }}>
            <FabricCanvasView ref={ref} width={width} height={height} background={{ kind: "image", url: rawUrl ?? baseUrl }} initialJson={panel.overlay} color="#222222" onReady={onReady} />
            <div className="pointer-events-none absolute inset-x-0 top-0 bg-black/45" style={{ height: crop.top }} aria-hidden />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/45" style={{ height: crop.bottom }} aria-hidden />
          </div>
        </div>
        <fieldset className="flex w-40 flex-col gap-2 text-sm">
          <legend className="font-medium">잘라내기</legend>
          <label className="flex flex-col gap-1">위 {crop.top}px
            <input type="range" min={0} max={maxCrop} step={10} value={crop.top} onChange={(e) => setCropPart("top", Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1">아래 {crop.bottom}px
            <input type="range" min={0} max={maxCrop} step={10} value={crop.bottom} onChange={(e) => setCropPart("bottom", Number(e.target.value))} />
          </label>
          <span className="text-xs text-gray-500">남는 높이 {kept}px (최소 {MIN_H}px)</span>
          {(crop.top > 0 || crop.bottom > 0) && <button type="button" className="self-start text-xs text-blue-700 underline" onClick={() => setCrop({ top: 0, bottom: 0 })}>되돌리기</button>}
        </fieldset>
      </div>
      <MathInput color="#222222" onInsert={(u, w, h, t) => ref.current?.addImage(u, w, h, t)} />
    </EditorModal>
  );
}
