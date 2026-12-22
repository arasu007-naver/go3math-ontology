"use client";

// c2w 편집기 캔버스. tutor-web PortraitModeCanvas(topic-portrait-note-board)에서 필요한 것만 옮겼다:
// 바탕(색·그림·줄 노트), 선택·연필·지우개, 글상자·도형·화살표, 그림(수식) 넣기, 잘라내기·복사·붙이기·지우기, 실행 취소, JSON·PNG 내보내기.
// 업로드·녹화·장면·돋보기 코드는 가져오지 않았다. fabric 은 npm 패키지를 브라우저에서만 동적 import 한다.
import { GRID, snapPos } from "@/lib/c2w/gridSnap";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { loadFabric, type FabricCanvas as FCanvas, type FabricNamespace, type FabricObject } from "./fabricTypes";

export type TextInfo = { fontSize: number; fontFamily: string };
export type DrawTool = "select" | "pencil" | "eraser";
export type CanvasBackground = { kind: "color"; color: string } | { kind: "image"; url: string } | { kind: "lined" } | { kind: "none" };

export type FabricCanvasHandle = {
  fabric(): { f: FabricNamespace; canvas: FCanvas } | null;
  setTool(t: DrawTool): void;
  setColor(c: string): void;
  setBrushWidth(w: number): void;
  setFontSize(px: number): void; // 새 글상자와 고른 글상자의 글자 크기
  setFontFamily(family: string): Promise<void>; // 새 글상자와 고른 글상자(칠판 글 제외)의 글꼴(CSS font-family). 글꼴을 받은 뒤 적용한다
  onTextSelect(cb: (info: TextInfo | null) => void): () => void; // 글상자를 고르거나 크기·글꼴을 바꾸면 그 글자 크기·글꼴(아니면 null)
  addText(initial?: string): void;
  addRect(): void;
  addCircle(): void;
  addLine(): void;
  addArrow(): void;
  addImage(dataUrl: string, w: number, h: number, text?: string): void; // text: 대체 글용 원래 글(수식)
  deleteSelected(): void;
  copy(): void;
  cut(): void;
  paste(): void;
  undo(): void;
  canUndo(): boolean;
  markChanged(): void; // 객체 속성만 바꾼 뒤(색·말풍선 종류) 실행 취소 기록을 남긴다
  resetHistory(): void; // 지금 상태를 실행 취소의 시작점으로(처음에 올린 객체가 실행 취소로 사라지지 않게)
  toJSON(): unknown; // 바탕은 빼고 객체만
  setGrid(on: boolean): void; // 24px 그리드 보이기(켜져 있으면 옮길 때 격자에 맞춤). 객체·JSON·기록·PNG 에 들어가지 않는다
  isGridOn(): boolean;
  toPNG(o?: { transparent?: boolean; hide?: (o: FabricObject) => boolean }): string;
};

type Props = {
  width: number;
  height: number;
  background: CanvasBackground;
  initialJson?: unknown;
  color?: string;
  fontFamily?: string;
  onReady?: () => void;
  onChange?: () => void;
  className?: string;
};

// 말풍선 꼬리 핸들은 편집 상태가 아니다: 기록·JSON·스냅숏에 넣지 않는다
export { GRID };
export const isHandleRole = (role?: string) => role === "tail-base" || role === "tail-tip";
const editObjects = (cv: { toJSON(p?: string[]): { objects: unknown[] } }) => (cv.toJSON(EXTRA).objects as { role?: string }[]).filter((o) => !isHandleRole(o.role));
const EXTRA = ["id", "role", "data", "selectable", "evented"]; // JSON 에 남길 사용자 속성

// 노트 바탕: 흰 종이, 파란 가로줄(40px), 빨간 세로 여백선
function linedPaper(w: number, h: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, w, h);
  x.strokeStyle = "#a9c4eb";
  x.lineWidth = 1;
  for (let y = 60; y < h; y += 40) {
    x.beginPath();
    x.moveTo(0, y + 0.5);
    x.lineTo(w, y + 0.5);
    x.stroke();
  }
  x.strokeStyle = "#e57373";
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(72, 0);
  x.lineTo(72, h);
  x.stroke();
  return c.toDataURL("image/png");
}

const FabricCanvasView = forwardRef<FabricCanvasHandle, Props>(function FabricCanvasView({ width, height, background, initialJson, color = "#222222", fontFamily = '"Noto Sans KR", sans-serif', onReady, onChange, className }, ref) {
  const elRef = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ f: FabricNamespace; canvas: FCanvas } | null>(null);
  const tool = useRef<DrawTool>("select");
  const colorRef = useRef(color);
  const brushW = useRef(4);
  const fontPx = useRef(40);
  const textListeners = useRef(new Set<(info: TextInfo | null) => void>());
  const fontFam = useRef(fontFamily); // 새 글상자의 글꼴(도구 막대에서 바꾼다)
  const history = useRef<string[]>([]);
  const restoring = useRef(false);
  const clipboard = useRef<FabricObject | null>(null);
  const erasing = useRef(false);
  const gridOn = useRef(false);
  const cb = useRef({ onReady, onChange, fontFamily });
  cb.current = { onReady, onChange, fontFamily };

  const snapshot = (e?: { target?: FabricObject }) => {
    const c = st.current?.canvas;
    if (!c || restoring.current || isHandleRole(e?.target?.role)) return;
    // 칠판 글의 크기 조절은 다시 그린 뒤(markChanged) 한 번만 기록한다
    if (e?.target?.role === "board-text" && ((e.target.scaleX ?? 1) !== 1 || (e.target.scaleY ?? 1) !== 1)) return;
    history.current.push(JSON.stringify({ objects: editObjects(c) }));
    if (history.current.length > 60) history.current.shift();
    cb.current.onChange?.();
  };

  const applyBackground = (f: FabricNamespace, c: FCanvas, bg: CanvasBackground, done?: () => void) => {
    const setImg = (url: string) =>
      f.Image.fromURL(url, (img) => {
        // 서버 합성(composePanel: resize fit cover, 가운데)과 같게: 비율을 지켜 꽉 채우고 넘치는 쪽은 가운데 기준으로 잘린다
        const iw = img.width || 1, ih = img.height || 1;
        const k = Math.max(c.getWidth() / iw, c.getHeight() / ih);
        img.set({ selectable: false, evented: false, scaleX: k, scaleY: k, left: (c.getWidth() - iw * k) / 2, top: (c.getHeight() - ih * k) / 2 });
        c.setBackgroundImage(img, () => {
          c.renderAll();
          done?.();
        });
      }, { crossOrigin: "anonymous" });
    if (bg.kind === "color") {
      c.setBackgroundImage(null);
      c.setBackgroundColor(bg.color, () => c.renderAll());
      done?.();
    } else if (bg.kind === "none") {
      c.setBackgroundImage(null);
      c.setBackgroundColor("", () => c.renderAll());
      done?.();
    } else if (bg.kind === "lined") {
      c.setBackgroundColor("#ffffff");
      setImg(linedPaper(c.getWidth(), c.getHeight()));
    } else {
      setImg(bg.url);
    }
  };

  const applyTool = (t: DrawTool) => {
    const c = st.current?.canvas;
    if (!c) return;
    tool.current = t;
    c.isDrawingMode = t === "pencil";
    c.selection = t === "select";
    c.defaultCursor = t === "eraser" ? "crosshair" : "default";
    if (t === "pencil") {
      c.freeDrawingBrush.color = colorRef.current;
      c.freeDrawingBrush.width = brushW.current;
    }
    if (t !== "select") c.discardActiveObject();
    for (const o of c.getObjects()) if (o.role !== "locked") o.set({ selectable: t === "select" });
    c.requestRenderAll();
  };

  // 초기화(크기·바탕이 바뀌면 바탕만 다시)
  useEffect(() => {
    let disposed = false;
    let canvas: FCanvas | null = null;
    void loadFabric().then((f) => {
      if (disposed || !elRef.current) return;
      canvas = new f.Canvas(elRef.current, { width, height, preserveObjectStacking: true, enableRetinaScaling: false });
      st.current = { f, canvas };
      const eraseAt = (target?: FabricObject) => {
        if (tool.current === "eraser" && erasing.current && target && target.role !== "locked") canvas!.remove(target);
      };
      canvas.on("mouse:down", (e) => {
        erasing.current = true;
        eraseAt(e.target);
      });
      canvas.on("mouse:move", (e) => eraseAt(e.target));
      canvas.on("mouse:up", () => {
        erasing.current = false;
      });
      canvas.on("object:moving", (e) => {
        const t = e.target;
        if (!gridOn.current || !t || isHandleRole(t.role)) return;
        const single = t.role === "board-text" && t.data && Number.isFinite(Number(t.data.dx)) && Number.isFinite(Number(t.data.dy));
        const p = snapPos(
          { left: t.left ?? 0, top: t.top ?? 0 },
          single ? { dx: Number(t.data!.dx), dy: Number(t.data!.dy), sx: t.scaleX ?? 1, sy: t.scaleY ?? 1 } : undefined,
        );
        t.set(p);
        t.setCoords();
      });
      canvas.on("object:added", snapshot);
      canvas.on("object:modified", snapshot);
      canvas.on("object:removed", snapshot);
      const notifyText = () => {
        const t = canvas!.getActiveObjects().find((o) => o.type === "textbox");
        const info = t ? { fontSize: Math.round(Number(t.get("fontSize")) * (t.scaleY ?? 1)), fontFamily: String(t.get("fontFamily") ?? "") } : null;
        textListeners.current.forEach((cb) => cb(info));
      };
      for (const e of ["selection:created", "selection:updated", "selection:cleared", "object:modified"]) canvas.on(e, notifyText);
      const finish = () => {
        history.current = [JSON.stringify({ objects: editObjects(canvas!) })];
        cb.current.onReady?.();
      };
      const loadObjects = () => {
        if (initialJson && typeof initialJson === "object" && Array.isArray((initialJson as { objects?: unknown }).objects)) {
          restoring.current = true;
          const bgImg = canvas!.backgroundImage ?? null;
          const bgColor = canvas!.backgroundColor ?? "";
          canvas!.loadFromJSON({ objects: (initialJson as { objects: unknown[] }).objects }, () => {
            canvas!.setBackgroundImage(bgImg);
            canvas!.setBackgroundColor(bgColor);
            restoring.current = false;
            canvas!.renderAll();
            finish();
          });
        } else finish();
      };
      applyBackground(f, canvas, background, loadObjects);
    });
    return () => {
      disposed = true;
      canvas?.dispose();
      st.current = null;
    };
    // 캔버스는 처음 한 번만 만든다(크기·바탕 변경은 아래 효과)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = st.current;
    if (!s) return;
    s.canvas.setWidth(width);
    s.canvas.setHeight(height);
    applyBackground(s.f, s.canvas, background);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, JSON.stringify(background)]);

  useImperativeHandle(ref, () => {
    const c = () => st.current?.canvas ?? null;
    const add = (o: FabricObject) => {
      const cv = c();
      if (!cv) return;
      cv.add(o);
      applyTool("select");
      cv.setActiveObject(o);
      cv.requestRenderAll();
    };
    const center = () => ({ x: (c()?.getWidth() ?? width) / 2, y: (c()?.getHeight() ?? height) / 2 });
    return {
      fabric: () => st.current,
      setTool: applyTool,
      setColor(col) {
        colorRef.current = col;
        const cv = c();
        if (!cv) return;
        cv.freeDrawingBrush.color = col;
        const sel = cv.getActiveObjects().filter((o) => o.role !== "board-text"); // 칠판 글은 다시 그려 색을 바꾼다
        for (const o of sel) o.set(o.type === "textbox" ? { fill: col } : { stroke: col });
        cv.requestRenderAll();
        if (sel.length) snapshot();
      },
      setBrushWidth(w) {
        brushW.current = w;
        const cv = c();
        if (cv) cv.freeDrawingBrush.width = w;
      },
      setFontSize(px) {
        fontPx.current = px;
        const cv = c();
        const sel = cv?.getActiveObjects().filter((o) => o.type === "textbox") ?? [];
        if (!cv || !sel.length) return;
        // 모서리로 늘린 배율은 글자 크기로 바꿔 넣는다(폭은 보이는 그대로)
        for (const o of sel) {
          o.set({ width: (o.width ?? 0) * (o.scaleX ?? 1), scaleX: 1, scaleY: 1, fontSize: px });
          o.setCoords();
        }
        cv.requestRenderAll();
        snapshot();
      },
      async setFontFamily(family) {
        fontFam.current = family;
        const cv = c();
        const sel = cv?.getActiveObjects().filter((o) => o.type === "textbox" && o.role !== "board-text") ?? [];
        if (!cv || !sel.length) return;
        await document.fonts?.load(`40px ${family}`, "가A").catch(() => undefined); // 받은 뒤 바꿔야 글 폭이 맞다
        for (const o of sel) {
          o.set({ fontFamily: family });
          o.initDimensions?.();
          o.setCoords();
        }
        cv.requestRenderAll();
        snapshot();
        textListeners.current.forEach((l) => l({ fontSize: Math.round(Number(sel[0].get("fontSize")) * (sel[0].scaleY ?? 1)), fontFamily: family }));
      },
      onTextSelect(cb) {
        textListeners.current.add(cb);
        return () => void textListeners.current.delete(cb);
      },
      addText(initial) {
        const f = st.current?.f;
        if (!f) return;
        const { x, y } = center();
        const text = initial ?? "글을 입력하세요";
        const family = fontFam.current;
        // 손글씨 같은 웹폰트는 처음 쓸 때 받는다: 받은 뒤 만들어야 글자 폭이 맞다
        void document.fonts.load(`40px ${family}`, text).catch(() => undefined).then(() =>
          add(new f.Textbox(text, { left: x - 200, top: y - 30, width: 400, fontSize: fontPx.current, fill: colorRef.current, fontFamily: family, lineHeight: 1.3 })),
        );
      },
      addRect() {
        const f = st.current?.f;
        if (!f) return;
        const { x, y } = center();
        add(new f.Rect({ left: x - 120, top: y - 70, width: 240, height: 140, fill: "", stroke: colorRef.current, strokeWidth: brushW.current, rx: 8, ry: 8 }));
      },
      addCircle() {
        const f = st.current?.f;
        if (!f) return;
        const { x, y } = center();
        add(new f.Circle({ left: x - 80, top: y - 80, radius: 80, fill: "", stroke: colorRef.current, strokeWidth: brushW.current }));
      },
      addLine() {
        const f = st.current?.f;
        if (!f) return;
        const { x, y } = center();
        add(new f.Line([x - 150, y, x + 150, y], { stroke: colorRef.current, strokeWidth: brushW.current, strokeLineCap: "round" }));
      },
      addArrow() {
        const f = st.current?.f;
        if (!f) return;
        const { x, y } = center();
        const w = brushW.current;
        const line = new f.Line([x - 150, y, x + 130, y], { stroke: colorRef.current, strokeWidth: w, strokeLineCap: "round" });
        const head = new f.Triangle({ left: x + 150, top: y, width: 10 + w * 4, height: 10 + w * 4, angle: 90, fill: colorRef.current, originX: "center", originY: "center" });
        add(new f.Group([line, head], {}));
      },
      addImage(dataUrl, w, h, text) {
        const f = st.current?.f;
        const cv = c();
        if (!f || !cv) return;
        f.Image.fromURL(dataUrl, (img) => {
          const maxW = cv.getWidth() * 0.8;
          const k = w > maxW ? maxW / w : 1;
          img.set({ left: (cv.getWidth() - w * k) / 2, top: (cv.getHeight() - h * k) / 2, scaleX: k, scaleY: k, data: text ? { text } : undefined });
          add(img);
        });
      },
      deleteSelected() {
        const cv = c();
        if (!cv) return;
        const sel = cv.getActiveObjects().filter((o) => o.role !== "locked");
        cv.discardActiveObject();
        if (sel.length) cv.remove(...sel);
        cv.requestRenderAll();
      },
      copy() {
        c()?.getActiveObject()?.clone((cl) => (clipboard.current = cl), EXTRA);
      },
      cut() {
        const cv = c();
        const o = cv?.getActiveObject();
        if (!cv || !o || o.role === "locked") return;
        o.clone((cl) => (clipboard.current = cl), EXTRA);
        cv.discardActiveObject();
        cv.remove(o);
        cv.requestRenderAll();
      },
      paste() {
        const src = clipboard.current;
        if (!src) return;
        src.clone((cl) => {
          cl.set({ left: (cl.left ?? 0) + 24, top: (cl.top ?? 0) + 24 });
          add(cl);
          clipboard.current = cl;
        }, EXTRA);
      },
      undo() {
        const cv = c();
        if (!cv || history.current.length < 2) return;
        history.current.pop();
        const prev = history.current[history.current.length - 1];
        restoring.current = true;
        const bgImg = cv.backgroundImage ?? null;
        const bgColor = cv.backgroundColor ?? "";
        cv.loadFromJSON(JSON.parse(prev), () => {
          cv.setBackgroundImage(bgImg);
          cv.setBackgroundColor(bgColor);
          restoring.current = false;
          applyTool(tool.current);
          cv.renderAll();
          cb.current.onChange?.();
        });
      },
      canUndo: () => history.current.length > 1,
      markChanged: () => snapshot(),
      resetHistory() {
        const cv = c();
        if (cv) history.current = [JSON.stringify({ objects: editObjects(cv) })];
      },
      toJSON() {
        const cv = c();
        return cv ? { objects: editObjects(cv) } : { objects: [] };
      },
      setGrid(on) {
        gridOn.current = on;
        const el = c()?.upperCanvasEl;
        if (!el) return;
        // 위 canvas 의 CSS 배경이라 fabric 객체·toDataURL·JSON 에 들어가지 않고 마우스 입력도 막지 않는다
        const line = (a: string) => `repeating-linear-gradient(${a}, rgba(255,255,255,0.35) 0, rgba(255,255,255,0.35) 1px, transparent 1px, transparent ${GRID}px)`;
        const dark = (a: string) => `repeating-linear-gradient(${a}, rgba(0,0,0,0.25) 1px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent ${GRID}px)`;
        el.style.backgroundImage = on ? [line("to right"), line("to bottom"), dark("to right"), dark("to bottom")].join(",") : "";
      },
      isGridOn: () => gridOn.current,
      toPNG(o = {}) {
        const cv = c();
        if (!cv) return "";
        cv.discardActiveObject();
        const bgImg = cv.backgroundImage ?? null;
        const bgColor = cv.backgroundColor ?? "";
        const hidden = cv.getObjects().filter((x) => x.visible !== false && (isHandleRole(x.role) || o.hide?.(x)));
        for (const x of hidden) x.set({ visible: false });
        if (o.transparent) {
          cv.setBackgroundImage(null);
          cv.setBackgroundColor("");
        }
        cv.renderAll();
        const url = cv.toDataURL({ format: "png", multiplier: 1 });
        for (const x of hidden) x.set({ visible: true });
        if (o.transparent) {
          cv.setBackgroundImage(bgImg);
          cv.setBackgroundColor(bgColor);
        }
        cv.renderAll();
        return url;
      },
    };
  });

  return <canvas ref={elRef} className={className} />;
});

export default FabricCanvasView;
