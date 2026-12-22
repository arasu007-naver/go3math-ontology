// 뷰어 편집 모드의 초안(순수 함수). 게시된 매니페스트에서 시작해 패널을 넣고·바꾸고·지운 뒤,
// 게시할 때 화별로 이어 붙일 위치와 세그먼트(패널 경계, 최대 2,000px)를 계산한다. 입력은 바꾸지 않는다.
import { LAYOUT, type BubbleTail, type PanelLayer, type Rect, type TextAlign } from "./layout.ts";
import type { BoardText } from "./boardText.ts";
import type { Manifest } from "./runner.ts";
import type { BubbleKind } from "./types.ts";

export type DraftSource = "published" | "board" | "note" | "edited";
// 편집기 말풍선. lines·fontSize·latex 가 있으면 이미 놓인 그대로(편집기 객체 그림과 같은 줄바꿈), 없으면 서버가 글을 상자에 맞춰 놓는다
export type EditBubble = { speaker: string | null; kind: BubbleKind; text: string; rect: Rect; lines?: string[]; fontSize?: number; latex?: string[]; align?: TextAlign; tail?: BubbleTail; fontFamily?: string; color?: string };
export type DraftPanel = {
  id: string;
  source: DraftSource;
  episodeNo: number;
  key: string; // 이 패널 그림(합성본 또는 편집기 PNG)의 저장 키
  rawKey: string | null; // 말풍선 없는 원본 그림(published·edited 만)
  width: number;
  height: number;
  altText: string;
  textLayer: PanelLayer | null; // published·edited: 말풍선·수식 층(이 패널 그림 기준 좌표), board·note: null
  baseKey?: string; // edited: 편집 전 게시 그림 키(원본이 없는 패널을 다시 편집할 때 바탕)
  editLayer?: PanelLayer; // edited: 잘라내기 전 원본 좌표의 층(다시 편집할 때 말풍선을 원래 자리에 놓는다)
  overlay?: unknown; // edited: 덧그림 층 fabric JSON
  crop?: { top: number; bottom: number }; // edited: 원본에서 잘라낸 위·아래 px
  canvas?: unknown; // board·note: 캔버스 전체 fabric JSON
  board?: { lines: string[]; items?: BoardText[] }; // 글 판서 패널(published·edited)의 칠판 글. items: 편집기 텍스트 객체(없으면 lines 로 기본 배치)
};
export type Draft = { conceptId: number; baseVersion: number; title: string | null; width: number; panels: DraftPanel[] };

export function draftFromManifest(m: Manifest, baseVersion: number, title: string | null): Draft {
  const layers = new Map(m.textLayer.map((l) => [l.panelId, l]));
  const panels: DraftPanel[] = m.panels
    .filter((p) => p.composedKey)
    .map((p) => {
      const base: DraftPanel = { id: p.id, source: "published", episodeNo: p.episodeNo, key: p.composedKey!, rawKey: p.rawKey, width: p.width, height: p.height, altText: p.altText, textLayer: structuredClone(layers.get(p.id) ?? null) };
      if (p.board?.kind === "text" && p.board.lines) base.board = { lines: [...p.board.lines] };
      if (!p.edit) return base;
      // 앞선 편집 게시의 편집 상태를 되살린다(다시 편집할 수 있게)
      const e = structuredClone(p.edit);
      if (e.source === "edited") return { ...base, source: "edited", rawKey: e.rawKey ?? null, baseKey: e.baseKey, editLayer: e.editLayer, overlay: e.overlay, crop: e.crop, ...(e.board ? { board: e.board } : {}) };
      const rest = { ...base };
      delete rest.board;
      return { ...rest, source: e.source, rawKey: null, textLayer: null, canvas: e.canvas };
    });
  return { conceptId: m.conceptId, baseVersion, title, width: m.width, panels };
}

const indexOf = (d: Draft, id: string) => {
  const i = d.panels.findIndex((p) => p.id === id);
  if (i < 0) throw new Error(`패널 ${id} 이(가) 초안에 없습니다.`);
  return i;
};

// afterId 뒤에 넣는다(null = 맨 앞). 새 패널은 바로 앞 패널의 화, 맨 앞이면 첫 화.
// 새 패널의 화: 맨 앞이면 지금 첫 패널의 화(패널이 없으면 1), 아니면 앞 패널의 화 — id(newPanelId)도 이 화로 만든다
export function insertEpisode(d: Draft, afterId: string | null): number {
  if (afterId === null) return d.panels[0]?.episodeNo ?? 1;
  return d.panels[indexOf(d, afterId)].episodeNo;
}

export function insertPanel(d: Draft, afterId: string | null, p: Omit<DraftPanel, "episodeNo">): Draft {
  if (d.panels.some((x) => x.id === p.id)) throw new Error(`패널 ${p.id} 이(가) 이미 있습니다.`);
  const at = afterId === null ? 0 : indexOf(d, afterId) + 1;
  const episodeNo = insertEpisode(d, afterId);
  const panels = [...d.panels];
  panels.splice(at, 0, { ...structuredClone(p), episodeNo });
  return { ...d, panels };
}

export function replacePanel(d: Draft, id: string, p: Partial<DraftPanel>): Draft {
  const i = indexOf(d, id);
  const panels = [...d.panels];
  panels[i] = { ...panels[i], ...structuredClone(p), id, episodeNo: panels[i].episodeNo };
  return { ...d, panels };
}

export function deletePanel(d: Draft, id: string): Draft {
  indexOf(d, id);
  return { ...d, panels: d.panels.filter((p) => p.id !== id) };
}

// 판서 b·노트 n: e{화}{b|n}NN, 초안에 없는 가장 작은 번호
export function newPanelId(d: Draft, episodeNo: number, prefix: "b" | "n"): string {
  const used = new Set(d.panels.map((p) => p.id));
  for (let n = 1; ; n++) {
    const id = `e${episodeNo}${prefix}${String(n).padStart(2, "0")}`;
    if (!used.has(id)) return id;
  }
}

// 원본 높이 height 에서 위 crop.top·아래 crop.bottom 을 잘라낸 그림 기준으로 층을 옮긴다.
// 말풍선이 완전히 밖이면 빼고, 걸치면 크기를 유지한 채 잘린 범위 안으로 밀어 넣는다. 수식은 밖이면 뺀다.
// straddle: 잘림선에 걸친 말풍선을 남는 영역 안으로 옮기거나(move — 말풍선을 그 자리에 다시 굽는 경우) 뺀다(drop — 그림이 그냥 잘리는 경우)
export function cropLayer(layer: PanelLayer, crop: { top: number; bottom: number }, height: number, straddle: "move" | "drop" = "move"): PanelLayer {
  const h = height - crop.top - crop.bottom;
  const bubbles = layer.bubbles
    .filter((b) => (straddle === "drop" ? b.rect.y >= crop.top && b.rect.y + b.rect.h <= height - crop.bottom : b.rect.y + b.rect.h > crop.top && b.rect.y < height - crop.bottom))
    .map((b) => {
      const y = Math.min(Math.max(b.rect.y - crop.top, 0), Math.max(h - b.rect.h, 0));
      return { ...b, rect: { ...b.rect, y } };
    });
  const formulas = layer.formulas.filter((f) => f.y >= crop.top && f.y <= height - crop.bottom).map((f) => ({ ...f, y: f.y - crop.top }));
  return { ...layer, height: h, bubbles, formulas };
}

export type DraftLayout = {
  episodes: { no: number; height: number; panels: { id: string; top: number; height: number }[] }[];
  segments: { episodeNo: number; no: number; top: number; height: number; panelIds: string[] }[];
};

// 화별로 이어 붙인다: 화마다 top 0, 패널 사이 LAYOUT.gap. 세그먼트는 layoutStoryboard 와 같은 규칙(패널 중간을 자르지 않고 최대 LAYOUT.segmentMax).
export function draftLayout(d: Draft): DraftLayout {
  const nos = [...new Set(d.panels.map((p) => p.episodeNo))].sort((a, b) => a - b);
  const episodes: DraftLayout["episodes"] = [];
  const segments: DraftLayout["segments"] = [];
  for (const no of nos) {
    const ps = d.panels.filter((p) => p.episodeNo === no);
    let y = 0;
    let seg: DraftLayout["segments"][number] | null = null;
    const placed: { id: string; top: number; height: number }[] = [];
    ps.forEach((p, i) => {
      const top = y + (i === 0 ? 0 : LAYOUT.gap);
      if (!seg || top + p.height - seg.top > LAYOUT.segmentMax) {
        if (seg) seg.height = top - seg.top;
        seg = { episodeNo: no, no: segments.filter((s) => s.episodeNo === no).length + 1, top, height: 0, panelIds: [] };
        segments.push(seg);
      }
      seg.panelIds.push(p.id);
      seg.height = top + p.height - seg.top;
      placed.push({ id: p.id, top, height: p.height });
      y = top + p.height;
    });
    episodes.push({ no, height: y, panels: placed });
  }
  return { episodes, segments };
}

// 상단 막대의 "변경 N개": 새 패널·지운 패널·바뀐 패널·제목
export function changeCount(d: Draft, base: Manifest, baseTitle: string | null): number {
  const baseIds = new Set(base.panels.filter((p) => p.composedKey).map((p) => p.id));
  const ids = new Set(d.panels.map((p) => p.id));
  const added = d.panels.filter((p) => !baseIds.has(p.id)).length;
  const removed = [...baseIds].filter((id) => !ids.has(id)).length;
  const baseKey = new Map(base.panels.map((p) => [p.id, p.composedKey]));
  const changed = d.panels.filter((p) => baseIds.has(p.id) && p.key !== baseKey.get(p.id)).length; // 그림이 바뀐 패널
  return added + removed + changed + ((d.title ?? null) !== (baseTitle ?? null) ? 1 : 0);
}
