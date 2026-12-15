import { kgPool } from "@/lib/p2c/server/db";
import type { Manifest } from "@/lib/c2w/runner";
import { C2W, KG, KG_C2W } from "@/lib/c2w/schema-names";
import { viewerEpisodes, type ViewerEpisode } from "@/lib/c2w/viewer";
import { mockStorage } from "@/lib/server/c2wImageService";
import { s3Storage } from "@/lib/c2w/server/s3";

// 게시된 웹툰 뷰어(/concept2webtoon/view/[conceptId][?v=N]). 게시 행(기본 활성, ?v= 면 그 버전) → 매니페스트 → 세그먼트 자산 id.
// 이전 게시본은 다시 게시할 때 내려갈 뿐(is_active=false) 행과 파일이 남아 있어 그대로 다시 볼 수 있다.
// 이미지는 /api/c2w/assets/[id] 가 비공개 버킷에서 대신 읽어 준다.
export type WebtoonView = {
  conceptId: number;
  title: string;
  version: number;
  publishedAt: string;
  active: boolean; // 지금 게시 중인 버전인가
  supersededAt: string | null; // 내려간 시각(이전 버전)
  panelCount: number;
  bibleVersion: number;
  episodes: ViewerEpisode[];
};

const db = () => kgPool("dev");

export type WebtoonVersion = { version: number; active: boolean; publishedAt: string; panelCount: number };

// 그 개념의 모든 게시 버전(최신 먼저)
export async function webtoonVersions(conceptId: number): Promise<WebtoonVersion[]> {
  const r = await db().query(`SELECT version, is_active, published_at, panel_count FROM ${KG_C2W.webtoons} WHERE concept_id = $1 ORDER BY version DESC`, [conceptId]);
  return r.rows.map((x) => ({ version: Number(x.version), active: !!x.is_active, publishedAt: new Date(x.published_at).toISOString(), panelCount: Number(x.panel_count) }));
}

// version 이 없으면 활성 게시본, 있으면 그 버전(내려간 이전 버전 포함)
export async function publishedWebtoonView(conceptId: number, version: number | null = null): Promise<WebtoonView | null> {
  const r = await db().query(
    `SELECT w.version, w.is_active, w.superseded_at, w.manifest_key, w.panel_count, w.bible_version, w.published_at, c.title
       FROM ${KG_C2W.webtoons} w JOIN ${KG.concepts} c ON c.id = w.concept_id
      WHERE w.concept_id = $1 AND ${version === null ? "w.is_active" : "w.version = $2"}`,
    version === null ? [conceptId] : [conceptId, version]
  );
  const row = r.rows[0];
  if (!row) return null;
  const bytes = (await mockStorage().get!(row.manifest_key)) ?? (await s3Storage().get!(row.manifest_key));
  if (!bytes) throw new Error(`매니페스트를 읽지 못했습니다: ${row.manifest_key}`);
  const manifest = JSON.parse(Buffer.from(bytes).toString("utf8")) as Manifest;
  const keys = manifest.episodes.flatMap((e) => e.segments.map((s) => s.key));
  // 같은 키로 다시 합성하면 행이 여러 개다: 가장 최근 행을 쓴다(파일은 같은 키에 덮어씀)
  const a = await db().query(`SELECT DISTINCT ON (storage_key) id, storage_key FROM ${C2W.asset} WHERE storage_key = ANY($1) AND kind = 'segment' ORDER BY storage_key, id DESC`, [keys]);
  const ids = new Map<string, number>(a.rows.map((x) => [x.storage_key as string, Number(x.id)]));
  return {
    conceptId,
    title: String(row.title ?? "").replace(/<[^>]*>/g, "").trim(),
    version: Number(row.version),
    publishedAt: new Date(row.published_at).toISOString(),
    active: !!row.is_active,
    supersededAt: row.superseded_at ? new Date(row.superseded_at).toISOString() : null,
    panelCount: Number(row.panel_count),
    bibleVersion: Number(row.bible_version),
    episodes: viewerEpisodes(manifest, ids),
  };
}
