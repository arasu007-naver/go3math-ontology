import type { Draft } from "../c2w/editDraft.ts";
import { GateError, type Manifest, type ObjectStorage, type PublishRow, type WebtoonRow } from "../c2w/runner.ts";
import { isSafeAssetKey } from "../md2cartoonJobs.ts";

// md2cartoon 게시(순수 부분): 저장소 인터페이스, 메모리 저장소, 키 복사·manifest 다시 쓰기, asset 읽기.
// DB·@/·server-only 를 쓰지 않는다(node test 로 검증).
export type CartoonMeta = {
  title: string; fileName: string; rangeTitle: string; range?: { from: number; to: number }; kind: "story" | "concept";
  sourceMd: string; script: string; jobId: string; createdBy: string | null;
};
export type CartoonListEntry = { id: number; title: string; fileName: string; rangeTitle: string; version: number; panelCount: number; thumbnailKey: string | null; publishedAt: string };
export type CartoonDetail = { id: number; title: string; fileName: string; rangeTitle: string; active: WebtoonRow & { publishedAt: string } };
export type MdDraftRow = { draft: Draft; rev: string };

export interface MdCartoonRepo {
  createCartoon(meta: CartoonMeta): Promise<number>; // job_id 가 이미 있으면 GateError(409)
  discardCartoon(cartoonId: number): Promise<void>; // 게시 버전이 없는 카툰 행 정리(게시 도중 실패)
  listWebtoons(cartoonId: number): Promise<WebtoonRow[]>;
  publish(row: PublishRow, opts: { expectActiveVersion: number | null }): Promise<WebtoonRow>;
  page(page: number, pageSize: number): Promise<{ entries: CartoonListEntry[]; total: number }>;
  detail(cartoonId: number): Promise<CartoonDetail | null>;
  loadDraft(cartoonId: number): Promise<MdDraftRow | null>;
  createDraft(d: Draft, actor: string): Promise<void>;
  updateDraft(d: Draft, rev: string, actor: string): Promise<void>;
  removeDraft(cartoonId: number, rev?: string): Promise<boolean>;
}

export const cartoonRoot = (id: number) => `md2cartoon/cartoons/${id}/`;
export const cartoonV1Root = (id: number) => `${cartoonRoot(id)}v1/`;
export const MAX_PAGE_SIZE = 50;
export const clampPageSize = (n: unknown) => {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) && v >= 1 ? Math.min(v, MAX_PAGE_SIZE) : 10;
};

const MIME = (k: string) => (k.endsWith(".png") ? "image/png" : k.endsWith(".json") ? "application/json" : "image/webp");

export function manifestKeys(m: Manifest): string[] {
  const s = new Set<string>();
  if (m.thumbnailKey) s.add(m.thumbnailKey);
  for (const e of m.episodes) {
    if (e.stripKey) s.add(e.stripKey);
    for (const g of e.segments) s.add(g.key);
  }
  for (const p of m.panels) {
    if (p.rawKey) s.add(p.rawKey);
    if (p.composedKey) s.add(p.composedKey);
  }
  return [...s];
}

// 작업 접두사 저장소(src)의 모든 키를 md2cartoon/cartoons/{id}/v1/ 로 복사하고 키를 바꾼 manifest 를 쓴다.
export async function copyManifestTo(src: { get: (k: string) => Promise<Uint8Array | null> }, dest: ObjectStorage, cartoonId: number, m: Manifest): Promise<{ manifest: Manifest; manifestKey: string }> {
  const root = cartoonV1Root(cartoonId);
  for (const k of manifestKeys(m)) {
    const b = await src.get(k);
    if (!b) throw new GateError(`게시할 파일을 찾을 수 없습니다: ${k}`, 409);
    await dest.put(root + k, b, MIME(k));
  }
  const re = (k: string | null) => (k ? root + k : null);
  const manifest: Manifest = {
    ...m, conceptId: cartoonId, version: 1,
    thumbnailKey: re(m.thumbnailKey),
    episodes: m.episodes.map((e) => ({ ...e, stripKey: re(e.stripKey), segments: e.segments.map((g) => ({ ...g, key: root + g.key })) })),
    panels: m.panels.map((p) => ({ ...p, rawKey: re(p.rawKey), composedKey: re(p.composedKey) })),
  };
  const manifestKey = `${root}manifest.json`;
  await dest.put(manifestKey, JSON.stringify(manifest), "application/json");
  return { manifest, manifestKey };
}

export const publishRowOf = (cartoonId: number, title: string | null, manifestKey: string, m: Manifest, actor: string): PublishRow => ({
  conceptId: cartoonId, scriptId: 0, bibleVersion: 0, manifestKey, thumbnailKey: m.thumbnailKey,
  episodeCount: m.episodes.length, panelCount: m.panels.length, altTexts: Object.fromEntries(m.panels.map((p) => [p.id, p.altText])), textLayer: m.textLayer, publishedBy: actor, title,
});

export type AssetResp = { status: number; body: { bytes: Uint8Array; contentType: string } | { error: string } };
export async function readCartoonAsset(storage: ObjectStorage, cartoonId: number, key: string): Promise<AssetResp> {
  if (!key || !isSafeAssetKey(key) || !key.startsWith(cartoonRoot(cartoonId))) return { status: 400, body: { error: "잘못된 key 입니다." } };
  const bytes = (await storage.get?.(key)) ?? null;
  if (!bytes) return { status: 404, body: { error: "파일이 없습니다." } };
  return { status: 200, body: { bytes, contentType: key.endsWith(".png") ? "image/png" : "image/webp" } };
}

export const parseManifest = (b: Uint8Array): Manifest => JSON.parse(Buffer.from(b).toString("utf8")) as Manifest;

// 테스트용 메모리 저장소(PG 저장소와 같은 규칙)
export function memoryMdCartoonRepo(now: () => Date = () => new Date()): MdCartoonRepo & { cartoons: Map<number, CartoonMeta & { id: number }>; versions: WebtoonRow[] } {
  const cartoons = new Map<number, CartoonMeta & { id: number }>();
  const versions: (WebtoonRow & { publishedAt: string })[] = [];
  const drafts = new Map<number, MdDraftRow>();
  let seq = 0;
  let vid = 0;
  let tick = 0;
  const rows = (id: number) => versions.filter((v) => v.conceptId === id).sort((a, b) => b.version - a.version);
  return {
    cartoons, versions,
    async createCartoon(meta) {
      if ([...cartoons.values()].some((c) => c.jobId === meta.jobId)) throw new GateError("이미 게시한 작업입니다.", 409);
      const id = ++seq;
      cartoons.set(id, { ...meta, id });
      return id;
    },
    async discardCartoon(id) { if (!versions.some((v) => v.conceptId === id)) cartoons.delete(id); },
    async listWebtoons(id) { return rows(id); },
    async publish(row, opts) {
      const all = rows(row.conceptId);
      const active = all.find((v) => v.isActive);
      if ((active?.version ?? null) !== opts.expectActiveVersion) throw new GateError(`게시 버전이 바뀌었습니다(현재 ${active ? `v${active.version}` : "없음"}).`, 409);
      const next: WebtoonRow & { publishedAt: string } = { ...row, id: ++vid, version: Math.max(0, ...all.map((v) => v.version)) + 1, isActive: true, supersededBy: null, publishedAt: new Date(now().getTime() + ++tick).toISOString() };
      if (active) { active.isActive = false; active.supersededBy = next.id; }
      versions.push(next);
      return next;
    },
    async page(page, pageSize) {
      const act = versions.filter((v) => v.isActive).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.conceptId - a.conceptId);
      const entries = act.slice((page - 1) * pageSize, page * pageSize).map((v) => {
        const c = cartoons.get(v.conceptId)!;
        return { id: c.id, title: v.title ?? c.title, fileName: c.fileName, rangeTitle: c.rangeTitle, version: v.version, panelCount: v.panelCount, thumbnailKey: v.thumbnailKey, publishedAt: v.publishedAt };
      });
      return { entries, total: act.length };
    },
    async detail(id) {
      const c = cartoons.get(id);
      const a = rows(id).find((v) => v.isActive);
      return c && a ? { id, title: a.title ?? c.title, fileName: c.fileName, rangeTitle: c.rangeTitle, active: a as WebtoonRow & { publishedAt: string } } : null;
    },
    async loadDraft(id) { return drafts.get(id) ?? null; },
    async createDraft(d) { if (!drafts.has(d.conceptId)) drafts.set(d.conceptId, { draft: d, rev: String(++tick) }); },
    async updateDraft(d, rev) {
      const cur = drafts.get(d.conceptId);
      if (!cur || cur.rev !== rev) throw new GateError("초안이 그사이 바뀌었거나 없어졌습니다(다른 탭의 편집·게시·버리기). 화면을 새로 고쳐 다시 해 주세요.", 409);
      drafts.set(d.conceptId, { draft: d, rev: String(++tick) });
    },
    async removeDraft(id, rev) {
      const cur = drafts.get(id);
      if (!cur || (rev !== undefined && cur.rev !== rev)) return false;
      return drafts.delete(id);
    },
  };
}
