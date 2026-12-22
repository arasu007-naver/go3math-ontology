"use client";

// 패널 편집 모달: 원본 그림(말풍선 없는 raw)을 바탕으로 말풍선·내레이션·수식 상자를 객체로 올린다. 객체 그림은 서버가
// 게시 패널과 같은 모양(테두리·꼬리·내레이션 상자)으로 그려 준다(render). 끌어 옮기고, 모서리로 크기를 바꾸고,
// 오른쪽 칸에서 글·종류를 고치면(적용) 서버가 다시 그린다. 그 위에 덧그림을 그리고 위·아래를 잘라낸다.
// '확인'을 누르면 보이는 캔버스 그대로의 스냅숏을 보내고, 서버가 잘라 저장소에 두고 패널 그림을 그것으로 바꾼다.
// 글 판서 패널은 빈 칠판을 바탕으로 칠판 글을 텍스트 객체로 올린다(useBoardTexts).
// 원본이 없는 패널(판서 이미지 등)은 게시 그림 위에 덧그림·잘라내기만.
import { useCallback, useEffect, useRef, useState } from "react";
import type { DraftPanel, EditBubble } from "@/lib/c2w/editDraft";
import { BOARD, BOARD_TEXT_LIMITS, type BoardText } from "@/lib/c2w/boardText";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { type BubbleTail, type PanelLayer, type PlacedBubble, type TextAlign } from "@/lib/c2w/layout";
import { tailDir, tailDirLabel, tailFromHandles, tailOf, tailPoints, snapBase, withTailDir } from "@/lib/c2w/tailEdit";
import type { BubbleKind } from "@/lib/c2w/types";
import FabricCanvasView, { isHandleRole, type FabricCanvasHandle } from "./FabricCanvas";
import type { FabricObject } from "./fabricTypes";
import { CHALKS, EditorModal, EditorToolbar, FontSizeInput, PRIMARY, SECONDARY } from "./EditorParts";
import { EDITOR_FONTS, DEFAULT_EDITOR_FONT } from "@/lib/c2w/editorFonts";
import { panelHeightError, panelHeightRange } from "@/lib/c2w/editLimits";
import MathInput from "./MathInput";
import { BOARD_TEXT, NEW_TEXT, useBoardTexts, type RenderBoardTexts } from "./useBoardTexts";

// snapshot: 잘라내기 전 패널 크기의 캔버스 PNG(data URL). bubbles·formulas·overlayJson·crop 은 다시 편집할 때 되살릴 편집 상태.
export type PanelEditResult = { snapshot: string; bubbles: EditBubble[]; formulas: PanelLayer["formulas"]; overlayJson: unknown; crop: { top: number; bottom: number }; withBubbles: boolean; boardItems?: BoardText[] };
// 서버가 그린 객체 그림(x·y 그림 왼쪽 위, url PNG data URL)
export type RenderReq = { width: number; height: number; bubbles: EditBubble[]; formulas: PanelLayer["formulas"] };
export type RenderRes = {
  bubbles: { placed: PlacedBubble; x: number; y: number; w: number; h: number; url: string }[];
  formulas: { latex: string; x: number; y: number; w: number; h: number; url: string }[];
};

const BOARD_HINT = "칠판 글은 끌어 옮기고, 모서리로 글자 크기를, 좌우 변으로 글 폭을 바꿉니다. 고르면 오른쪽에서 글·크기·색을 고칩니다(Shift 를 누르고 여러 개를 고를 수 있습니다).";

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
const BUBBLE_INK = "#111111"; // 글 색이 없는 말풍선의 기본 글자색(서버 INK)
const BUBBLE_FONT = { min: 8, max: 80 } as const; // Bubble 스키마의 fontSize 범위
// 다시 그릴 때 글꼴·글자색을 잃지 않게 함께 보낸다(없으면 보내지 않아 기본 그림)
const styleOf = (p: { fontFamily?: string; color?: string }) => ({ ...(p.fontFamily ? { fontFamily: p.fontFamily } : {}), ...(p.color ? { color: p.color } : {}) });

type Sel = { text: string; kind: BubbleKind; align: TextAlign; fontSize: number; color: string; fontFamily: string; tail?: BubbleTail } | null; // tail: speech·thought 의 지금 꼬리(없으면 기본값)

export default function PanelEditModal({ width, panel, rawUrl, baseUrl, render, renderBoard, onCancel, onSave }: {
  width: number;
  panel: DraftPanel;
  rawUrl: string | null; // 말풍선 없는 원본(있으면 말풍선을 객체로 편집)
  baseUrl: string; // 원본이 없을 때 바탕(편집 전 게시 그림)
  render: (req: RenderReq) => Promise<RenderRes>; // 말풍선·수식 객체 그림 받기
  renderBoard?: RenderBoardTexts; // 칠판 글 객체 그림 받기(panel.board 가 있을 때)
  onCancel: () => void;
  onSave: (r: PanelEditResult) => Promise<void>;
}) {
  const ref = useRef<FabricCanvasHandle>(null);
  const layer: PanelLayer | null = panel.editLayer ?? panel.textLayer;
  const height = layer?.height ?? panel.height; // 잘라내기 전 높이
  const [crop, setCrop] = useState(panel.crop ?? { top: 0, bottom: 0 });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const boardMode = !!panel.board && !!renderBoard; // 글 판서 패널: 빈 칠판 위에 칠판 글을 텍스트 객체로
  const withBubbles = !!rawUrl || boardMode;
  const board = useBoardTexts(ref, renderBoard, setErr);
  const boardTextRef = useRef<HTMLTextAreaElement>(null);
  const selectNew = useRef(false); // 새 칠판 글을 넣으면 글 칸이 뜨자마자 전체 선택
  useEffect(() => {
    if (!selectNew.current || !boardTextRef.current || board.sel?.text !== NEW_TEXT) return;
    selectNew.current = false;
    boardTextRef.current.select();
  }, [board.sel]);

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

  // 꼬리 핸들(밑동·끝): 선택한 speech·thought 말풍선 위에 올리는 편집 도구. 편집 상태가 아니라 기록·저장·스냅숏에 들어가지 않는다.
  const tailTarget = useRef<FabricObject | null>(null);
  const clearHandles = () => {
    const s = fab();
    if (!s) return;
    for (const h of s.canvas.getObjects().filter((x) => isHandleRole(x.role))) s.canvas.remove(h);
    tailTarget.current = null;
  };
  const hasTail = (p: PlacedBubble) => p.kind === "speech" || p.kind === "thought";
  const tailPos = (o: FabricObject) => tailPoints(rectOf(o), tailOf(rectOf(o), placedOf(o).tail, height));
  const showHandles = (o: FabricObject) => {
    const s = fab();
    clearHandles();
    if (!s || !hasTail(placedOf(o))) return;
    const { base, tip } = tailPos(o);
    const mk = (role: string, at: { x: number; y: number }, fill: string) =>
      new s.f.Circle({ radius: 7, left: at.x, top: at.y, originX: "center", originY: "center", fill, stroke: "#ffffff", strokeWidth: 2, hasControls: false, hasBorders: false, lockRotation: true, lockScalingX: true, lockScalingY: true, role, selectable: true, evented: true });
    s.canvas.add(mk("tail-base", base, "#1e4fd8"), mk("tail-tip", tip, "#e53935"));
    tailTarget.current = o;
    s.canvas.requestRenderAll();
  };
  const placeHandles = (o: FabricObject, visible: boolean) => {
    const s = fab();
    if (!s) return;
    const { base, tip } = tailPos(o);
    for (const h of s.canvas.getObjects()) {
      if (h.role === "tail-base") h.set({ left: base.x, top: base.y, visible });
      if (h.role === "tail-tip") h.set({ left: tip.x, top: tip.y, visible });
      if (isHandleRole(h.role)) h.setCoords();
    }
    s.canvas.requestRenderAll();
  };
  const handleCenter = (role: string) => {
    const h = fab()?.canvas.getObjects().find((x) => x.role === role);
    return { x: h?.left ?? 0, y: h?.top ?? 0 };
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
      clearHandles();
      const at = s.canvas.getObjects().indexOf(o);
      s.canvas.remove(o);
      s.canvas.insertAt(n, Math.max(at, 0));
      s.canvas.setActiveObject(n);
      s.canvas.requestRenderAll();
      ref.current?.markChanged();
      setSel(selOf(n));
    } catch (e) {
      setErr(`말풍선을 다시 그리지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const selOf = (o: FabricObject): NonNullable<Sel> => {
    const p = placedOf(o);
    return { text: p.text, kind: p.kind, align: p.align ?? "center", fontSize: p.fontSize, color: p.color ?? BUBBLE_INK, fontFamily: p.fontFamily ?? DEFAULT_EDITOR_FONT, ...(hasTail(p) ? { tail: tailOf(p.rect, p.tail, height) } : {}) };
  };
  const syncSel = () => {
    const o = fab()?.canvas.getActiveObject();
    if (boardMode) board.sync();
    if (o && isHandleRole(o.role)) return; // 핸들을 잡아도 말풍선 선택은 그대로
    if (o?.role === "bubble") {
      setSel(selOf(o));
      showHandles(o);
    } else {
      clearHandles();
      setSel(null);
    }
  };

  // 캔버스가 준비되면 층의 말풍선·내레이션·수식을 서버 그림 객체로 올린다(덧그림 JSON 은 initialJson 으로 먼저 올라와 있다)
  const onReady = useCallback(async () => {
    const s = fab();
    if (s && withBubbles) {
      if (boardMode) {
        try {
          await board.load();
        } catch (e) {
          // 저장하면 칠판 글이 사라지므로 '확인'을 열지 않는다
          return setErr(`칠판 글을 불러오지 못했습니다. 닫고 다시 열어 주세요: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      if (layer) try {
        const r = await render({ width, height, bubbles: layer.bubbles, formulas: layer.formulas });
        for (const b of r.bubbles) s.canvas.add(await bubbleObj(b));
        for (const f of r.formulas) s.canvas.add(await formulaObj(f));
      } catch (e) {
        setErr(`말풍선·수식을 불러오지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
      }
      s.canvas.on("selection:created", () => syncSel());
      s.canvas.on("selection:updated", () => syncSel());
      s.canvas.on("selection:cleared", () => {
        clearHandles();
        setSel(null);
        if (boardMode) board.sync();
      });
      s.canvas.on("object:moving", (e) => {
        const o = e.target;
        if (o?.role === "bubble") placeHandles(o, false);
        else if (o?.role === "tail-base" && tailTarget.current) {
          const q = snapBase(rectOf(tailTarget.current), { x: o.left ?? 0, y: o.top ?? 0 });
          o.set({ left: q.x, top: q.y });
        }
      });
      s.canvas.on("object:scaling", (e) => {
        if (e.target?.role === "bubble") placeHandles(e.target, false);
      });
      s.canvas.on("mouse:dblclick", (e) => {
        if (e.target?.role === "bubble") textRef.current?.focus();
        if (e.target?.role === BOARD_TEXT) boardTextRef.current?.focus();
      });
      // 모서리로 크기를 바꾸면 그 칸에 맞춰 글을 다시 놓아 그린다(늘어난 그림 대신)
      s.canvas.on("object:modified", (e) => {
        const o = e.target;
        if (boardMode) board.onModified(o);
        if (o && isHandleRole(o.role) && tailTarget.current) {
          const b = tailTarget.current;
          const tail = tailFromHandles(rectOf(b), handleCenter("tail-base"), handleCenter("tail-tip"));
          const p = placedOf(b);
          void rerender(b, { speaker: p.speaker, kind: p.kind, text: p.text, rect: rectOf(b), align: p.align, fontSize: p.fontSize, tail, ...styleOf(p) });
          return;
        }
        if (o?.role !== "bubble") return;
        if ((o.scaleX ?? 1) === 1 && (o.scaleY ?? 1) === 1) return placeHandles(o, true); // 옮기기만 했으면 핸들을 새 자리에
        const p = placedOf(o);
        // 글자 크기(fontSize)는 그대로 두고 그 글꼴로 줄만 다시 감는다(lines 는 보내지 않는다)
        void rerender(o, { speaker: p.speaker, kind: p.kind, text: p.text, rect: rectOf(o), align: p.align, fontSize: p.fontSize, tail: p.tail, ...styleOf(p) });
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
    void rerender(o, { speaker: p.speaker, kind: next.kind ?? sel.kind, text, rect: rectOf(o), ...(align === "center" ? {} : { align }), fontSize: p.fontSize, tail: p.tail, ...styleOf(p) });
  };

  // 글자 크기·색·글꼴: 고르면 곧바로 다시 그린다. 크기는 lines 없이 새 fontSize 만 보내 서버가 그 크기로 줄을 감고 필요하면 높이를 키운다
  const applyStyle = (next: { fontSize?: number; color?: string; fontFamily?: string }) => {
    const o = fab()?.canvas.getActiveObject();
    if (!o || o.role !== "bubble") return;
    const p = placedOf(o);
    const text = p.text;
    const merged = { fontFamily: next.fontFamily ?? p.fontFamily, color: next.color ?? p.color };
    void rerender(o, { speaker: p.speaker, kind: p.kind, text, rect: rectOf(o), align: p.align, fontSize: next.fontSize ?? p.fontSize, tail: p.tail, ...styleOf(merged) });
  };

  // 꼬리 방향(왼쪽/오른쪽): dx 부호만 뒤집는다
  const applyTailDir = (dir: "left" | "right") => {
    const o = fab()?.canvas.getActiveObject();
    if (!o || o.role !== "bubble") return;
    const p = placedOf(o);
    const rect = rectOf(o);
    void rerender(o, { speaker: p.speaker, kind: p.kind, text: p.text, rect, align: p.align, fontSize: p.fontSize, tail: withTailDir(tailOf(rect, p.tail, height), dir), ...styleOf(p) });
  };

  const kept = height - crop.top - crop.bottom;
  const addBoardText = async () => {
    try {
      // 맨 아래 칠판 글 다음 줄에, 자리가 없으면 가운데쯤에
      const bottoms = (fab()?.canvas.getObjects() ?? []).filter((o) => o.role === BOARD_TEXT).map((o) => (o.top ?? 0) + o.getScaledHeight());
      const below = Math.round(Math.max(crop.top + height * BOARD.pad, ...bottoms));
      selectNew.current = true;
      await board.add({ x: Math.round(width * BOARD.pad), y: below + 60 < height - crop.bottom - height * 0.05 ? below : crop.top + Math.round(kept * 0.4) });
    } catch (e) {
      setErr(`칠판 글을 추가하지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const range = panelHeightRange(width);
  const maxCrop = Math.max(0, height - range.min);
  // 이미 너무 낮은 기존 패널은 자르지 않으면 그대로 저장할 수 있다(서버 snapshotPanel 과 같은 규칙)
  const heightErr = kept === height && height < range.min ? null : panelHeightError(width, kept);
  const setCropPart = (part: "top" | "bottom", v: number) =>
    setCrop((c) => {
      const other = part === "top" ? c.bottom : c.top;
      return { ...c, [part]: Math.max(0, Math.min(Math.round(v) || 0, maxCrop - other)) };
    });

  const save = async () => {
    const c = ref.current;
    const s = c?.fabric();
    if (!c || !s) return;
    if (heightErr) return setErr(`${heightErr} 잘라내기를 조정해 주세요.`);
    setBusy(true);
    setErr(null);
    try {
      s.canvas.discardActiveObject(); // 묶음 선택 안의 좌표는 묶음 기준이라 풀고 읽는다
      const boardItems = boardMode ? await board.collect() : undefined;
      const objs = s.canvas.getObjects();
      const bubbles: EditBubble[] = withBubbles ? objs.filter((o) => o.role === "bubble").map((o) => ({ ...placedOf(o), rect: rectOf(o) })) : [];
      const formulas = withBubbles
        ? objs.filter((o) => o.role === "formula").map((o) => ({ latex: String(o.data?.latex ?? ""), x: Math.round((o.left ?? 0) + o.getScaledWidth() / 2), y: Math.round((o.top ?? 0) + o.getScaledHeight() / 2) })).filter((f) => f.latex)
        : [];
      const json = c.toJSON() as { objects: { role?: string }[] };
      const overlayJson = { objects: json.objects.filter((o) => o.role !== "bubble" && o.role !== "formula" && o.role !== BOARD_TEXT && !isHandleRole(o.role)) }; // 말풍선·수식·칠판 글은 따로 저장한 것에서 다시 올린다
      const snapshot = c.toPNG(); // 보이는 그대로(선택 표시는 빼고)
      await onSave({ snapshot, bubbles, formulas, overlayJson, crop, withBubbles, ...(boardItems ? { boardItems } : {}) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const drawColor = boardMode ? BOARD.chalk : "#222222";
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
        colors={boardMode ? [...CHALKS, ...COLORS] : COLORS}
        initialColor={drawColor}
        {...(boardMode ? { onAddText: () => ready && void addBoardText(), onColor: (c: string) => void board.patch({ color: c }) } : {})}
        extra={
          withBubbles ? (
            <button type="button" className="ml-2 rounded border border-blue-300 bg-blue-50 px-2 py-1 text-sm text-blue-800 hover:bg-blue-100 disabled:opacity-40" disabled={!ready || busy} onClick={() => void addBubble()}>말풍선 추가</button>
          ) : null
        }
      />
      <p className="text-xs text-gray-500">
        {withBubbles
          ? "말풍선·내레이션·수식 상자는 끌어 옮기고, 말풍선은 모서리로 크기를 바꿉니다. 말풍선을 고르면 꼬리 밑동(테두리 위)과 끝을 끌어 옮기고, 오른쪽에서 꼬리 방향을 고릅니다. 크기를 바꿔도 글자 크기는 그대로입니다. 말풍선을 고르면(두 번 누르면 글 칸으로) 오른쪽에서 글·종류를 고칩니다($…$ 는 수식). '확인'을 누르면 보이는 그대로 패널 그림이 됩니다."
          : "이 패널은 말풍선 없는 원본이 없어 덧그림과 잘라내기만 할 수 있습니다. '확인'을 누르면 보이는 그대로 패널 그림이 됩니다."}
        {boardMode && ` ${BOARD_HINT}`}
      </p>
      <div className="flex items-start gap-3">
        <div className="relative max-h-[70vh] overflow-auto border border-gray-200" style={{ width: width + 2 }}>
          <div className="relative" style={{ width, height }}>
            <FabricCanvasView ref={ref} width={width} height={height} background={{ kind: "image", url: boardMode ? `/api/c2w/webtoons/board-bg?w=${width}&h=${height}` : (rawUrl ?? baseUrl) }} initialJson={panel.overlay} color={drawColor} onReady={onReady} />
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
                  {sel.tail && (
                    <div className="flex flex-col gap-1">
                      <span>꼬리 방향</span>
                      <div className="flex items-center gap-1" role="group" aria-label="꼬리 방향">
                        {(["left", "right"] as const).map((dir) => (
                          <button
                            key={dir}
                            type="button"
                            aria-label={dir === "left" ? "꼬리 왼쪽" : "꼬리 오른쪽"}
                            aria-pressed={tailDir(sel.tail!) === dir}
                            className={`rounded border px-2 py-1 text-xs ${tailDir(sel.tail!) === dir ? "border-gray-800 bg-gray-800 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}
                            onClick={() => applyTailDir(dir)}
                          >
                            {tailDirLabel(sel.tail!, dir)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <label className="flex flex-col gap-1">글꼴
                    <select aria-label="말풍선 글꼴" className="rounded border border-gray-300 bg-white px-1 py-1" value={sel.fontFamily} onChange={(e) => applyStyle({ fontFamily: e.target.value })}>
                      {EDITOR_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                  </label>
                  <div className="flex items-center gap-2">크기 <FontSizeInput value={sel.fontSize} min={BUBBLE_FONT.min} max={BUBBLE_FONT.max} onChange={(v) => applyStyle({ fontSize: v })} /></div>
                  <div className="flex flex-wrap items-center gap-1">색
                    {COLORS.map((k) => (
                      <button key={k.value} type="button" aria-label={`말풍선 글 색 ${k.name}`} title={k.name} aria-pressed={sel.color.toLowerCase() === k.value} className={`h-6 w-6 rounded-full border-2 ${sel.color.toLowerCase() === k.value ? "border-blue-500" : "border-gray-300"}`} style={{ background: k.value }} onClick={() => applyStyle({ color: k.value })} />
                    ))}
                    <input type="color" aria-label="말풍선 글 색 직접 고르기" className="h-6 w-7 cursor-pointer" value={sel.color} onChange={(e) => applyStyle({ color: e.target.value })} />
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
          {boardMode && (
            <fieldset className="flex flex-col gap-2" disabled={!ready || busy} data-testid="c2w-board-props">
              <legend className="font-medium">칠판 글</legend>
              {board.sel ? (
                <>
                  {board.sel.count === 1 ? (
                    <label className="flex flex-col gap-1">글 <span className="text-xs font-normal text-gray-500">$…$ 는 수식, 줄 앞 공백은 들여쓰기</span>
                      <textarea ref={boardTextRef} aria-label="칠판 글" className="min-h-[96px] rounded border border-gray-300 p-1 text-sm" maxLength={BOARD_TEXT_LIMITS.maxChars} value={board.sel.text} onChange={(e) => board.setText(e.target.value)} />
                    </label>
                  ) : (
                    <span className="text-xs text-gray-500">{board.sel.count}개를 함께 바꿉니다.</span>
                  )}
                  <label className="flex flex-col gap-1">글꼴
                    <select aria-label="칠판 글 글꼴" className="rounded border border-gray-300 bg-white px-1 py-1" value={board.sel.fontFamily} onChange={(e) => e.target.value && void board.patch({ fontFamily: e.target.value })}>
                      {board.sel.fontFamily === "" && <option value="">(서로 다름)</option>}
                      {EDITOR_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                  </label>
                  <div className="flex items-center gap-2">크기 <FontSizeInput value={board.sel.fontSize} onChange={(v) => void board.patch({ fontSize: v })} /></div>
                  <div className="flex items-center gap-1">색
                    {CHALKS.map((k) => (
                      <button key={k.value} type="button" aria-label={`칠판 글 색 ${k.name}`} title={k.name} aria-pressed={board.sel!.color === k.value} className={`h-6 w-6 rounded-full border-2 ${board.sel!.color === k.value ? "border-blue-500" : "border-gray-300"}`} style={{ background: k.value }} onClick={() => void board.patch({ color: k.value })} />
                    ))}
                    <input type="color" aria-label="칠판 글 색 직접 고르기" className="h-6 w-7 cursor-pointer" value={board.sel.color} onChange={(e) => void board.patch({ color: e.target.value })} />
                  </div>
                </>
              ) : (
                <span className="text-xs text-gray-500">캔버스에서 칠판 글을 고르거나 위의 &apos;칠판 글 추가&apos;를 누르세요.</span>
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
            <span className={`text-xs ${heightErr ? "text-red-600" : "text-gray-500"}`}>남는 높이 {kept}px (허용 {range.min}~{range.max}px)</span>
            {(crop.top > 0 || crop.bottom > 0) && <button type="button" className="self-start text-xs text-blue-700 underline" onClick={() => setCrop({ top: 0, bottom: 0 })}>되돌리기</button>}
          </fieldset>
        </div>
      </div>
      <MathInput color={drawColor} previewBg={boardMode ? BOARD.face : undefined} onInsert={(u, w, h, t) => ref.current?.addImage(u, w, h, t)} />
    </EditorModal>
  );
}
