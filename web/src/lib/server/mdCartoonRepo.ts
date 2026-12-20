import type pg from "pg";
import { kgPool } from "@/lib/p2c/server/db";
import type { Draft, DraftPanel } from "@/lib/c2w/editDraft";
import { GateError, type PublishRow, type WebtoonRow } from "@/lib/c2w/runner";
import type { CartoonDetail, CartoonListEntry, MdCartoonRepo } from "@/lib/md2cartoon/publish";

// kg.md_cartoons / md_cartoon_versions / md_cartoon_drafts: md2cartoon 게시 카툰(개념 FK 없음). 처음 쓸 때 한 번 테이블을 보장한다.
const DDL = `
CREATE TABLE IF NOT EXISTS kg.md_cartoons (
  id          BIGSERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  range_title TEXT NOT NULL,
  line_from   INT,
  line_to     INT,
  kind        TEXT NOT NULL CHECK (kind IN ('story','concept')),
  source_md   TEXT NOT NULL,
  script      TEXT NOT NULL,
  job_id      TEXT NOT NULL UNIQUE,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS kg.md_cartoon_versions (
  id            BIGSERIAL PRIMARY KEY,
  cartoon_id    BIGINT NOT NULL REFERENCES kg.md_cartoons(id),
  version       INT NOT NULL,
  title         TEXT,
  manifest_key  TEXT NOT NULL,
  thumbnail_key TEXT,
  episode_count INT NOT NULL,
  panel_count   INT NOT NULL,
  alt_texts     JSONB NOT NULL,
  text_layer    JSONB NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  published_by  TEXT,
  published_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  superseded_at TIMESTAMPTZ,
  UNIQUE (cartoon_id, version)
);
CREATE UNIQUE INDEX IF NOT EXISTS md_cartoon_versions_active ON kg.md_cartoon_versions (cartoon_id) WHERE is_active;
CREATE TABLE IF NOT EXISTS kg.md_cartoon_drafts (
  cartoon_id   BIGINT PRIMARY KEY REFERENCES kg.md_cartoons(id),
  base_version INT NOT NULL,
  title        TEXT,
  width        INT NOT NULL,
  panels       JSONB NOT NULL,
  updated_by   TEXT,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

let ready: Promise<void> | null = null;
const ensure = () => (ready ??= Promise.resolve(kgPool("dev").query(DDL)).then(() => undefined).catch((e) => { ready = null; throw e; }));
const db = async (): Promise<pg.Pool> => {
  await ensure();
  return kgPool("dev");
};

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString());
type Row = Record<string, unknown>;
const toRow = (x: Row): WebtoonRow & { publishedAt: string } => ({
  id: Number(x.id), conceptId: Number(x.cartoon_id), version: Number(x.version), title: (x.title as string | null) ?? null, manifestKey: String(x.manifest_key), thumbnailKey: (x.thumbnail_key as string | null) ?? null,
  episodeCount: Number(x.episode_count), panelCount: Number(x.panel_count), altTexts: x.alt_texts as Record<string, string>, textLayer: x.text_layer, isActive: !!x.is_active,
  publishedBy: String(x.published_by ?? ""), scriptId: 0, bibleVersion: 0, supersededBy: null, publishedAt: iso(x.published_at),
});

export function pgMdCartoonRepo(): MdCartoonRepo {
  return {
    async createCartoon(m) {
      const pool = await db();
      try {
        const r = await pool.query(
          `INSERT INTO kg.md_cartoons (title, file_name, range_title, line_from, line_to, kind, source_md, script, job_id, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
          [m.title, m.fileName, m.rangeTitle, m.range?.from ?? null, m.range?.to ?? null, m.kind, m.sourceMd, m.script, m.jobId, m.createdBy],
        );
        return Number(r.rows[0].id);
      } catch (e) {
        if ((e as { code?: string }).code === "23505") throw new GateError("이미 게시한 작업입니다.", 409);
        throw e;
      }
    },
    async discardCartoon(id) {
      await (await db()).query(`DELETE FROM kg.md_cartoons c WHERE c.id = $1 AND NOT EXISTS (SELECT 1 FROM kg.md_cartoon_versions v WHERE v.cartoon_id = c.id)`, [id]);
    },
    async listWebtoons(id) {
      const r = await (await db()).query(`SELECT * FROM kg.md_cartoon_versions WHERE cartoon_id = $1 ORDER BY version DESC`, [id]);
      return r.rows.map(toRow);
    },
    async publish(row: PublishRow, opts) {
      const client = await (await db()).connect();
      try {
        await client.query("BEGIN");
        await client.query(`SELECT id FROM kg.md_cartoons WHERE id = $1 FOR UPDATE`, [row.conceptId]);
        const a = await client.query(`SELECT id, version FROM kg.md_cartoon_versions WHERE cartoon_id = $1 AND is_active`, [row.conceptId]);
        const cur = a.rows[0] ? Number(a.rows[0].version) : null;
        if (cur !== opts.expectActiveVersion) throw new GateError(`게시 버전이 바뀌었습니다(현재 ${cur == null ? "없음" : `v${cur}`}). 초안을 버리고 다시 편집하세요.`, 409);
        const mx = await client.query(`SELECT COALESCE(MAX(version), 0) AS v FROM kg.md_cartoon_versions WHERE cartoon_id = $1`, [row.conceptId]);
        if (a.rows[0]) await client.query(`UPDATE kg.md_cartoon_versions SET is_active = false, superseded_at = now() WHERE id = $1`, [a.rows[0].id]);
        const ins = await client.query(
          `INSERT INTO kg.md_cartoon_versions (cartoon_id, version, title, manifest_key, thumbnail_key, episode_count, panel_count, alt_texts, text_layer, published_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
          [row.conceptId, Number(mx.rows[0].v) + 1, row.title, row.manifestKey, row.thumbnailKey, row.episodeCount, row.panelCount, JSON.stringify(row.altTexts), JSON.stringify(row.textLayer ?? []), row.publishedBy],
        );
        await client.query("COMMIT");
        return toRow(ins.rows[0]);
      } catch (e) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw e;
      } finally {
        client.release();
      }
    },
    async page(page, pageSize): Promise<{ entries: CartoonListEntry[]; total: number }> {
      const pool = await db();
      const total = Number((await pool.query(`SELECT COUNT(*) AS n FROM kg.md_cartoon_versions WHERE is_active`)).rows[0].n);
      const r = await pool.query(
        `SELECT c.id, c.title AS cartoon_title, c.file_name, c.range_title, v.title, v.version, v.panel_count, v.thumbnail_key, v.published_at
         FROM kg.md_cartoon_versions v JOIN kg.md_cartoons c ON c.id = v.cartoon_id WHERE v.is_active ORDER BY v.published_at DESC, c.id DESC LIMIT $1 OFFSET $2`,
        [pageSize, (page - 1) * pageSize],
      );
      return {
        total,
        entries: r.rows.map((x) => ({ id: Number(x.id), title: String(x.title ?? x.cartoon_title), fileName: String(x.file_name), rangeTitle: String(x.range_title), version: Number(x.version), panelCount: Number(x.panel_count), thumbnailKey: (x.thumbnail_key as string | null) ?? null, publishedAt: iso(x.published_at) })),
      };
    },
    async detail(id): Promise<CartoonDetail | null> {
      const pool = await db();
      const r = await pool.query(`SELECT * FROM kg.md_cartoon_versions WHERE cartoon_id = $1 AND is_active`, [id]);
      const c = await pool.query(`SELECT title, file_name, range_title FROM kg.md_cartoons WHERE id = $1`, [id]);
      if (!r.rows[0] || !c.rows[0]) return null;
      const a = toRow(r.rows[0]);
      return { id, title: a.title ?? String(c.rows[0].title), fileName: String(c.rows[0].file_name), rangeTitle: String(c.rows[0].range_title), active: a };
    },
    async loadDraft(id) {
      const r = await (await db()).query(`SELECT base_version, title, width, panels, updated_at::text AS rev FROM kg.md_cartoon_drafts WHERE cartoon_id = $1`, [id]);
      const x = r.rows[0];
      if (!x) return null;
      return { draft: { conceptId: id, baseVersion: Number(x.base_version), title: x.title ?? null, width: Number(x.width), panels: x.panels as DraftPanel[] } as Draft, rev: String(x.rev) };
    },
    async createDraft(d, actor) {
      await (await db()).query(
        `INSERT INTO kg.md_cartoon_drafts (cartoon_id, base_version, title, width, panels, updated_by, updated_at) VALUES ($1,$2,$3,$4,$5,$6, clock_timestamp()) ON CONFLICT (cartoon_id) DO NOTHING`,
        [d.conceptId, d.baseVersion, d.title, d.width, JSON.stringify(d.panels), actor],
      );
    },
    async updateDraft(d, rev, actor) {
      const r = await (await db()).query(
        `UPDATE kg.md_cartoon_drafts SET base_version = $2, title = $3, width = $4, panels = $5, updated_by = $6, updated_at = clock_timestamp() WHERE cartoon_id = $1 AND updated_at::text = $7`,
        [d.conceptId, d.baseVersion, d.title, d.width, JSON.stringify(d.panels), actor, rev],
      );
      if (r.rowCount === 0) throw new GateError("초안이 그사이 바뀌었거나 없어졌습니다(다른 탭의 편집·게시·버리기). 화면을 새로 고쳐 다시 해 주세요.", 409);
    },
    async removeDraft(id, rev) {
      const pool = await db();
      const r = rev === undefined
        ? await pool.query(`DELETE FROM kg.md_cartoon_drafts WHERE cartoon_id = $1`, [id])
        : await pool.query(`DELETE FROM kg.md_cartoon_drafts WHERE cartoon_id = $1 AND updated_at::text = $2`, [id, rev]);
      return (r.rowCount ?? 0) > 0;
    },
  };
}
