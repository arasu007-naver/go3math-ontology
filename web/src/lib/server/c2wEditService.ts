import { createHash, randomUUID } from "node:crypto";
import { kgPool } from "@/lib/p2c/server/db";
import { changeCount, deletePanel, draftFromManifest, insertEpisode, insertPanel, newPanelId, replacePanel, type Draft, type EditBubble } from "@/lib/c2w/editDraft";
import { editsBase, publishDraft, unreferencedEditKeys } from "@/lib/c2w/editPublish";
import { boardBackgroundPng, boardHeight, checkUploadPng, jsonTooBig, renderBoardTexts, renderEditObjects, snapshotPanel, toPlaced } from "@/lib/c2w/editRaster";
import { boardTextLines, type BoardText } from "@/lib/c2w/boardText";
import type { PanelLayer } from "@/lib/c2w/layout";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError, type Manifest, type WebtoonRow } from "@/lib/c2w/runner";
import { draftStore, type DraftRow } from "@/lib/c2w/server/draftStore";
import { ensureC2wColumns } from "@/lib/c2w/server/ensureColumns";
import { s3Storage } from "@/lib/c2w/server/s3";
import { createJobRun, finishJobRun, pgStore } from "@/lib/c2w/server/store";
import { C2W } from "@/lib/c2w/schema-names";
import { imageMode } from "@/lib/server/c2wImageService";
import { isRunning, markRunning } from "@/lib/server/c2wService";

// 뷰어 편집 모드(/concept2webtoon/view/[id]?edit=1). 편집은 개념당 하나의 초안(c2w.webtoon_draft)에 모으고,
// 게시할 때만 새 게시 버전이 된다(editPublish). 그림은 실제 S3 의 edits/ 아래에 둔다 — 모킹 모드에서는 편집하지 않는다.

export type DraftImages = { image: number | null; raw: number | null; base: number | null }; // /api/c2w/assets/[id] 로 보는 자산 id
export type DraftView = {
  draft: Draft;
  images: Record<string, DraftImages>;
  changes: number;
  activeVersion: number | null;
  stale: boolean; // 초안 기준 버전이 지금 게시 버전이 아님(게시하면 409)
  updatedAt: string;
};

const db = () => kgPool("dev");
const storage = () => s3Storage();
const ready = async () => {
  const pool = db();
  await ensureC2wColumns(pool);
  return pool;
};

function guard(conceptId: number) {
  if (imageMode() === "mock") throw new GateError("모킹 모드에서는 뷰어 편집을 하지 않습니다(편집 그림은 실제 저장소에 둡니다).", 400);
  if (isRunning(conceptId)) throw new GateError("실행 중에는 편집할 수 없습니다.");
}

async function activeRow(conceptId: number): Promise<WebtoonRow> {
  const a = (await pgStore(db()).listWebtoons(conceptId)).find((w) => w.isActive);
  if (!a) throw new GateError("게시된 웹툰이 없습니다.", 404);
  return a;
}

async function readManifest(key: string): Promise<Manifest> {
  const b = await storage().get!(key);
  if (!b) throw new Error(`매니페스트를 읽지 못했습니다: ${key}`);
  return JSON.parse(Buffer.from(b).toString("utf8")) as Manifest;
}

const drafts = async () => draftStore(await ready());
const loadDraft = async (conceptId: number) => (await drafts()).load(conceptId);
// 읽은 판(rev)이 그대로일 때만 고친다(아니면 409)
const saveDraft = async (row: DraftRow, d: Draft, actor: string) => (await drafts()).update(d, row.rev, actor);
// rev(Postgres timestamptz 글자) → ISO
const revIso = (rev: string) => new Date(rev.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).toISOString();

async function mustDraft(conceptId: number): Promise<DraftRow> {
  const r = await loadDraft(conceptId);
  if (!r) throw new GateError("편집 중인 초안이 없습니다. 수정을 다시 눌러 주세요.", 404);
  return r;
}

function tooBig(v: unknown, label: string) {
  const e = jsonTooBig(v, label);
  if (e) throw new GateError(e, 400);
}

// 저장 키 → 가장 최근 자산 id(그림 보기용)
async function assetIds(keys: string[]): Promise<Map<string, number>> {
  if (keys.length === 0) return new Map();
  const r = await db().query(`SELECT DISTINCT ON (storage_key) id, storage_key FROM ${C2W.asset} WHERE storage_key = ANY($1) ORDER BY storage_key, id DESC`, [keys]);
  return new Map(r.rows.map((x) => [x.storage_key as string, Number(x.id)]));
}

async function view(conceptId: number): Promise<DraftView> {
  const row = await loadDraft(conceptId);
  if (!row) throw new GateError("편집 중인 초안이 없습니다.", 404);
  const d = row.draft;
  const rows = await pgStore(db()).listWebtoons(conceptId);
  const active = rows.find((w) => w.isActive) ?? null;
  const baseRow = rows.find((w) => w.version === d.baseVersion);
  const base = baseRow ? await readManifest(baseRow.manifestKey) : null;
  const ids = await assetIds(d.panels.flatMap((p) => [p.key, p.rawKey, p.baseKey].filter((k): k is string => !!k)));
  const images = Object.fromEntries(d.panels.map((p) => [p.id, { image: ids.get(p.key) ?? null, raw: p.rawKey ? (ids.get(p.rawKey) ?? null) : null, base: ids.get(p.baseKey ?? p.key) ?? null }]));
  return { draft: d, images, changes: base ? changeCount(d, base, baseRow?.title ?? null) : d.panels.length, activeVersion: active?.version ?? null, stale: active?.version !== d.baseVersion, updatedAt: revIso(row.rev) };
}

// 편집 모드 열기: 초안이 있으면 그대로(낡았는지 표시), 없으면 지금 게시 버전에서 새로 만든다
export async function openDraft(conceptId: number, actor: string): Promise<DraftView> {
  guard(conceptId);
  if (!(await loadDraft(conceptId))) {
    const a = await activeRow(conceptId);
    const m = await readManifest(a.manifestKey);
    const d = draftFromManifest(m, a.version, a.title ?? null);
    // 판서 정보가 없는 기존 매니페스트: 스크립트 storyboard 의 글 판서 줄로 보충(못 읽으면 그대로)
    if (!m.panels.some((p) => p.board)) {
      try {
        const sb = (await pgStore(db()).getScript(m.scriptId))?.storyboard;
        const texts = new Map((sb?.episodes ?? []).flatMap((e) => e.panels).filter((p) => p.board?.kind === "text" && p.board.lines?.length).map((p) => [p.id, p.board!.lines!] as const));
        for (const p of d.panels) if (p.source === "published" && texts.has(p.id)) p.board = { lines: [...texts.get(p.id)!] };
      } catch (e) {
        console.warn(`[c2w-edit] 판서 줄 보충 실패(개념 ${conceptId}):`, e instanceof Error ? e.message : e);
      }
    }
    await (await drafts()).create(d, actor);
  }
  return view(conceptId);
}

export async function setDraftTitle(conceptId: number, title: string | null, actor: string): Promise<DraftView> {
  guard(conceptId);
  const row = await mustDraft(conceptId);
  const t = title?.trim() || null;
  if (t && t.length > 100) throw new GateError("제목은 100자까지입니다.", 400);
  await saveDraft(row, { ...row.draft, title: t }, actor);
  return view(conceptId);
}

// 편집 그림 저장: edits/{uuid}.png + 자산 행(panel_composed, panel_id 없음 — 작업 화면의 패널 그림과 섞이지 않게)
async function putEditImage(conceptId: number, png: Uint8Array, width: number, height: number): Promise<string> {
  const a = await activeRow(conceptId);
  const key = `${editsBase("dev", conceptId)}${randomUUID()}.png`;
  await storage().put(key, png, "image/png");
  await pgStore(db()).saveAsset({ conceptId, scriptId: a.scriptId, kind: "panel_composed", panelId: null, storageKey: key, sha256: createHash("sha256").update(Buffer.from(png).toString("base64")).digest("hex"), width, height, bytes: png.length, panelHash: null, stale: false });
  return key;
}

async function checked(png: Uint8Array, width: number): Promise<number> {
  const c = await checkUploadPng(png, width);
  if ("error" in c) throw new GateError(c.error, 400);
  return c.height;
}

// 판서·노트 패널 넣기(afterId null = 맨 앞)
export async function addDraftPanel(conceptId: number, x: { kind: "board" | "note"; afterId: string | null; png: Uint8Array; canvas: unknown; altText: string }, actor: string): Promise<DraftView> {
  guard(conceptId);
  tooBig(x.canvas, x.kind === "board" ? "판서" : "노트");
  const row = await mustDraft(conceptId);
  const d = row.draft;
  if (x.afterId !== null && !d.panels.some((p) => p.id === x.afterId)) throw new GateError(`패널 ${x.afterId} 이(가) 초안에 없습니다.`, 404);
  const height = await checked(x.png, d.width);
  const key = await putEditImage(conceptId, x.png, d.width, height);
  const id = newPanelId(d, insertEpisode(d, x.afterId), x.kind === "board" ? "b" : "n");
  await saveDraft(row, insertPanel(d, x.afterId, { id, source: x.kind, key, rawKey: null, width: d.width, height, altText: x.altText.trim() || (x.kind === "board" ? "판서" : "노트"), textLayer: null, canvas: x.canvas }), actor);
  return view(conceptId);
}

// 판서·노트 패널을 편집기에서 다시 그려 바꾸기
export async function replaceDraftPanel(conceptId: number, x: { id: string; png: Uint8Array; canvas: unknown; altText: string }, actor: string): Promise<DraftView> {
  guard(conceptId);
  const row = await mustDraft(conceptId);
  const d = row.draft;
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "board" && p.source !== "note") throw new GateError("판서·노트 패널만 다시 그릴 수 있습니다.", 400);
  tooBig(x.canvas, p.source === "board" ? "판서" : "노트");
  const height = await checked(x.png, d.width);
  const key = await putEditImage(conceptId, x.png, d.width, height);
  await saveDraft(row, replacePanel(d, x.id, { key, height, canvas: x.canvas, altText: x.altText.trim() || p.altText }), actor);
  return view(conceptId);
}

// 패널 편집(게시·편집 패널): 편집기 '확인' 때의 캔버스 스냅숏(바탕 + 말풍선 + 덧그림, 잘라내기 전 크기)을 저장소에 두고 패널 그림을 그것으로 바꾼다.
// 다시 편집할 수 있게 편집 상태(말풍선 층·덧그림 JSON·잘라내기)도 남긴다. 바탕은 원본(raw)이 있으면 원본, 없으면 편집 전 게시 그림(baseKey).
// withBubbles: 편집기가 원본 위에서 말풍선을 객체로 고쳤는가(아니면 말풍선은 바탕 그림에 구워진 그대로이고 층도 그대로).
export async function editDraftPanel(conceptId: number, x: { id: string; withBubbles: boolean; bubbles: EditBubble[]; formulas: PanelLayer["formulas"]; snapshot: Uint8Array; overlayJson: unknown; crop: { top: number; bottom: number }; boardItems?: BoardText[] }, actor: string): Promise<DraftView> {
  guard(conceptId);
  tooBig(x.overlayJson, "덧그림");
  const row = await mustDraft(conceptId);
  const d = row.draft;
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "published" && p.source !== "edited") throw new GateError("판서·노트 패널은 판서·노트 편집기로 고칩니다.", 400);
  let board: { rawKey: string; board: { lines: string[]; items: BoardText[] } } | null = null;
  if (x.boardItems) {
    if (!p.board) throw new GateError("칠판 글이 있는 패널만 칠판 글을 고칠 수 있습니다.", 400);
    // 원본은 빈 칠판(글은 items 로 올린다). 이미 빈 칠판이면 그대로 쓴다
    const rawKey = p.board.items && p.rawKey ? p.rawKey : await putEditImage(conceptId, await boardBackgroundPng(d.width, boardHeight(p)), d.width, boardHeight(p));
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
  const key = await putEditImage(conceptId, r.png, d.width, r.height);
  await saveDraft(row, replacePanel(d, x.id, { source: "edited", key, baseKey: p.baseKey ?? p.key, height: r.height, textLayer: r.layer, editLayer, overlay: x.overlayJson, crop: x.crop, ...board }), actor);
  return view(conceptId);
}

// 패널 편집기 객체 그림(말풍선·내레이션·수식 상자) — 상태 없음, 서버 합성과 같은 모양
export async function renderDraftObjects(x: { width: number; height: number; bubbles: EditBubble[]; formulas: PanelLayer["formulas"] }) {
  const r = await renderEditObjects(x);
  const url = (png: Uint8Array) => `data:image/png;base64,${Buffer.from(png).toString("base64")}`;
  return {
    bubbles: r.bubbles.map(({ png, ...b }) => ({ ...b, url: url(png) })),
    formulas: r.formulas.map(({ png, ...f }) => ({ ...f, url: url(png) })),
  };
}

// 칠판 글 텍스트 객체 그림(상태 없음). items 가 없으면 지금 초안의 칠판 글
export async function renderDraftBoard(conceptId: number, x: { id: string; items?: BoardText[] }) {
  guard(conceptId);
  return renderBoardTexts((await mustDraft(conceptId)).draft, x);
}

export async function deleteDraftPanel(conceptId: number, id: string, actor: string): Promise<DraftView> {
  guard(conceptId);
  const row = await mustDraft(conceptId);
  if (!row.draft.panels.some((p) => p.id === id)) throw new GateError(`패널 ${id} 이(가) 초안에 없습니다.`, 404);
  await saveDraft(row, deletePanel(row.draft, id), actor);
  return view(conceptId);
}

// 초안 버리기: 초안을 지우고, 어느 게시본도 가리키지 않는 편집 그림(파일·자산 행)을 정리한다
export async function discardDraft(conceptId: number): Promise<void> {
  if (isRunning(conceptId)) throw new GateError("실행 중에는 초안을 버릴 수 없습니다."); // 모킹 모드여도 버리기는 된다
  await (await drafts()).remove(conceptId);
  await sweepEditImages(conceptId);
}

// 편집 그림 정리: edits/{uuid}.png 중 어느 게시본·지금 초안도 가리키지 않는 것(버린 초안, 고쳐 쓰며 밀려난 그림). 실패해도 편집 흐름은 막지 않는다.
async function sweepEditImages(conceptId: number): Promise<number> {
  try {
    const pool = await ready();
    const rows = await pool.query(`SELECT DISTINCT storage_key FROM ${C2W.asset} WHERE concept_id = $1 AND panel_id IS NULL AND storage_key LIKE $2`, [conceptId, `${editsBase("dev", conceptId)}%`]);
    const keys = rows.rows.map((r) => String(r.storage_key));
    if (keys.length === 0) return 0;
    const manifests = await Promise.all((await pgStore(pool).listWebtoons(conceptId)).map((w) => readManifest(w.manifestKey)));
    const gone = unreferencedEditKeys(conceptId, keys, manifests, (await loadDraft(conceptId))?.draft ?? null, "dev");
    if (gone.length === 0) return 0;
    const st = storage();
    for (const k of gone) await st.delete?.(k);
    await pool.query(`DELETE FROM ${C2W.asset} WHERE concept_id = $1 AND panel_id IS NULL AND storage_key = ANY($2)`, [conceptId, gone]);
    return gone.length;
  } catch (e) {
    console.warn(`[c2w-edit] 편집 그림 정리 실패(개념 ${conceptId}):`, e instanceof Error ? e.message : e);
    return 0;
  }
}

// 초안 게시 → 새 게시 버전. 작업 이력(job_run kind=publish, scope.source=web-edit)에 남기고 성공하면 초안을 지운다.
export async function publishDraftNow(conceptId: number, actor: string): Promise<{ version: number }> {
  guard(conceptId);
  // 확인 직후 await 없이 실행 표시를 건다: 같은 개념의 두 번째 게시(두 탭·재시도)는 guard 에서 막힌다
  markRunning(conceptId, `web-edit-${randomUUID()}`);
  let jobRunId: string | null = null;
  const pool = db();
  try {
    await ensureC2wColumns(pool);
    const row = await mustDraft(conceptId);
    const d = row.draft;
    const a = await activeRow(conceptId);
    if (a.version !== d.baseVersion) throw new GateError(`초안은 v${d.baseVersion} 기준인데 지금 게시 버전은 v${a.version}입니다. 초안을 버리고 다시 편집하세요.`);
    if (d.panels.length === 0) throw new GateError("패널이 하나도 없습니다. 패널을 하나 이상 남기세요.", 400);
    jobRunId = await createJobRun(pool, { kind: "publish", env: "dev", dryRun: false, callModels: false, scope: { scope: "ids", ids: [conceptId], source: "web-edit", baseVersion: d.baseVersion }, versions: {}, total: 1, createdBy: actor });
    markRunning(conceptId, jobRunId);
    const { webtoon } = await publishDraft({ store: pgStore(pool), storage: storage(), rasterizer: sharpRasterizer(), env: "dev", draft: d, actor, scriptId: a.scriptId, bibleVersion: a.bibleVersion });
    // 게시가 읽은 판일 때만 초안을 지운다(그사이 끝난 편집이 있으면 초안은 낡은 채 남아 경고로 보인다)
    await (await drafts()).remove(conceptId, row.rev);
    await sweepEditImages(conceptId);
    await finishJobRun(pool, jobRunId, { status: "done", processed: 1, failed: 0, costUsd: 0, error: null });
    return { version: webtoon.version };
  } catch (e) {
    if (jobRunId) await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: (e instanceof Error ? e.message : String(e)).slice(0, 300) }).catch(() => undefined);
    throw e;
  } finally {
    markRunning(conceptId, null);
  }
}
