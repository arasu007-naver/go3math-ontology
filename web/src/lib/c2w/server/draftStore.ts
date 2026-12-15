import type pg from "pg";
import type { Draft, DraftPanel } from "../editDraft.ts";
import { GateError } from "../runner.ts";
import { C2W } from "../schema-names.ts";

// 뷰어 편집 초안(c2w.webtoon_draft) 읽기·쓰기. 고치기는 읽은 판(rev = updated_at 글자)이 그대로일 때만 한다:
// 동시에 들어온 두 편집이 서로를 덮거나, 게시·버리기로 지운 뒤 늦게 끝난 편집이 초안을 다시 만들지 않게.
export type DraftRow = { draft: Draft; rev: string };

export function draftStore(db: pg.Pool) {
  return {
    async load(conceptId: number): Promise<DraftRow | null> {
      const r = await db.query(`SELECT base_version, title, width, panels, updated_at::text AS rev FROM ${C2W.webtoonDraft} WHERE concept_id = $1`, [conceptId]);
      const x = r.rows[0];
      if (!x) return null;
      return { draft: { conceptId, baseVersion: Number(x.base_version), title: x.title ?? null, width: Number(x.width), panels: x.panels as DraftPanel[] }, rev: String(x.rev) };
    },
    // 없을 때만 만든다(두 탭이 동시에 열어도 먼저 만든 초안이 남는다)
    async create(d: Draft, actor: string): Promise<void> {
      await db.query(
        `INSERT INTO ${C2W.webtoonDraft} (concept_id, base_version, title, width, panels, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6, clock_timestamp()) ON CONFLICT (concept_id) DO NOTHING`,
        [d.conceptId, d.baseVersion, d.title, d.width, JSON.stringify(d.panels), actor],
      );
    },
    async update(d: Draft, rev: string, actor: string): Promise<void> {
      const r = await db.query(
        `UPDATE ${C2W.webtoonDraft} SET base_version = $2, title = $3, width = $4, panels = $5, updated_by = $6, updated_at = clock_timestamp() WHERE concept_id = $1 AND updated_at::text = $7`,
        [d.conceptId, d.baseVersion, d.title, d.width, JSON.stringify(d.panels), actor, rev],
      );
      if (r.rowCount === 0) throw new GateError("초안이 그사이 바뀌었거나 없어졌습니다(다른 탭의 편집·게시·버리기). 화면을 새로 고쳐 다시 해 주세요.", 409);
    },
    // rev 를 주면 그 판일 때만 지운다(지웠으면 true)
    async remove(conceptId: number, rev?: string): Promise<boolean> {
      const r = rev === undefined
        ? await db.query(`DELETE FROM ${C2W.webtoonDraft} WHERE concept_id = $1`, [conceptId])
        : await db.query(`DELETE FROM ${C2W.webtoonDraft} WHERE concept_id = $1 AND updated_at::text = $2`, [conceptId, rev]);
      return (r.rowCount ?? 0) > 0;
    },
  };
}
