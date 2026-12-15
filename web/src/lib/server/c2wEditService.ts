import { createHash, randomUUID } from "node:crypto";
import { kgPool } from "@/lib/p2c/server/db";
import { changeCount, deletePanel, draftFromManifest, insertPanel, newPanelId, replacePanel, type Draft, type DraftPanel, type EditBubble } from "@/lib/c2w/editDraft";
import { editsBase, publishDraft } from "@/lib/c2w/editPublish";
import { checkUploadPng, EDIT_LIMITS, placeEditBubble, rebakePanel } from "@/lib/c2w/editRaster";
import type { PanelLayer } from "@/lib/c2w/layout";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError, type Manifest, type WebtoonRow } from "@/lib/c2w/runner";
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

type DraftRow = { draft: Draft; updatedAt: string };
async function loadDraft(conceptId: number): Promise<DraftRow | null> {
  const r = await (await ready()).query(`SELECT base_version, title, width, panels, updated_at FROM ${C2W.webtoonDraft} WHERE concept_id = $1`, [conceptId]);
  const x = r.rows[0];
  if (!x) return null;
  return { draft: { conceptId, baseVersion: Number(x.base_version), title: x.title ?? null, width: Number(x.width), panels: x.panels as DraftPanel[] }, updatedAt: new Date(x.updated_at).toISOString() };
}

async function saveDraft(d: Draft, actor: string) {
  await (await ready()).query(
    `INSERT INTO ${C2W.webtoonDraft} (concept_id, base_version, title, width, panels, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6, now())
     ON CONFLICT (concept_id) DO UPDATE SET base_version = EXCLUDED.base_version, title = EXCLUDED.title, width = EXCLUDED.width, panels = EXCLUDED.panels, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [d.conceptId, d.baseVersion, d.title, d.width, JSON.stringify(d.panels), actor],
  );
}

async function mustDraft(conceptId: number): Promise<Draft> {
  const r = await loadDraft(conceptId);
  if (!r) throw new GateError("편집 중인 초안이 없습니다. 수정을 다시 눌러 주세요.", 404);
  return r.draft;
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
  return { draft: d, images, changes: base ? changeCount(d, base, baseRow?.title ?? null) : d.panels.length, activeVersion: active?.version ?? null, stale: active?.version !== d.baseVersion, updatedAt: row.updatedAt };
}

// 편집 모드 열기: 초안이 있으면 그대로(낡았는지 표시), 없으면 지금 게시 버전에서 새로 만든다
export async function openDraft(conceptId: number, actor: string): Promise<DraftView> {
  guard(conceptId);
  if (!(await loadDraft(conceptId))) {
    const a = await activeRow(conceptId);
    await saveDraft(draftFromManifest(await readManifest(a.manifestKey), a.version, a.title ?? null), actor);
  }
  return view(conceptId);
}

export async function setDraftTitle(conceptId: number, title: string | null, actor: string): Promise<DraftView> {
  guard(conceptId);
  const d = await mustDraft(conceptId);
  const t = title?.trim() || null;
  if (t && t.length > 100) throw new GateError("제목은 100자까지입니다.", 400);
  await saveDraft({ ...d, title: t }, actor);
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
  const d = await mustDraft(conceptId);
  const height = await checked(x.png, d.width);
  const episodeNo = x.afterId === null ? (d.panels[0]?.episodeNo ?? 1) : (d.panels.find((p) => p.id === x.afterId)?.episodeNo ?? 1);
  if (x.afterId !== null && !d.panels.some((p) => p.id === x.afterId)) throw new GateError(`패널 ${x.afterId} 이(가) 초안에 없습니다.`, 404);
  const key = await putEditImage(conceptId, x.png, d.width, height);
  const id = newPanelId(d, episodeNo, x.kind === "board" ? "b" : "n");
  await saveDraft(insertPanel(d, x.afterId, { id, source: x.kind, key, rawKey: null, width: d.width, height, altText: x.altText.trim() || (x.kind === "board" ? "판서" : "노트"), textLayer: null, canvas: x.canvas }), actor);
  return view(conceptId);
}

// 판서·노트 패널을 편집기에서 다시 그려 바꾸기
export async function replaceDraftPanel(conceptId: number, x: { id: string; png: Uint8Array; canvas: unknown; altText: string }, actor: string): Promise<DraftView> {
  guard(conceptId);
  const d = await mustDraft(conceptId);
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "board" && p.source !== "note") throw new GateError("판서·노트 패널만 다시 그릴 수 있습니다.", 400);
  const height = await checked(x.png, d.width);
  const key = await putEditImage(conceptId, x.png, d.width, height);
  await saveDraft(replacePanel(d, x.id, { key, height, canvas: x.canvas, altText: x.altText.trim() || p.altText }), actor);
  return view(conceptId);
}

// 패널 편집(게시·편집 패널): 말풍선 다시 굽기 + 덧그림 + 잘라내기. 원본(raw)이 없으면 게시 그림 위에 덧그림·잘라내기만.
export async function editDraftPanel(conceptId: number, x: { id: string; bubbles: EditBubble[]; overlay: Uint8Array | null; overlayJson: unknown; crop: { top: number; bottom: number } }, actor: string): Promise<DraftView> {
  guard(conceptId);
  const d = await mustDraft(conceptId);
  const p = d.panels.find((q) => q.id === x.id);
  if (!p) throw new GateError(`패널 ${x.id} 이(가) 초안에 없습니다.`, 404);
  if (p.source !== "published" && p.source !== "edited") throw new GateError("판서·노트 패널은 판서·노트 편집기로 고칩니다.", 400);
  if (x.overlay && x.overlay.length > EDIT_LIMITS.maxBytes) throw new GateError("덧그림이 5MB 를 넘습니다.", 400);
  const baseKey = p.baseKey ?? p.key;
  const prior: PanelLayer = p.editLayer ?? p.textLayer ?? { panelId: p.id, episodeNo: p.episodeNo, width: p.width, height: p.height, top: 0, bubbles: [], formulas: [], altText: p.altText };
  const st = storage();
  const raw = p.rawKey ? await st.get!(p.rawKey) : null;
  const composed = raw ? undefined : ((await st.get!(baseKey)) ?? undefined);
  if (!raw && !composed) throw new GateError(`패널 ${p.id} 그림을 찾을 수 없습니다.`, 409);
  let r: Awaited<ReturnType<typeof rebakePanel>>;
  try {
    r = await rebakePanel({ raw, composed, base: prior, bubbles: x.bubbles, overlay: x.overlay, crop: x.crop });
  } catch (e) {
    throw new GateError(e instanceof Error ? e.message : String(e), 400);
  }
  const editLayer: PanelLayer = raw ? { ...prior, bubbles: x.bubbles.map(placeEditBubble) } : prior;
  const key = await putEditImage(conceptId, r.png, d.width, r.height);
  await saveDraft(replacePanel(d, x.id, { source: "edited", key, baseKey, height: r.height, textLayer: r.layer, editLayer, overlay: x.overlayJson, crop: x.crop }), actor);
  return view(conceptId);
}

export async function deleteDraftPanel(conceptId: number, id: string, actor: string): Promise<DraftView> {
  guard(conceptId);
  const d = await mustDraft(conceptId);
  if (!d.panels.some((p) => p.id === id)) throw new GateError(`패널 ${id} 이(가) 초안에 없습니다.`, 404);
  await saveDraft(deletePanel(d, id), actor);
  return view(conceptId);
}

// 초안 버리기: 행만 지운다(편집 그림 파일은 어느 게시 행도 가리키지 않는 채 남는다)
export async function discardDraft(conceptId: number): Promise<void> {
  await (await ready()).query(`DELETE FROM ${C2W.webtoonDraft} WHERE concept_id = $1`, [conceptId]);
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
    const d = await mustDraft(conceptId);
    const a = await activeRow(conceptId);
    if (a.version !== d.baseVersion) throw new GateError(`초안은 v${d.baseVersion} 기준인데 지금 게시 버전은 v${a.version}입니다. 초안을 버리고 다시 편집하세요.`);
    if (d.panels.length === 0) throw new GateError("패널이 하나도 없습니다. 패널을 하나 이상 남기세요.", 400);
    jobRunId = await createJobRun(pool, { kind: "publish", env: "dev", dryRun: false, callModels: false, scope: { scope: "ids", ids: [conceptId], source: "web-edit", baseVersion: d.baseVersion }, versions: {}, total: 1, createdBy: actor });
    markRunning(conceptId, jobRunId);
    const { webtoon } = await publishDraft({ store: pgStore(pool), storage: storage(), rasterizer: sharpRasterizer(), env: "dev", draft: d, actor, scriptId: a.scriptId, bibleVersion: a.bibleVersion });
    await discardDraft(conceptId);
    await finishJobRun(pool, jobRunId, { status: "done", processed: 1, failed: 0, costUsd: 0, error: null });
    return { version: webtoon.version };
  } catch (e) {
    if (jobRunId) await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: (e instanceof Error ? e.message : String(e)).slice(0, 300) }).catch(() => undefined);
    throw e;
  } finally {
    markRunning(conceptId, null);
  }
}
