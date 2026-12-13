import type pg from "pg";
import { bibleContentHash, type Bible } from "../bible.ts";
import type { BibleRow, BibleStore, SheetRef } from "../bibleRunner.ts";
import { C2W } from "../schema-names.ts";
import { pgStore } from "./store.ts";

// c2w.character_bible + c2w.asset(kind character_sheet·style_ref, concept_id·script_id 없음, panel_id = 시트 키, panel_hash = 시트 해시)
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pg 행은 열 이름으로 읽는다
type Row = Record<string, any>;

export const sheetOf = (r: Row): SheetRef => {
  const [a, b] = String(r.panel_id).split(":");
  return {
    assetId: Number(r.id), key: r.panel_id, kind: r.kind, characterId: a === "bg" ? null : a, view: b, storageKey: r.storage_key, sha256: r.sha256,
    sheetHash: r.panel_hash, width: r.width, height: r.height, bytes: r.bytes,
  };
};

export function pgBibleStore(db: pg.Pool): BibleStore {
  const load = async (r: Row | undefined): Promise<BibleRow | null> => {
    if (!r) return null;
    const ids: number[] = (r.sheet_asset_ids ?? []).map(Number);
    const a = ids.length ? await db.query(`SELECT * FROM ${C2W.asset} WHERE id = ANY($1::bigint[])`, [ids]) : { rows: [] as Row[] };
    const byId = new Map(a.rows.map((x) => [Number(x.id), sheetOf(x)]));
    return {
      version: Number(r.version), bible: r.bible as Bible, contentHash: bibleContentHash(r.bible as Bible), sheets: ids.map((id) => byId.get(id)).filter((s): s is SheetRef => !!s),
      approvedBy: r.approved_by, approvedAt: r.approved_at ? new Date(r.approved_at).toISOString() : null,
    };
  };
  const one = async (where: string, args: unknown[] = []) => load((await db.query(`SELECT * FROM ${C2W.bible} ${where} LIMIT 1`, args)).rows[0]);
  const calls = pgStore(db);
  return {
    latest: () => one("ORDER BY version DESC"),
    approved: () => one("WHERE approved_at IS NOT NULL ORDER BY version DESC"),
    get: (v) => one("WHERE version = $1", [v]),
    async list() {
      const r = await db.query(`SELECT * FROM ${C2W.bible} ORDER BY version DESC LIMIT 50`);
      return Promise.all(r.rows.map(async (x) => (await load(x))!));
    },
    async insert(bible) {
      // 버전 번호 경합은 unique(version) 이 막는다
      const r = await db.query(
        `INSERT INTO ${C2W.bible} (version, bible) SELECT coalesce(max(version), 0) + 1, $1 FROM ${C2W.bible} RETURNING *`,
        [JSON.stringify(bible)]
      );
      return (await load(r.rows[0]))!;
    },
    async setSheets(v, ids) {
      await db.query(`UPDATE ${C2W.bible} SET sheet_asset_ids = $2 WHERE version = $1 AND approved_at IS NULL`, [v, ids]);
    },
    async approve(v, actor) {
      const r = await db.query(`UPDATE ${C2W.bible} SET approved_by = $2, approved_at = now() WHERE version = $1 AND approved_at IS NULL`, [v, actor]);
      if (!r.rowCount) throw new Error(`바이블 v${v} 을 승인하지 못했습니다(없거나 이미 승인됨).`);
    },
    async findSheet(h) {
      const r = await db.query(`SELECT * FROM ${C2W.asset} WHERE panel_hash = $1 AND kind IN ('character_sheet','style_ref') ORDER BY id DESC LIMIT 1`, [h]);
      return r.rows[0] ? sheetOf(r.rows[0]) : null;
    },
    async saveSheet(s) {
      const r = await db.query(
        `INSERT INTO ${C2W.asset} (concept_id, script_id, kind, panel_id, storage_key, sha256, width, height, bytes, panel_hash, stale)
         VALUES (NULL, NULL, $1, $2, $3, $4, $5, $6, $7, $8, false) RETURNING *`,
        [s.kind, s.key, s.storageKey, s.sha256, s.width, s.height, s.bytes, s.sheetHash]
      );
      return sheetOf(r.rows[0]);
    },
    saveCall: (c) => calls.saveCall(c),
  };
}
