"use client";

// 패널 편집의 칠판 글 텍스트 객체(role "board-text"): 서버가 그린 그림을 캔버스 객체로 올린다.
// 끌어 옮기고, 모서리로 글자 크기·좌우 변으로 글 폭을 바꾸고, 오른쪽 칸에서 글·크기·색을 고치면 그 자리에서 다시 받는다.
import { useRef, useState, type RefObject } from "react";
import { BOARD, clampFont, scaleBoardText, type BoardText } from "@/lib/c2w/boardText";
import { DEFAULT_EDITOR_FONT } from "@/lib/c2w/editorFonts";
import type { FabricCanvasHandle } from "./FabricCanvas";
import type { FabricObject } from "./fabricTypes";

export type BoardTextImage = { item: BoardText; x: number; y: number; w: number; h: number; url: string };
export type RenderBoardTexts = (items?: BoardText[]) => Promise<BoardTextImage[]>; // items 없으면 지금 초안의 칠판 글
export type BoardSel = { count: number; text: string; fontSize: number; color: string; fontFamily: string /* 여러 개가 서로 다르면 빈 값 */ };

export const BOARD_TEXT = "board-text";
export const NEW_TEXT = "새 글";
const isText = (o?: FabricObject | null): o is FabricObject => o?.role === BOARD_TEXT;
const scaled = (o: FabricObject) => Math.abs((o.scaleX ?? 1) - 1) > 1e-3 || Math.abs((o.scaleY ?? 1) - 1) > 1e-3;

export function useBoardTexts(ref: RefObject<FabricCanvasHandle | null>, render: RenderBoardTexts | undefined, onError: (m: string | null) => void) {
  const [sel, setSel] = useState<BoardSel | null>(null);
  const seq = useRef(new WeakMap<FabricObject, number>()); // 늦게 온 옛 그림은 버린다
  const inflight = useRef(new Set<Promise<void>>());
  const pending = useRef<{ target: FabricObject; text: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  const cv = () => ref.current?.fabric()?.canvas ?? null;
  const texts = () => (cv()?.getObjects() ?? []).filter(isText);
  const selected = () => (cv()?.getActiveObjects() ?? []).filter(isText);

  // 지금 자리·배율이 반영된 글(선택 묶음 안의 객체는 묶음을 푼 뒤에 읽는다)
  const itemOf = (o: FabricObject): BoardText => {
    const t = o.data!.item as BoardText;
    const dx = Number(o.data!.dx), dy = Number(o.data!.dy);
    const sx = o.scaleX ?? 1, sy = o.scaleY ?? 1;
    return { ...scaleBoardText(t, sx, sy, (o.width ?? 0) - dx * 2), x: (o.left ?? 0) + dx * sx, y: (o.top ?? 0) + dy * sy };
  };
  const controls = (o: FabricObject) => {
    o.set({ lockRotation: true, lockScalingFlip: true });
    o.setControlsVisibility({ mt: false, mb: false, mtr: false });
  };
  const place = (o: FabricObject, r: BoardTextImage, moved = { x: 0, y: 0 }) => {
    o.set({ left: r.x + moved.x, top: r.y + moved.y, scaleX: 1, scaleY: 1, role: BOARD_TEXT, dirty: true, data: { item: r.item, dx: r.item.x - r.x, dy: r.item.y - r.y } });
    controls(o);
    o.setCoords();
  };
  const make = (r: BoardTextImage) =>
    new Promise<FabricObject>((res) => ref.current!.fabric()!.f.Image.fromURL(r.url, (o) => {
      place(o, r);
      res(o);
    }));

  const sync = () => {
    const c = cv();
    const active = c?.getActiveObject();
    // 여러 개를 고르면 옮기기만(크기는 오른쪽 칸에서)
    if (active && !active.role && active.getObjects?.().some((o) => o.role)) active.set({ hasControls: false });
    const s = selected();
    s.forEach(controls); // 실행 취소·붙이기로 되살아난 객체에는 조절점 설정이 없다
    if (!s.length || s.length !== c?.getActiveObjects().length) return setSel(null);
    const t = s.length === 1 ? itemOf(s[0]) : (s[0].data!.item as BoardText);
    const fams = new Set(s.map((o) => (o.data!.item as BoardText).fontFamily ?? DEFAULT_EDITOR_FONT));
    setSel({ count: s.length, text: s.length === 1 ? t.text : "", fontSize: Math.round(t.fontSize), color: t.color, fontFamily: fams.size === 1 ? [...fams][0] : "" });
  };

  const track = (p: Promise<void>) => {
    inflight.current.add(p);
    void p.finally(() => inflight.current.delete(p));
    return p;
  };
  // 객체들을 새 글로 다시 그린다(객체는 그대로 두고 그림만 바꿔 선택·겹침 순서를 지킨다)
  const redraw = (changes: { o: FabricObject; item: BoardText }[]) => track((async () => {
    const jobs = changes.map((c) => {
      const n = (seq.current.get(c.o) ?? 0) + 1;
      seq.current.set(c.o, n);
      return { ...c, n, left: c.o.left ?? 0, top: c.o.top ?? 0 };
    });
    onError(null);
    try {
      const rs = await render!(jobs.map((j) => j.item));
      await Promise.all(jobs.map((j, i) => new Promise<void>((res, rej) => j.o.setSrc!(rs[i].url, (_, bad) => {
        if (bad) return rej(new Error("그림을 읽지 못했습니다."));
        if (seq.current.get(j.o) === j.n) {
          if (j.o.group) cv()?.discardActiveObject();
          place(j.o, rs[i], { x: (j.o.left ?? 0) - j.left, y: (j.o.top ?? 0) - j.top }); // 기다리는 사이 옮긴 만큼은 지킨다
        }
        res();
      }))));
      ref.current?.markChanged();
      cv()?.requestRenderAll();
      sync();
    } catch (e) {
      onError(`칠판 글을 다시 그리지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
      throw e;
    }
  })());

  const flushText = () => {
    const p = pending.current;
    if (!p) return null;
    clearTimeout(p.timer);
    pending.current = null;
    if (!p.text.trim() || !texts().includes(p.target)) return null;
    return redraw([{ o: p.target, item: { ...itemOf(p.target), text: p.text } }]);
  };

  return {
    sel,
    sync,
    // 처음 올리기: 칠판 바로 위(말풍선·덧그림 아래)
    async load() {
      const rs = await render!();
      const os = await Promise.all(rs.map(make));
      os.forEach((o, i) => cv()?.insertAt(o, i));
    },
    async add(at: { x: number; y: number }) {
      await flushText()?.catch(() => undefined);
      const last = sel;
      const [r] = await render!([{ text: NEW_TEXT, ...at, fontSize: 40, color: last?.color ?? BOARD.chalk, ...(last?.fontFamily ? { fontFamily: last.fontFamily } : {}) }]);
      const o = await make(r);
      const c = cv();
      if (!c) return;
      c.add(o);
      ref.current?.setTool("select");
      c.setActiveObject(o);
      c.requestRenderAll();
      sync();
    },
    // 글은 치는 동안 잠깐 멈출 때마다 다시 그린다
    setText(text: string) {
      const [o] = selected();
      if (!o) return;
      if (pending.current) clearTimeout(pending.current.timer);
      setSel((s) => s && { ...s, text });
      pending.current = { target: o, text, timer: setTimeout(() => void flushText()?.catch(() => undefined), 350) };
    },
    // 글자 크기·색·글꼴을 고른 객체 모두에
    async patch(p: { fontSize?: number; color?: string; fontFamily?: string }) {
      await flushText()?.catch(() => undefined);
      const c = cv();
      const os = selected();
      if (!c || !os.length) return;
      if (os.length > 1) c.discardActiveObject(); // 묶음 안의 좌표는 묶음 기준이라 풀고 읽는다
      const next = { ...p, ...(p.fontSize ? { fontSize: clampFont(p.fontSize) } : {}) };
      const done = redraw(os.map((o) => {
        const t = itemOf(o);
        const k = next.fontSize ? next.fontSize / t.fontSize : 1;
        return { o, item: { ...t, ...next, ...(t.w ? { w: t.w * k } : {}) } };
      }));
      const f = ref.current?.fabric()?.f;
      if (os.length > 1 && f) c.setActiveObject(new f.ActiveSelection(os, { canvas: c }));
      sync();
      await done.catch(() => undefined);
      if (os.length > 1 && f && !c.getActiveObject() && os.every((o) => c.getObjects().includes(o))) {
        c.setActiveObject(new f.ActiveSelection(os, { canvas: c }));
        c.requestRenderAll();
        sync();
      }
    },
    onModified(o?: FabricObject) {
      if (!isText(o)) return;
      if (scaled(o)) void redraw([{ o, item: itemOf(o) }]).catch(() => undefined);
    },
    // 저장 직전: 치던 글과 끝나지 않은 그리기를 마치고 지금 배치를 돌려준다
    async collect(): Promise<BoardText[]> {
      cv()?.discardActiveObject();
      await flushText();
      await Promise.all(inflight.current);
      const left = texts().filter(scaled);
      if (left.length) await redraw(left.map((o) => ({ o, item: itemOf(o) })));
      return texts().map(itemOf);
    },
  };
}
