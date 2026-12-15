"use client";

// 패널 편집 모달: 원본 그림(말풍선 없는 raw)을 바탕으로 말풍선·내레이션·수식 상자를 객체로 올린다. 객체 그림은 서버가
// 게시 패널과 같은 모양(테두리·꼬리·내레이션 상자)으로 그려 준다(render). 끌어 옮기고, 모서리로 크기를 바꾸고,
// 오른쪽 칸에서 글·종류를 고치면(적용) 서버가 다시 그린다. 그 위에 덧그림을 그리고 위·아래를 잘라낸다.
// '확인'을 누르면 보이는 캔버스 그대로의 스냅숏을 보내고, 서버가 잘라 저장소에 두고 패널 그림을 그것으로 바꾼다.
// 원본이 없는 패널(판서 이미지 등)은 게시 그림 위에 덧그림·잘라내기만.
import { useCallback, useRef, useState } from "react";
import type { DraftPanel, EditBubble } from "@/lib/c2w/editDraft";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import type { PanelLayer, PlacedBubble, TextAlign } from "@/lib/c2w/layout";
import type { BubbleKind } from "@/lib/c2w/types";
import FabricCanvasView, { type FabricCanvasHandle } from "./FabricCanvas";
import type { FabricObject } from "./fabricTypes";
import { EditorModal, EditorToolbar, PRIMARY, SECONDARY } from "./EditorParts";
import MathInput from "./MathInput";

// snapshot: 잘라내기 전 패널 크기의 캔버스 PNG(data URL). bubbles·formulas·overlayJson·crop 은 다시 편집할 때 되살릴 편집 상태.
export type PanelEditResult = { snapshot: string; bubbles: EditBubble[]; formulas: PanelLayer["formulas"]; overlayJson: unknown; crop: { top: number; bottom: number } };
// 서버가 그린 객체 그림(x·y 그림 왼쪽 위, url PNG data URL)
export type RenderReq = { width: number; height: number; bubbles: EditBubble[]; formulas: PanelLayer["formulas"] };
export type RenderRes = {
  bubbles: { placed: PlacedBubble; x: number; y: number; w: number; h: number; url: string }[];
  formulas: { latex: string; x: number; y: number; w: number; h: number; url: string }[];
};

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
const ALIGNS: { align: TextAlign; label: string; Icon: typeof AlignLeft }[] = [
  { align: "left", label: "왼쪽 정렬", Icon: AlignLeft },
  { align: "center", label: "가운데 정렬", Icon: AlignCenter },
  { align: "right", label: "오른쪽 정렬", Icon: AlignRight },
];
const MIN_H = 200;

type Sel = { text: string; kind: BubbleKind; align: TextAlign } | null;

export default function PanelEditModal({ width, panel, rawUrl, baseUrl, render, onCancel, onSave }: {
  width: number;
  panel: DraftPanel;
  rawUrl: string | null; // 말풍선 없는 원본(있으면 말풍선을 객체로 편집)
  baseUrl: string; // 원본이 없을 때 바탕(편집 전 게시 그림)
  render: (req: RenderReq) => Promise<RenderRes>; // 말풍선·수식 객체 그림 받기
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
  const [sel, setSel] = useState<Sel>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const fab = () => ref.current?.fabric() ?? null;
  const placedOf = (o: FabricObject) => o.data?.placed as PlacedBubble;
  // 객체 그림의 지금 자리에서 말풍선 칸(rect): 그림 왼쪽 위 + (칸 - 그림) 차이, 크기를 바꿨으면 그 배율만큼
  const rectOf = (o: FabricObject) => {
    const p = placedOf(o);
    const sx = o.scaleX ?? 1, sy = o.scaleY ?? 1;
    return { x: Math.round((o.left ?? 0) + Number(o.data?.dx ?? 0) * sx), y: Math.round((o.top ?? 0) + Number(o.data?.dy ?? 0) * sy), w: Math.round(p.rect.w * sx), h: Math.round(p.rect.h * sy) };
  };

  const imageObj = (url: string) => new Promise<FabricObject>((res) => fab()!.f.Image.fromURL(url, (o) => res(o)));
  const bubbleObj = async (b: RenderRes["bubbles"][number]) => {
    const o = await imageObj(b.url);
    o.set({ left: b.x, top: b.y, role: "bubble", lockRotation: true, lockScalingFlip: true, data: { placed: b.placed, dx: b.placed.rect.x - b.x, dy: b.placed.rect.y - b.y, text: b.placed.text } });
    return o;
  };
  const formulaObj = async (f: RenderRes["formulas"][number]) => {
    const o = await imageObj(f.url);
    o.set({ left: f.x, top: f.y, role: "formula", lockRotation: true, lockScalingX: true, lockScalingY: true, data: { latex: f.latex, text: f.latex } });
    return o;
  };

  // 말풍선 객체를 서버가 새로 그린 것으로 바꾼다(같은 겹침 순서, 선택 유지)
  const rerender = async (o: FabricObject, b: EditBubble) => {
    const s = fab();
    if (!s) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await render({ width, height, bubbles: [b], formulas: [] });
      const n = await bubbleObj(r.bubbles[0]);
      const at = s.canvas.getObjects().indexOf(o);
      s.canvas.remove(o);
      s.canvas.insertAt(n, Math.max(at, 0));
      s.canvas.setActiveObject(n);
      s.canvas.requestRenderAll();
      ref.current?.markChanged();
      setSel({ text: b.text, kind: b.kind, align: b.align ?? "center" });
    } catch (e) {
      setErr(`말풍선을 다시 그리지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const syncSel = () => {
    const o = fab()?.canvas.getActiveObject();
    setSel(o?.role === "bubble" ? { text: placedOf(o).text, kind: placedOf(o).kind, align: placedOf(o).align ?? "center" } : null);
  };

  // 캔버스가 준비되면 층의 말풍선·내레이션·수식을 서버 그림 객체로 올린다(덧그림 JSON 은 initialJson 으로 먼저 올라와 있다)
  const onReady = useCallback(async () => {
    const s = fab();
    if (s && withBubbles && layer) {
      try {
        const r = await render({ width, height, bubbles: layer.bubbles, formulas: layer.formulas });
        for (const b of r.bubbles) s.canvas.add(await bubbleObj(b));
        for (const f of r.formulas) s.canvas.add(await formulaObj(f));
      } catch (e) {
        setErr(`말풍선·수식을 불러오지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
      }
      s.canvas.on("selection:created", () => syncSel());
      s.canvas.on("selection:updated", () => syncSel());
      s.canvas.on("selection:cleared", () => setSel(null));
      s.canvas.on("mouse:dblclick", (e) => {
        if (e.target?.role === "bubble") textRef.current?.focus();
      });
      // 모서리로 크기를 바꾸면 그 칸에 맞춰 글을 다시 놓아 그린다(늘어난 그림 대신)
      s.canvas.on("object:modified", (e) => {
        const o = e.target;
        if (o?.role !== "bubble" || ((o.scaleX ?? 1) === 1 && (o.scaleY ?? 1) === 1)) return;
        const p = placedOf(o);
        void rerender(o, { speaker: p.speaker, kind: p.kind, text: p.text, rect: rectOf(o), align: p.align });
      });
      s.canvas.renderAll();
    }
    ref.current?.resetHistory(); // 원래 말풍선·수식이 실행 취소로 사라지지 않게
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBubble = async () => {
    const s = fab();
    if (!s) return;
    setBusy(true);
    try {
      const r = await render({ width, height, bubbles: [{ speaker: null, kind: "speech", text: "새 말풍선", rect: { x: Math.round(width * 0.1), y: Math.max(crop.top + 20, 20), w: Math.round(width * 0.5), h: 90 } }], formulas: [] });
      const o = await bubbleObj(r.bubbles[0]);
      s.canvas.add(o);
      ref.current?.setTool("select");
      s.canvas.setActiveObject(o);
      s.canvas.requestRenderAll();
      syncSel();
      textRef.current?.select();
    } catch (e) {
      setErr(`말풍선을 만들지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  // 오른쪽 칸의 글·종류·정렬을 선택한 말풍선에 적용(서버가 다시 그림). 글의 줄바꿈은 그대로 줄이 된다
  const applySel = (next: Partial<NonNullable<Sel>>) => {
    const o = fab()?.canvas.getActiveObject();
    if (!o || o.role !== "bubble" || !sel) return;
    const p = placedOf(o);
    const text = (next.text ?? sel.text).replace(/\s+$/, "").replace(/^\s*\n/, "");
    if (!text.trim()) return setErr("말풍선 글이 비었습니다. 지우려면 지우기를 누르세요.");
    const align = next.align ?? sel.align;
    void rerender(o, { speaker: p.speaker, kind: next.kind ?? sel.kind, text, rect: rectOf(o), ...(align === "center" ? {} : { align }) });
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
      const objs = s.canvas.getObjects();
      const bubbles: EditBubble[] = withBubbles ? objs.filter((o) => o.role === "bubble").map((o) => ({ ...placedOf(o), rect: rectOf(o) })) : [];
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
          <button type="button" className={PRIMARY} disabled={!ready || busy} onClick={save}>{busy ? "처리 중…" : "확인"}</button>
        </>
      }
    >
      <EditorToolbar
        canvas={ref}
        colors={COLORS}
        initialColor="#222222"
        extra={
          withBubbles ? (
            <button type="button" className="ml-2 rounded border border-blue-300 bg-blue-50 px-2 py-1 text-sm text-blue-800 hover:bg-blue-100 disabled:opacity-40" disabled={!ready || busy} onClick={() => void addBubble()}>말풍선 추가</button>
          ) : null
        }
      />
      <p className="text-xs text-gray-500">
        {withBubbles
          ? "말풍선·내레이션·수식 상자는 끌어 옮기고, 말풍선은 모서리로 크기를 바꿉니다. 말풍선을 고르면(두 번 누르면 글 칸으로) 오른쪽에서 글·종류를 고칩니다($…$ 는 수식). '확인'을 누르면 보이는 그대로 패널 그림이 됩니다."
          : "이 패널은 말풍선 없는 원본이 없어 덧그림과 잘라내기만 할 수 있습니다. '확인'을 누르면 보이는 그대로 패널 그림이 됩니다."}
      </p>
      <div className="flex items-start gap-3">
        <div className="relative max-h-[70vh] overflow-auto border border-gray-200" style={{ width: width + 2 }}>
          <div className="relative" style={{ width, height }}>
            <FabricCanvasView ref={ref} width={width} height={height} background={{ kind: "image", url: rawUrl ?? baseUrl }} initialJson={panel.overlay} color="#222222" onReady={onReady} />
            <div className="pointer-events-none absolute inset-x-0 top-0 bg-black/45" style={{ height: crop.top }} aria-hidden />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/45" style={{ height: crop.bottom }} aria-hidden />
          </div>
        </div>
        <div className="flex w-52 flex-col gap-4 text-sm">
          {withBubbles && (
            <fieldset className="flex flex-col gap-2" disabled={!sel || busy} data-testid="c2w-bubble-props">
              <legend className="font-medium">말풍선</legend>
              {sel ? (
                <>
                  <label className="flex flex-col gap-1">종류
                    <select aria-label="말풍선 종류" className="rounded border border-gray-300 bg-white px-1 py-1" value={sel.kind} onChange={(e) => applySel({ kind: e.target.value as BubbleKind })}>
                      {KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}
                    </select>
                  </label>
                  <div className="flex items-center gap-1" role="group" aria-label="글 정렬">
                    {ALIGNS.map(({ align, label, Icon }) => (
                      <button
                        key={align}
                        type="button"
                        aria-label={label}
                        title={label}
                        aria-pressed={sel.align === align}
                        className={`rounded border p-1 ${sel.align === align ? "border-gray-800 bg-gray-800 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}
                        onClick={() => applySel({ align })}
                      >
                        <Icon size={16} aria-hidden />
                      </button>
                    ))}
                  </div>
                  <label className="flex flex-col gap-1">글 <span className="text-xs font-normal text-gray-500">Enter 로 줄바꿈</span>
                    <textarea ref={textRef} aria-label="말풍선 글" className="min-h-[96px] rounded border border-gray-300 p-1 text-sm" value={sel.text} onChange={(e) => setSel({ ...sel, text: e.target.value })} />
                  </label>
                  <button type="button" className="self-start rounded bg-gray-800 px-3 py-1 text-white disabled:opacity-40" onClick={() => applySel({ text: sel.text })}>적용</button>
                </>
              ) : (
                <span className="text-xs text-gray-500">캔버스에서 말풍선을 고르세요.</span>
              )}
            </fieldset>
          )}
          <fieldset className="flex flex-col gap-2">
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
      </div>
      <MathInput color="#222222" onInsert={(u, w, h, t) => ref.current?.addImage(u, w, h, t)} />
    </EditorModal>
  );
}
