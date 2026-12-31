import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type pg from "pg";
import { pool } from "./l2oPool.ts";
import { invalidateKgCache } from "./kgCache.ts";
import { propagateConceptSyncToCache, type ConceptSyncCacheResult } from "./kgCacheWarm.ts";
import { mariaWritePool, type MariaQuery } from "./questionUnitEdit.ts";
import { writeWorkLog, type WorkLogEntry } from "./workLog.ts";
import { syncConceptFromLegacy, type SyncConceptOptions, type SyncResult } from "../c2w/server/legacySync.ts";
import type { OntologyConceptDTO } from "../mathOntology.ts";

// 개념 원본(MariaDB math_concepts) 편집 → kg.math_concepts 동기화 → KG 캐시 전파.

export class ConceptSourceEditError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ConceptSourceEditError";
    this.status = status;
  }
}

const defaultMaria: MariaQuery = async (sql, params) => {
  const [res] = await mariaWritePool().query<RowDataPacket[] & ResultSetHeader>(sql, params);
  if (Array.isArray(res)) return { rows: res, affectedRows: 0 };
  return { rows: [], affectedRows: (res as ResultSetHeader).affectedRows ?? 0 };
};

export interface ConceptSourceEditDeps {
  maria?: MariaQuery;
  pg?: Pick<pg.Pool, "query">;
  sync?: (db: pg.Pool, conceptId: number, read: undefined, opts: SyncConceptOptions) => Promise<SyncResult>;
  propagate?: (input: { conceptId: number; includeProblems?: boolean }) => Promise<ConceptSyncCacheResult>;
  invalidate?: () => Promise<unknown>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

export interface ConceptSource {
  conceptId: number;
  sourceId: number;
  rawTitle: string;
  rawStatement: string;
  htmlStatement: string;
}

export interface ConceptSourceSaveInput {
  conceptId: number;
  rawTitle: string;
  rawStatement: string;
  htmlStatement: string;
  actor: string;
}

export interface ConceptSourceSaveResponse {
  ok: true;
  conceptId: number;
  sourceId: number;
  kgSync: { updated: boolean; error?: string };
  cacheRefreshed: boolean;
  cache: { backend: string; mode: string; updatedKeys: number } | null;
  concept: OntologyConceptDTO | null;
}

const str = (v: unknown) => (v == null ? "" : String(v));

export async function findSourceId(db: Pick<pg.Pool, "query">, conceptId: number): Promise<number> {
  const res = await db.query<{ source_id: number | string | null }>(
    `SELECT source_id FROM kg.math_concepts WHERE id = $1`,
    [conceptId]
  );
  const row = res.rows[0];
  if (!row) throw new ConceptSourceEditError("개념을 찾을 수 없습니다.", 404);
  const sourceId = row.source_id == null ? 0 : Number(row.source_id);
  if (!Number.isInteger(sourceId) || sourceId <= 0) {
    throw new ConceptSourceEditError("원본 개념(math_concepts) ID가 없어 편집할 수 없습니다.", 409);
  }
  return sourceId;
}

export async function getConceptSource(conceptId: number, deps: ConceptSourceEditDeps = {}): Promise<ConceptSource> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const sourceId = await findSourceId(db, conceptId);
  const { rows } = await maria(
    `SELECT id, raw_title, raw_statement, html_statement FROM math_concepts WHERE id = ?`,
    [sourceId]
  );
  const r = rows[0] as Record<string, unknown> | undefined;
  if (!r) throw new ConceptSourceEditError(`원본 개념(math_concepts #${sourceId})을 찾을 수 없습니다.`, 404);
  return {
    conceptId,
    sourceId,
    rawTitle: str(r.raw_title),
    rawStatement: str(r.raw_statement),
    htmlStatement: str(r.html_statement),
  };
}

export async function saveConceptSource(
  input: ConceptSourceSaveInput,
  deps: ConceptSourceEditDeps = {}
): Promise<ConceptSourceSaveResponse> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const sync = deps.sync ?? ((d, id, read, opts) => syncConceptFromLegacy(d, id, read, opts));
  const propagate = deps.propagate ?? propagateConceptSyncToCache;
  const invalidate = deps.invalidate ?? invalidateKgCache;
  const log = deps.writeLog ?? writeWorkLog;
  const { conceptId } = input;

  const sourceId = await findSourceId(db, conceptId);

  const upd = await maria(
    `UPDATE math_concepts SET raw_title = ?, raw_statement = ?, html_statement = ?, updated_at = NOW() WHERE id = ?`,
    [input.rawTitle, input.rawStatement, input.htmlStatement === "" ? null : input.htmlStatement, sourceId]
  );
  if (!upd.affectedRows) {
    throw new ConceptSourceEditError(`원본 개념(math_concepts #${sourceId})을 찾을 수 없습니다.`, 404);
  }

  let kgSync: { updated: boolean; error?: string };
  try {
    const r = await sync(db as pg.Pool, conceptId, undefined, { skipCacheInvalidate: true, allowTextbookOverwrite: true });
    kgSync = r.error ? { updated: !!r.updated, error: r.error } : { updated: !!r.updated };
  } catch (e) {
    kgSync = { updated: false, error: e instanceof Error ? e.message : String(e) };
  }

  let cacheRefreshed = false;
  let cache: ConceptSourceSaveResponse["cache"] = null;
  let concept: OntologyConceptDTO | null = null;
  if (!kgSync.error) {
    try {
      const r = await propagate({ conceptId, includeProblems: false });
      concept = r.concept ?? null;
      cache = { backend: r.backend, mode: r.mode, updatedKeys: r.updatedKeys };
      cacheRefreshed = true;
    } catch (e) {
      console.error("[concept-source] 캐시 전파 실패", e);
      try {
        await invalidate();
      } catch (e2) {
        console.error("[concept-source] 캐시 무효화 실패", e2);
      }
    }
  } else {
    try {
      await invalidate();
    } catch (e) {
      console.error("[concept-source] 캐시 무효화 실패", e);
    }
  }

  try {
    await log({
      category: "concept",
      action: "update",
      summary: `개념 원본 편집: #${conceptId} (math_concepts #${sourceId})`,
      detail: { conceptId, sourceId },
      actor: input.actor,
    });
  } catch (e) {
    console.error("[concept-source] 작업 이력 기록 실패", e);
  }

  return { ok: true, conceptId, sourceId, kgSync, cacheRefreshed, cache, concept };
}
