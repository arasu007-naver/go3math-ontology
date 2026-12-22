import { kgPool } from "@/lib/p2c/server/db";
import { GateError, rollbackPublish, type Manifest } from "@/lib/c2w/runner";
import { createJobRun, finishJobRun, pgStore } from "@/lib/c2w/server/store";
import { ensureC2wColumns } from "@/lib/c2w/server/ensureColumns";
import { isRunning, markRunning } from "@/lib/server/c2wService";
import { C2W, KG, KG_C2W } from "@/lib/c2w/schema-names";
import { viewerEpisodes, type ViewerEpisode } from "@/lib/c2w/viewer";
import { mockStorage } from "@/lib/server/c2wImageService";
import { s3Storage } from "@/lib/c2w/server/s3";

// 게시된 웹툰 뷰어(/concept2webtoon/view/[conceptId][?v=N]). 게시 행(기본 활성, ?v= 면 그 버전) → 매니페스트 → 세그먼트 자산 id.
// 이전 게시본은 다시 게시할 때 내려갈 뿐(is_active=false) 행과 파일이 남아 있어 그대로 다시 볼 수 있다.
// 이미지는 /api/c2w/assets/[id] 가 비공개 버킷에서 대신 읽어 준다.
export type WebtoonView = {
  conceptId: number;
  title: string; // 화면 제목: 웹툰 제목, 없으면 개념 제목
  webtoonTitle: string | null; // 저장된 웹툰 제목
  conceptTitle: string; // 개념 제목(웹툰 제목이 없을 때 쓰는 값)
  version: number;
  publishedAt: string;
  active: boolean; // 지금 게시 중인 버전인가
  supersededAt: string | null; // 내려간 시각(이전 버전)
  panelCount: number;
  bibleVersion: number;
  episodes: ViewerEpisode[];
};

const db = () => kgPool("dev");

export type WebtoonVersion = { version: number; active: boolean; publishedAt: string; panelCount: number; sameAs: number | null }; // sameAs: 같은 내용을 되돌려 다시 게시한 원래 버전

// 그 개념의 모든 게시 버전(최신 먼저)
export async function webtoonVersions(conceptId: number): Promise<WebtoonVersion[]> {
  const r = await db().query(`SELECT version, is_active, published_at, panel_count, manifest_key FROM ${KG_C2W.webtoons} WHERE concept_id = $1 ORDER BY version DESC`, [conceptId]);
  // 같은 매니페스트의 가장 이른 버전(되돌리기로 다시 게시된 행이면 그 원래 버전)
  const first = new Map<string, number>();
  for (const x of [...r.rows].reverse()) if (!first.has(x.manifest_key)) first.set(x.manifest_key, Number(x.version));
  return r.rows.map((x) => {
    const orig = first.get(x.manifest_key)!;
    return { version: Number(x.version), active: !!x.is_active, publishedAt: new Date(x.published_at).toISOString(), panelCount: Number(x.panel_count), sameAs: orig === Number(x.version) ? null : orig };
  });
}

// version 이 없으면 활성 게시본, 있으면 그 버전(내려간 이전 버전 포함)
export async function publishedWebtoonView(conceptId: number, version: number | null = null): Promise<WebtoonView | null> {
  await ensureC2wColumns(db());
  const r = await db().query(
    `SELECT w.version, w.is_active, w.superseded_at, w.manifest_key, w.panel_count, w.bible_version, w.published_at, w.title AS webtoon_title, c.title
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
    title: row.webtoon_title?.trim() || String(row.title ?? "").replace(/<[^>]*>/g, "").trim(),
    webtoonTitle: row.webtoon_title ?? null,
    conceptTitle: String(row.title ?? "").replace(/<[^>]*>/g, "").trim(),
    version: Number(row.version),
    publishedAt: new Date(row.published_at).toISOString(),
    active: !!row.is_active,
    supersededAt: row.superseded_at ? new Date(row.superseded_at).toISOString() : null,
    panelCount: Number(row.panel_count),
    bibleVersion: Number(row.bible_version),
    episodes: viewerEpisodes(manifest, ids),
  };
}

export type PublishedWebtoonEntry = { id: number; title: string; conceptTitle: string; version: number; panelCount: number; thumbnailAssetId: number | null; publishedAt: string };

// 활성 게시본 목록(/cartoon 통합 페이지). 최근 게시 먼저
export async function listPublishedWebtoons(page: number, pageSize: number): Promise<{ entries: PublishedWebtoonEntry[]; page: number; total: number; total_pages: number }> {
  const pg = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const size = Number.isFinite(pageSize) ? Math.min(50, Math.max(1, Math.floor(pageSize))) : 10;
  await ensureC2wColumns(db());
  const t = await db().query(`SELECT count(*)::int AS n FROM ${KG_C2W.webtoons} w JOIN ${KG.concepts} c ON c.id = w.concept_id WHERE w.is_active`);
  const total = Number(t.rows[0]?.n ?? 0);
  const r = await db().query(
    `SELECT w.concept_id, w.version, w.panel_count, w.published_at, w.title AS webtoon_title, c.title,
            (SELECT max(a.id) FROM ${C2W.asset} a WHERE a.storage_key = w.thumbnail_key) AS thumb_id
       FROM ${KG_C2W.webtoons} w JOIN ${KG.concepts} c ON c.id = w.concept_id
      WHERE w.is_active
      ORDER BY w.published_at DESC, w.id DESC
      OFFSET $1 LIMIT $2`,
    [(pg - 1) * size, size]
  );
  return {
    entries: r.rows.map((row) => {
      const conceptTitle = String(row.title ?? "").replace(/<[^>]*>/g, "").trim();
      return {
        id: Number(row.concept_id),
        title: row.webtoon_title?.trim() || conceptTitle,
        conceptTitle,
        version: Number(row.version),
        panelCount: Number(row.panel_count),
        thumbnailAssetId: row.thumb_id == null ? null : Number(row.thumb_id),
        publishedAt: new Date(row.published_at).toISOString(),
      };
    }),
    page: pg,
    total,
    total_pages: Math.ceil(total / size),
  };
}

// 되돌리기(웹): 이전 게시 버전을 새 버전으로 다시 게시한다(현재 버전은 내려간다). 작업 이력(job_run kind=publish)에 남긴다.
export async function rollbackWebtoon(conceptId: number, version: number, actor: string): Promise<{ version: number }> {
  if (isRunning(conceptId)) throw new GateError("실행 중에는 되돌릴 수 없습니다.");
  const pool = db();
  // 없는 버전·현재 버전은 작업 이력을 남기기 전에 거절(rollbackPublish 도 다시 확인한다)
  const target = (await pgStore(pool).listWebtoons(conceptId)).find((w) => w.version === version);
  if (!target) throw new GateError(`게시 버전 v${version}이(가) 없습니다.`, 404);
  if (target.isActive) throw new GateError(`v${version}은(는) 이미 현재 게시 버전입니다.`);
  const jobRunId = await createJobRun(pool, { kind: "publish", env: "dev", dryRun: false, callModels: false, scope: { scope: "ids", ids: [conceptId], source: "web", rollbackTo: version }, versions: {}, total: 1, createdBy: actor });
  markRunning(conceptId, jobRunId);
  try {
    const w = await rollbackPublish(pgStore(pool), conceptId, version, actor);
    await finishJobRun(pool, jobRunId, { status: "done", processed: 1, failed: 0, costUsd: 0, error: null });
    return { version: w.version };
  } catch (e) {
    await finishJobRun(pool, jobRunId, { status: "failed", processed: 1, failed: 1, costUsd: 0, error: (e instanceof Error ? e.message : String(e)).slice(0, 300) }).catch(() => undefined);
    throw e;
  } finally {
    markRunning(conceptId, null);
  }
}
