import type pg from "pg";
import { KG } from "../schema-names.ts";
import { TEXTBOOK_WRITER } from "../../textbookSource.ts";
import { invalidateKgCache } from "../../server/kgCache.ts";

// legacy 원본(MariaDB math_concepts)의 수정(admin-web concept-form)을 KG 사본(kg.math_concepts)에 반영한다. 원본은 SELECT 만.
export type LegacyConceptRaw = {
  rawTitle: string;
  rawStatement: string;
  htmlTitle: string | null;
  htmlStatement: string | null;
  conceptType: string | null;
  mathField: string | null;
  difficultyLevel: number | null;
  imgPath: string | null;
  updatedAt: string | Date | null;
};
export type LegacyReader = (ids: number[]) => Promise<LegacyConceptRaw[] & { id?: number }[]>;
export type SyncResult = { updated: boolean; error?: string };

const defaultReader: LegacyReader = async (ids) => {
  const m = await import("@/lib/server/legacyDb");
  return m.getRawConceptsByIds(ids);
};

const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null) || (a != null && b != null && String(a) === String(b));

export async function syncConceptFromLegacy(db: pg.Pool, conceptId: number, read: LegacyReader = defaultReader): Promise<SyncResult> {
  try {
    const c = await db.query(
      `SELECT source_id, title, statement, html_title, html_statement, concept_type, math_field, difficulty_level, img_path, written_by FROM ${KG.concepts} WHERE id = $1`,
      [conceptId],
    );
    const row = c.rows[0];
    const sourceId = row?.source_id == null ? 0 : Number(row.source_id);
    if (!row || !(sourceId > 0)) return { updated: false };
    if (row.written_by === TEXTBOOK_WRITER) return { updated: false }; // 교과서 문답으로 덮어쓴 개념은 원본으로 되돌리지 않는다
    const raw = (await read([sourceId]))[0];
    if (!raw) return { updated: false };
    const pairs: [unknown, unknown][] = [
      [raw.rawTitle, row.title],
      [raw.rawStatement, row.statement],
      [raw.htmlTitle, row.html_title],
      [raw.htmlStatement, row.html_statement],
      [raw.conceptType, row.concept_type],
      [raw.mathField, row.math_field],
      [raw.difficultyLevel, row.difficulty_level],
      [raw.imgPath, row.img_path],
    ];
    if (pairs.every(([a, b]) => same(a, b))) return { updated: false };
    await db.query(
      `UPDATE ${KG.concepts} SET title = $2, statement = $3, html_title = $4, html_statement = $5, concept_type = $6, math_field = $7, difficulty_level = $8, img_path = $9, source_updated_at = $10, updated_at = now() WHERE id = $1`,
      [conceptId, raw.rawTitle, raw.rawStatement, raw.htmlTitle, raw.htmlStatement, raw.conceptType, raw.mathField, raw.difficultyLevel, raw.imgPath, raw.updatedAt],
    );
    await invalidateKgCache();
    return { updated: true };
  } catch (e) {
    return { updated: false, error: e instanceof Error ? e.message : String(e) };
  }
}
