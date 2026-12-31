import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import type pg from "pg";
import { pool } from "./l2oPool.ts";
import { invalidateKgCache } from "./kgCache.ts";
import { propagateProblemTransferToCache } from "./kgCacheWarm.ts";
import { syncProblemsFromLegacy, type ProblemSyncResult } from "./problemLegacySync.ts";
import { writeWorkLog, type WorkLogEntry } from "./workLog.ts";

// 골라낸 문제의 원본(MariaDB question_units) 편집 → kg.problems 전파 → KG 캐시 갱신.
// 이 모듈만 쓰기 가능한 MariaDB 풀을 쓴다. (다른 풀은 READ ONLY)

export class QuestionUnitEditError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "QuestionUnitEditError";
    this.status = status;
  }
}

let writePool: mysql.Pool | null = null;
export function mariaWritePool(): mysql.Pool {
  if (writePool) return writePool;
  const uri = process.env.MARIADB_DSN;
  if (!uri) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");
  writePool = mysql.createPool({
    uri,
    connectionLimit: 2,
    dateStrings: true,
    maxIdle: 0,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 10_000,
  });
  return writePool;
}

export type MariaQuery = (sql: string, params: unknown[]) => Promise<{ rows: unknown[]; affectedRows: number }>;

const defaultMaria: MariaQuery = async (sql, params) => {
  const [res] = await mariaWritePool().query<RowDataPacket[] & ResultSetHeader>(sql, params);
  if (Array.isArray(res)) return { rows: res, affectedRows: 0 };
  return { rows: [], affectedRows: (res as ResultSetHeader).affectedRows ?? 0 };
};

async function defaultRefreshCache(conceptId: number | null): Promise<void> {
  if (conceptId != null) {
    await propagateProblemTransferToCache({ fromConceptId: conceptId, toConceptId: conceptId });
  } else {
    await invalidateKgCache();
  }
}

export interface QuestionUnitEditDeps {
  maria?: MariaQuery;
  pg?: Pick<pg.Pool, "query">;
  sync?: (db: pg.Pool, ids: number[]) => Promise<ProblemSyncResult>;
  refreshCache?: (conceptId: number | null) => Promise<void>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

export interface QuestionUnitSource {
  problemId: number;
  legacyQuestionUnitId: number;
  rawStatement: string;
  rawNoteStatement: string;
  rawChoiceStatement: string;
  answer: string;
}

export interface QuestionUnitSaveInput {
  problemId: number;
  conceptId?: number | null;
  rawStatement: string;
  rawNoteStatement: string;
  rawChoiceStatement: string;
  answer: string;
  actor: string;
}

export interface QuestionUnitSaveResponse {
  ok: true;
  problemId: number;
  legacyQuestionUnitId: number;
  kgSync: { updated: boolean; error?: string };
  cacheRefreshed: boolean;
  problem: { problemHtml: string; solutionHtml: string; answerHtml: string };
}

async function findLegacyId(db: Pick<pg.Pool, "query">, problemId: number): Promise<number> {
  const res = await db.query<{ legacy_question_unit_id: number | string | null }>(
    `SELECT legacy_question_unit_id FROM kg.problems WHERE id = $1 AND is_active = true`,
    [problemId]
  );
  const row = res.rows[0];
  if (!row) throw new QuestionUnitEditError("문제를 찾을 수 없습니다.", 404);
  const legacyId = row.legacy_question_unit_id == null ? 0 : Number(row.legacy_question_unit_id);
  if (!Number.isFinite(legacyId) || legacyId <= 0) {
    throw new QuestionUnitEditError("원본 문제(question_units) ID가 없어 편집할 수 없습니다.", 409);
  }
  return legacyId;
}

const str = (v: unknown) => (v == null ? "" : String(v));

export async function getQuestionUnitForProblem(
  problemId: number,
  deps: QuestionUnitEditDeps = {}
): Promise<QuestionUnitSource> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const legacyId = await findLegacyId(db, problemId);
  const { rows } = await maria(
    `SELECT id, raw_statement, raw_note_statement, raw_choice_statement, answer FROM question_units WHERE id = ?`,
    [legacyId]
  );
  const r = rows[0] as Record<string, unknown> | undefined;
  if (!r) throw new QuestionUnitEditError(`원본 문제(question_units #${legacyId})를 찾을 수 없습니다.`, 404);
  return {
    problemId,
    legacyQuestionUnitId: legacyId,
    rawStatement: str(r.raw_statement),
    rawNoteStatement: str(r.raw_note_statement),
    rawChoiceStatement: str(r.raw_choice_statement),
    answer: str(r.answer),
  };
}

export async function saveQuestionUnit(
  input: QuestionUnitSaveInput,
  deps: QuestionUnitEditDeps = {}
): Promise<QuestionUnitSaveResponse> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const sync = deps.sync ?? syncProblemsFromLegacy;
  const refreshCache = deps.refreshCache ?? defaultRefreshCache;
  const log = deps.writeLog ?? writeWorkLog;
  const { problemId } = input;
  const conceptId = input.conceptId ?? null;

  const legacyId = await findLegacyId(db, problemId);

  const upd = await maria(
    `UPDATE question_units SET raw_statement = ?, raw_note_statement = ?, raw_choice_statement = ?, answer = ?, answer_html = ?, updated_at = NOW() WHERE id = ?`,
    [input.rawStatement, input.rawNoteStatement, input.rawChoiceStatement, input.answer, input.answer, legacyId]
  );
  if (!upd.affectedRows) {
    throw new QuestionUnitEditError(`원본 문제(question_units #${legacyId})를 찾을 수 없습니다.`, 404);
  }

  let kgSync: { updated: boolean; error?: string };
  try {
    const r = await sync(db as pg.Pool, [problemId]);
    kgSync = r.error ? { updated: r.updatedIds.length > 0, error: r.error } : { updated: r.updatedIds.length > 0 };
  } catch (e) {
    kgSync = { updated: false, error: e instanceof Error ? e.message : String(e) };
  }

  let problem = { problemHtml: "", solutionHtml: "", answerHtml: "" };
  try {
    const res = await db.query<{ problem_html: string | null; solution_html: string | null; answer_html: string | null }>(
      `SELECT problem_html, solution_html, answer_html FROM kg.problems WHERE id = $1`,
      [problemId]
    );
    const row = res.rows[0];
    if (row) {
      problem = { problemHtml: str(row.problem_html), solutionHtml: str(row.solution_html), answerHtml: str(row.answer_html) };
    }
  } catch (e) {
    if (!kgSync.error) kgSync = { ...kgSync, error: e instanceof Error ? e.message : String(e) };
  }

  let cacheRefreshed = true;
  try {
    await refreshCache(conceptId);
  } catch (e) {
    console.error("[question-unit] 캐시 갱신 실패", e);
    cacheRefreshed = false;
  }

  try {
    await log({
      category: "problem",
      action: "update",
      summary: `문제 원본 편집: #${problemId} (question_units #${legacyId})`,
      detail: { problemId, legacyQuestionUnitId: legacyId, conceptId },
      actor: input.actor,
    });
  } catch (e) {
    console.error("[question-unit] 작업 이력 기록 실패", e);
  }

  return { ok: true, problemId, legacyQuestionUnitId: legacyId, kgSync, cacheRefreshed, problem };
}
