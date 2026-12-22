import { randomUUID } from "node:crypto";
import { changeCount, deletePanel, draftFromManifest, insertEpisode, insertPanel, newPanelId, replacePanel, type Draft, type EditBubble } from "@/lib/c2w/editDraft";
import { publishDraft } from "@/lib/c2w/editPublish";
import { boardBackgroundPng, boardHeight, checkUploadPng, jsonTooBig, renderBoardTexts, snapshotPanel, toPlaced } from "@/lib/c2w/editRaster";
import { boardTextLines, type BoardText } from "@/lib/c2w/boardText";
import type { PanelLayer } from "@/lib/c2w/layout";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError, type C2wStore, type Manifest } from "@/lib/c2w/runner";
import { cartoonRoot, parseManifest, type MdCartoonRepo, type MdDraftRow } from "@/lib/md2cartoon/publish";
import { imageMode, webStorage } from "@/lib/server/c2wImageService";
import { pgMdCartoonRepo } from "@/lib/server/mdCartoonRepo";

export { renderDraftObjects } from "@/lib/server/c2wEditService";

// md 카툰 뷰어 편집(c2wEditService 와 같은 규칙). 키는 cartoonId(Draft.conceptId 자리), 초안은 kg.md_cartoon_drafts,
// 편집 그림은 md2cartoon/cartoons/{id}/edits/{uuid}.png (c2w.asset 행 없음).
export type DraftImages = { image: string | null; raw: string | null; base: string | null }; // 저장 키(asset 라우트의 key)
export type DraftView = {
  draft: Draft;
  images: Record<string, DraftImages>;
  changes: number;
  activeVersion: number | null;
  stale: boolean;
  updatedAt: string;
};

const repo = (): MdCartoonRepo => pgMdCartoonRepo();
const storage = () => webStorage();
const editsRoot = (id: number) => `${cartoonRoot(id)}edits/`;
const publishing = new Set<number>();

function guard(id: number) {
  if (imageMode() === "mock") throw new GateError("모킹 모드에서는 뷰어 편집을 하지 않습니다(편집 그림은 실제 저장소에 둡니다).", 400);
  if (publishing.has(id)) throw new GateError("실행 중에는 편집할 수 없습니다.");
}

async function activeRow(id: number) {
  const a = (await repo().listWebtoons(id)).find((w) => w.isActive);
  if (!a) throw new GateError("게시된 웹툰이 없습니다.", 404);
  return a;
}
async function readManifest(key: string): Promise<Manifest> {
  const b = await storage().get!(key);
  if (!b) throw new Error(`매니페스트를 읽지 못했습니다: ${key}`);
  return parseManifest(b);
}
const revIso = (rev: string) => new Date(rev.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).toISOString();
const saveDraft = (row: MdDraftRow, d: Draft, actor: string) => repo().updateDraft(d, row.rev, actor);
async function mustDraft(id: number): Promise<MdDraftRow> {
  const r = await repo().loadDraft(id);
  if (!r) throw new GateError("편집 중인 초안이 없습니다. 수정을 다시 눌러 주세요.", 404);
  return r;
}
function tooBig(v: unknown, label: string) {
  const e = jsonTooBig(v, label);
  if (e) throw new GateError(e, 400);
}

async function view(id: number): Promise<DraftView> {
  const row = await repo().loadDraft(id);
  if (!row) throw new GateError("편집 중인 초안이 없습니다.", 404);
  const d = row.draft;
  const rows = await repo().listWebtoons(id);
  const active = rows.find((w) => w.isActive) ?? null;
  const baseRow = rows.find((w) => w.version === d.baseVersion);
  const base = baseRow ? await readManifest(baseRow.manifestKey) : null;
  const images = Object.fromEntries(d.panels.map((p) => [p.id, { image: p.key, raw: p.rawKey ?? null, base: p.baseKey ?? p.key }]));
  return { draft: d, images, changes: base ? changeCount(d, base, baseRow?.title ?? null) : d.panels.length, activeVersion: active?.version ?? null, stale: active?.version !== d.baseVersion, updatedAt: revIso(row.rev) };
}

export async function openDraft(id: number, actor: string): Promise<DraftView> {
  guard(id);
  if (!(await repo().loadDraft(id))) {
    const a = await activeRow(id);
    await repo().createDraft(draftFromManifest(await readManifest(a.manifestKey), a.version, a.title ?? null), actor);
  }
  return view(id);
}

export async function setDraftTitle(id: number, title: string | null, actor: string): Promise<DraftView> {
  guard(id);
  const row = await mustDraft(id);
  const t = title?.trim() || null;
  if (t && t.length > 100) throw new GateError("제목은 100자까지입니다.", 400);
  await saveDraft(row, { ...row.draft, title: t }, actor);
  return view(id);
}

async function putEditImage(id: number, png: Uint8Array): Promise<string> {
  const key = `${editsRoot(id)}${randomUUID()}.png`;
  await storage().put(key, png, "image/png");
  return key;
}
async function checked(png: Uint8Array, width: number): Promise<number> {
  const c = await checkUploadPng(png, width);
  if ("error" in c) throw new GateError(c.error, 400);
  return c.height;
}

export async function addDraftPanel(id: number, x: { kind: "board" | "note"; afterId: string | null; png: Uint8Array; canvas: unknown; altText: string }, actor: string): Promise<DraftView> {
  guard(id);
  tooBig(x.canvas, x.kind === "board" ? "판서" : "노트");
  const row = await mustDraft(id);
  const d = row.draft;
  if (x.afterId !== null && !d.panels.some((p) => p.id === x.afterId)) throw new GateError(`패널 ${x.afterId} 이(가) 초안에 없습니다.`, 404);
  const height = await checked(x.png, d.width);
  const key = await putEditImage(id, x.png);
  const pid = newPanelId(d, insertEpisode(d, x.afterId), x.kind === "board" ? "b" : "n");
  await saveDraft(row, insertPanel(d, x.afterId, { id: pid, source: x.kind, key, rawKey: null, width: d.width, height, altText: x.altText.trim() || (x.kind === "board" ? "판서" : "노트"), textLayer: null, canvas: x.canvas }), actor);
  return view(id);
}

export async function replaceDraftPanel(id: number, x: { id: string; png: Uint8Array; canvas: unknown; altText: string }, actor: string): Promise<DraftView> {
  guard(id);
  const row = await mustDraft(id);
  const d = row.draft;
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "board" && p.source !== "note") throw new GateError("판서·노트 패널만 다시 그릴 수 있습니다.", 400);
  tooBig(x.canvas, p.source === "board" ? "판서" : "노트");
  const height = await checked(x.png, d.width);
  const key = await putEditImage(id, x.png);
  await saveDraft(row, replacePanel(d, x.id, { key, height, canvas: x.canvas, altText: x.altText.trim() || p.altText }), actor);
  return view(id);
}

export async function editDraftPanel(id: number, x: { id: string; withBubbles: boolean; bubbles: EditBubble[]; formulas: PanelLayer["formulas"]; snapshot: Uint8Array; overlayJson: unknown; crop: { top: number; bottom: number }; boardItems?: BoardText[] }, actor: string): Promise<DraftView> {
  guard(id);
  tooBig(x.overlayJson, "덧그림");
  const row = await mustDraft(id);
  const d = row.draft;
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "published" && p.source !== "edited") throw new GateError("판서·노트 패널은 판서·노트 편집기로 고칩니다.", 400);
  let board: { rawKey: string; board: { lines: string[]; items: BoardText[] } } | null = null;
  if (x.boardItems) {
    if (!p.board) throw new GateError("칠판 글이 있는 패널만 칠판 글을 고칠 수 있습니다.", 400);
    // 원본은 빈 칠판(글은 items 로 올린다). 이미 빈 칠판이면 그대로 쓴다
    const rawKey = p.board.items && p.rawKey ? p.rawKey : await putEditImage(id, await boardBackgroundPng(d.width, boardHeight(p)));
    board = { rawKey, board: { lines: boardTextLines(x.boardItems), items: x.boardItems } };
  }
  const withBubbles = x.withBubbles && !!(board?.rawKey ?? p.rawKey);
  const prior: PanelLayer = p.editLayer ?? p.textLayer ?? { panelId: p.id, episodeNo: p.episodeNo, width: p.width, height: p.height, top: 0, bubbles: [], formulas: [], altText: p.altText };
  let r: Awaited<ReturnType<typeof snapshotPanel>>;
  try {
    r = await snapshotPanel({ png: x.snapshot, base: prior, bubbles: withBubbles ? x.bubbles : null, formulas: withBubbles ? x.formulas : null, crop: x.crop });
  } catch (e) {
    throw new GateError(e instanceof Error ? e.message : String(e), 400);
  }
  const editLayer: PanelLayer = withBubbles ? { ...prior, bubbles: x.bubbles.map(toPlaced), formulas: x.formulas } : prior;
  const key = await putEditImage(id, r.png);
  await saveDraft(row, replacePanel(d, x.id, { source: "edited", key, baseKey: p.baseKey ?? p.key, height: r.height, textLayer: r.layer, editLayer, overlay: x.overlayJson, crop: x.crop, ...board }), actor);
  return view(id);
}

// 칠판 글 텍스트 객체 그림(상태 없음). items 가 없으면 지금 초안의 칠판 글
export async function renderDraftBoard(id: number, x: { id: string; items?: BoardText[] }) {
  guard(id);
  return renderBoardTexts((await mustDraft(id)).draft, x);
}

export async function deleteDraftPanel(id: number, panelId: string, actor: string): Promise<DraftView> {
  guard(id);
  const row = await mustDraft(id);
  if (!row.draft.panels.some((p) => p.id === panelId)) throw new GateError(`패널 ${panelId} 이(가) 초안에 없습니다.`, 404);
  await saveDraft(row, deletePanel(row.draft, panelId), actor);
  return view(id);
}

// 편집 그림 파일은 정리하지 않는다(범위 밖)
export async function discardDraft(id: number): Promise<void> {
  if (publishing.has(id)) throw new GateError("실행 중에는 초안을 버릴 수 없습니다.");
  await repo().removeDraft(id);
}

export async function publishDraftNow(id: number, actor: string): Promise<{ version: number }> {
  guard(id);
  publishing.add(id);
  try {
    const r = repo();
    const row = await mustDraft(id);
    const d = row.draft;
    const a = await activeRow(id);
    if (a.version !== d.baseVersion) throw new GateError(`초안은 v${d.baseVersion} 기준인데 지금 게시 버전은 v${a.version}입니다. 초안을 버리고 다시 편집하세요.`);
    if (d.panels.length === 0) throw new GateError("패널이 하나도 없습니다. 패널을 하나 이상 남기세요.", 400);
    const store = {
      listWebtoons: (cid: number) => r.listWebtoons(cid),
      publish: (pr: Parameters<C2wStore["publish"]>[0], o?: { expectActiveVersion?: number }) => r.publish(pr, { expectActiveVersion: o?.expectActiveVersion ?? null }),
      saveAsset: async () => undefined,
    } as unknown as C2wStore;
    const { webtoon } = await publishDraft({ store, storage: storage(), rasterizer: sharpRasterizer(), env: "dev", draft: d, actor, scriptId: 0, bibleVersion: 0, editsRoot: editsRoot(id) });
    await r.removeDraft(id, row.rev);
    return { version: webtoon.version };
  } finally {
    publishing.delete(id);
  }
}
