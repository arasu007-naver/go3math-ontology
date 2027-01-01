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
  conceptId: number | null;
  sourceId: number;
  rawTitle: string;
  rawStatement: string;
  htmlStatement: string;
}

export type ConceptSourceTarget = { conceptId: number } | { legacyId: number };

export interface ConceptSourceSaveInput {
  conceptId?: number;
  legacyId?: number;
  rawTitle: string;
  rawStatement: string;
  htmlStatement: string;
  actor: string;
}

export interface ConceptSourceSaveResponse {
  ok: true;
  conceptId: number | null;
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

async function findKgConceptIds(db: Pick<pg.Pool, "query">, legacyId: number): Promise<number[]> {
  const res = await db.query<{ id: number | string }>(
    `SELECT id FROM kg.math_concepts WHERE source_id = $1 ORDER BY id`,
    [legacyId]
  );
  return res.rows.map((r) => Number(r.id));
}

export async function getConceptSource(
  target: number | ConceptSourceTarget,
  deps: ConceptSourceEditDeps = {}
): Promise<ConceptSource> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const t: ConceptSourceTarget = typeof target === "number" ? { conceptId: target } : target;
  let conceptId: number | null;
  let sourceId: number;
  if ("legacyId" in t) {
    sourceId = t.legacyId;
    conceptId = (await findKgConceptIds(db, sourceId))[0] ?? null;
  } else {
    conceptId = t.conceptId;
    sourceId = await findSourceId(db, conceptId);
  }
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
  const isLegacy = input.legacyId != null;
  let sourceId: number;
  let conceptIds: number[];
  if (isLegacy) {
    sourceId = input.legacyId as number;
    conceptIds = await findKgConceptIds(db, sourceId);
  } else {
    conceptIds = [input.conceptId as number];
    sourceId = await findSourceId(db, conceptIds[0]);
  }

  const upd = await maria(
    `UPDATE math_concepts SET raw_title = ?, raw_statement = ?, html_statement = ?, updated_at = NOW() WHERE id = ?`,
    [input.rawTitle, input.rawStatement, input.htmlStatement === "" ? null : input.htmlStatement, sourceId]
  );
  if (!upd.affectedRows) {
    throw new ConceptSourceEditError(`원본 개념(math_concepts #${sourceId})을 찾을 수 없습니다.`, 404);
  }

  let kgSync: { updated: boolean; error?: string } = { updated: false };
  let cacheRefreshed = false;
  let cache: ConceptSourceSaveResponse["cache"] = null;
  let concept: OntologyConceptDTO | null = null;

  for (let i = 0; i < conceptIds.length; i++) {
    const id = conceptIds[i];
    let one: { updated: boolean; error?: string };
    try {
      const r = await sync(db as pg.Pool, id, undefined, { skipCacheInvalidate: true, allowTextbookOverwrite: true });
      one = r.error ? { updated: !!r.updated, error: r.error } : { updated: !!r.updated };
    } catch (e) {
      one = { updated: false, error: e instanceof Error ? e.message : String(e) };
    }
    let oneRefreshed = false;
    let oneCache: ConceptSourceSaveResponse["cache"] = null;
    let oneConcept: OntologyConceptDTO | null = null;
    if (!one.error) {
      try {
        const r = await propagate({ conceptId: id, includeProblems: false });
        oneConcept = r.concept ?? null;
        oneCache = { backend: r.backend, mode: r.mode, updatedKeys: r.updatedKeys };
        oneRefreshed = true;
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
    if (i === 0) {
      kgSync = one;
      cacheRefreshed = oneRefreshed;
      cache = oneCache;
      concept = oneConcept;
    } else {
      if (one.error && !kgSync.error) kgSync = { ...kgSync, error: one.error };
      if (!oneRefreshed) cacheRefreshed = false;
    }
  }
  const conceptId = conceptIds[0] ?? null;

  try {
    await log({
      category: "concept",
      action: "update",
      summary: isLegacy
        ? `개념 원본 편집: math_concepts #${sourceId}`
        : `개념 원본 편집: #${conceptId} (math_concepts #${sourceId})`,
      detail: isLegacy ? { legacyId: sourceId, conceptIds } : { conceptId, sourceId },
      actor: input.actor,
    });
  } catch (e) {
    console.error("[concept-source] 작업 이력 기록 실패", e);
  }

  return { ok: true, conceptId, sourceId, kgSync, cacheRefreshed, cache, concept };
}
