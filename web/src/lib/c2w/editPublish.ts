// 뷰어 편집 초안 → 새 게시 버전. 패널 그림을 화별로 이어 붙여 세그먼트·썸네일·매니페스트를 edits/v{N}/ 에 쓰고 게시 행을 넣는다.
// 매니페스트는 c2w.asset 행을 남기지 않는다(작업 화면의 게시·합성 단계가 편집 매니페스트를 집어 가지 않게).
import { createHash } from "node:crypto";
import { draftLayout, type Draft, type DraftPanel } from "./editDraft.ts";
import { COMPOSE_VERSION, RASTER_VERSION, SEGMENT_MAX_BYTES, type PanelLayer } from "./layout.ts";
import type { Rasterizer } from "./raster.ts";
import { GateError, THUMB_WIDTH, type AssetKind, type C2wStore, type Manifest, type ObjectStorage, type PanelEditState, type WebtoonRow } from "./runner.ts";

const MIME = { webp: "image/webp", png: "image/png" } as const;

// 편집 파일 경로: webtoon/{env}/concepts/{id}/edits/ (작업 화면 산출물 v{스크립트 버전}/ 과 겹치지 않는다)
export const editsBase = (env: string, conceptId: number) => `${(process.env.C2W_S3_PREFIX || "webtoon/").replace(/\/?$/, "/")}${env}/concepts/${conceptId}/edits/`.normalize("NFC");

// 편집 그림 정리: edits/{uuid}.png 중 어느 게시본 매니페스트(panel.composedKey, edit.baseKey·rawKey)도, 지금 초안(key·baseKey·rawKey)도 가리키지 않는 키.
// 게시 폴더(edits/v{N}/…)와 다른 개념의 키는 고르지 않는다.
export function unreferencedEditKeys(conceptId: number, keys: string[], manifests: Manifest[], draft: Pick<Draft, "panels"> | null, env: "dev" | "prod"): string[] {
  const base = editsBase(env, conceptId);
  const own = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[0-9a-f-]{36}\\.png$`);
  const used = new Set<string>();
  for (const m of manifests) for (const p of m.panels) [p.composedKey, p.rawKey, p.edit?.baseKey, p.edit?.rawKey].forEach((k) => k && used.add(k));
  for (const p of draft?.panels ?? []) [p.key, p.baseKey, p.rawKey].forEach((k) => k && used.add(k));
  return keys.filter((k) => own.test(k) && !used.has(k));
}

// 앱용 필드(rawKey 등)는 편집 결과 기준으로 두고, 다음 편집에 필요한 상태는 edit 에 따로 남긴다
function editState(p: DraftPanel): { edit?: PanelEditState } {
  if (p.source === "published") return {};
  const drop = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
  if (p.source === "edited") return { edit: drop({ source: "edited" as const, rawKey: p.rawKey, baseKey: p.baseKey, editLayer: p.editLayer, overlay: p.overlay, crop: p.crop, board: p.board }) };
  return { edit: drop({ source: p.source, canvas: p.canvas }) };
}

// 게시 매니페스트 패널의 board: 고친 줄을 반영(글 판서 패널만)
const boardOf = (p: DraftPanel) => (p.board && p.source !== "board" && p.source !== "note" ? { board: { kind: "text" as const, lines: p.board.lines } } : {});

export async function publishDraft(x: { store: C2wStore; storage: ObjectStorage; rasterizer: Rasterizer; env: string; draft: Draft; actor: string; scriptId: number; bibleVersion: number; editsRoot?: string }): Promise<{ webtoon: WebtoonRow; manifest: Manifest }> {
  const { store, storage, rasterizer, draft: d } = x;
  const rows = await store.listWebtoons(d.conceptId);
  const active = rows.find((r) => r.isActive);
  if (!active || active.version !== d.baseVersion) throw new GateError(`초안은 v${d.baseVersion} 기준인데 지금 게시 버전은 ${active ? `v${active.version}` : "없음"}입니다. 초안을 버리고 다시 편집하세요.`, 409);
  if (d.panels.length === 0) throw new GateError("패널이 하나도 없습니다. 패널을 하나 이상 남기세요.", 400);
  if (!storage.get) throw new Error("저장소에서 그림을 읽을 수 없습니다.");

  const version = Math.max(0, ...rows.map((r) => r.version)) + 1;
  const base = `${x.editsRoot ?? editsBase(x.env, d.conceptId)}v${version}/`;
  const save = async (kind: AssetKind, panelId: string | null, key: string, bytes: Uint8Array, mime: string, width: number | null, height: number | null) => {
    await storage.put(key, bytes, mime);
    await store.saveAsset({ conceptId: d.conceptId, scriptId: x.scriptId, kind, panelId, storageKey: key, sha256: createHash("sha256").update(Buffer.from(bytes).toString("base64")).digest("hex"), width, height, bytes: bytes.length, panelHash: null, stale: false });
  };

  const pngs = new Map<string, Uint8Array>();
  for (const p of d.panels) {
    const b = await storage.get(p.key);
    if (!b) throw new GateError(`패널 ${p.id} 그림(${p.key})을 찾을 수 없습니다.`, 409);
    pngs.set(p.id, b);
  }

  const layout = draftLayout(d);
  const tops = new Map(layout.episodes.flatMap((e) => e.panels.map((p) => [p.id, p.top] as const)));
  const textLayer: PanelLayer[] = d.panels.map((p) => ({
    ...(p.textLayer ?? { bubbles: [], formulas: [] }),
    panelId: p.id, episodeNo: p.episodeNo, width: p.width, height: p.height, top: tops.get(p.id)!, altText: p.altText,
  }));

  const episodes: Manifest["episodes"] = [];
  for (const e of layout.episodes) {
    const strip = await rasterizer.stitch(d.width, e.height, e.panels.map((p) => ({ png: pngs.get(p.id)!, top: p.top })));
    const segments: Manifest["episodes"][number]["segments"] = [];
    for (const s of layout.segments.filter((s) => s.episodeNo === e.no)) {
      const enc = await rasterizer.encode(strip, { crop: { top: s.top, height: s.height }, maxBytes: SEGMENT_MAX_BYTES });
      const key = `${base}episodes/${e.no}/seg-${s.no}.${enc.format}`;
      await save("segment", null, key, enc.bytes, MIME[enc.format], enc.width, enc.height);
      segments.push({ no: s.no, top: s.top, height: s.height, panelIds: s.panelIds, key, bytes: enc.bytes.length, format: enc.format });
    }
    episodes.push({ no: e.no, height: e.height, stripKey: null, segments });
  }
  const first = d.panels[0];
  const t = await rasterizer.encode(pngs.get(first.id)!, { resizeWidth: THUMB_WIDTH });
  const thumbnailKey = `${base}thumbnail.${t.format}`;
  await save("thumbnail", first.id, thumbnailKey, t.bytes, MIME[t.format], t.width, t.height);

  const manifest: Manifest = {
    conceptId: d.conceptId, version, scriptId: x.scriptId, bibleVersion: x.bibleVersion, composeVersion: COMPOSE_VERSION, rasterVersion: RASTER_VERSION, width: d.width,
    episodes,
    panels: d.panels.map((p) => ({ id: p.id, episodeNo: p.episodeNo, top: tops.get(p.id)!, width: p.width, height: p.height, rawKey: p.source === "published" ? p.rawKey : null, composedKey: p.key, altText: p.altText, ...boardOf(p), ...editState(p) })),
    textLayer,
    thumbnailKey,
  };
  const manifestKey = `${base}manifest.json`;
  await storage.put(manifestKey, JSON.stringify(manifest), "application/json");

  // 게시 행은 잠금 안에서 활성 버전이 아직 기준 버전일 때만 넣는다(그사이 다른 게시가 끼었으면 409, 새 파일은 아무 행도 가리키지 않는 채 남는다)
  const webtoon = await store.publish({
    conceptId: d.conceptId, scriptId: x.scriptId, bibleVersion: x.bibleVersion, manifestKey, thumbnailKey,
    episodeCount: episodes.length, panelCount: d.panels.length, altTexts: Object.fromEntries(d.panels.map((p) => [p.id, p.altText])), textLayer, publishedBy: x.actor, title: d.title,
  }, { expectActiveVersion: d.baseVersion });
  return { webtoon, manifest };
}
