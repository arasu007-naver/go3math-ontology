import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import type pg from "pg";
import { pool } from "./l2oPool.ts";
import { invalidateKgCache } from "./kgCache.ts";
import { propagateProblemTransferToCache } from "./kgCacheWarm.ts";
import { syncProblemsFromLegacy, type ProblemSyncResult } from "./problemLegacySync.ts";
import { writeWorkLog, type WorkLogEntry } from "./workLog.ts";
import { listUnits as defaultListUnits } from "./l2oUnits.ts";
import { stripHtml } from "./legacyDb.ts";
import { getWritePool, shortAnswerForMaria, toMariaUtf8, type MariaDbWritePool } from "./legacyWriteDb.ts";
import { curriculumOfUnit, mariaChapterOf } from "./mariaUnitMapping.ts";
import { parseTransferUnitId } from "./problemUnitTransfer.ts";
import type { Unit } from "../l2o/units.ts";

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
  // createQuestionUnit 전용
  mariaPool?: MariaDbWritePool;
  pgPool?: Pick<pg.Pool, "connect" | "query">;
  listUnits?: () => Promise<Unit[]>;
  invalidate?: () => Promise<unknown>;
}

export interface QuestionUnitSource {
  problemId: number | null;
  legacyQuestionUnitId: number;
  rawStatement: string;
  rawNoteStatement: string;
  rawChoiceStatement: string;
  answer: string;
}

export type QuestionUnitTarget = { problemId: number } | { legacyQuestionUnitId: number };

export interface QuestionUnitSaveInput {
  problemId?: number;
  legacyQuestionUnitId?: number;
  conceptId?: number | null;
  rawStatement: string;
  rawNoteStatement: string;
  rawChoiceStatement: string;
  answer: string;
  actor: string;
}

export interface QuestionUnitSaveResponse {
  ok: true;
  problemId: number | null;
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

async function findKgProblemIds(db: Pick<pg.Pool, "query">, legacyId: number): Promise<number[]> {
  const res = await db.query<{ id: number | string }>(
    `SELECT id FROM kg.problems WHERE legacy_question_unit_id = $1 AND is_active = true ORDER BY id`,
    [legacyId]
  );
  return res.rows.map((r) => Number(r.id));
}

export async function getQuestionUnitForProblem(
  target: number | QuestionUnitTarget,
  deps: QuestionUnitEditDeps = {}
): Promise<QuestionUnitSource> {
  const db = deps.pg ?? pool;
  const maria = deps.maria ?? defaultMaria;
  const t: QuestionUnitTarget = typeof target === "number" ? { problemId: target } : target;
  let problemId: number | null;
  let legacyId: number;
  if ("legacyQuestionUnitId" in t) {
    legacyId = t.legacyQuestionUnitId;
    problemId = (await findKgProblemIds(db, legacyId))[0] ?? null;
  } else {
    problemId = t.problemId;
    legacyId = await findLegacyId(db, problemId);
  }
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
  const conceptId = input.conceptId ?? null;
  const isLegacy = input.legacyQuestionUnitId != null;
  let legacyId: number;
  let problemIds: number[];
  if (isLegacy) {
    legacyId = input.legacyQuestionUnitId as number;
    problemIds = await findKgProblemIds(db, legacyId);
  } else {
    problemIds = [input.problemId as number];
    legacyId = await findLegacyId(db, problemIds[0]);
  }
  const problemId = problemIds[0] ?? null;

  const upd = await maria(
    `UPDATE question_units SET raw_statement = ?, raw_note_statement = ?, raw_choice_statement = ?, answer = ?, answer_html = ?, updated_at = NOW() WHERE id = ?`,
    [input.rawStatement, input.rawNoteStatement, input.rawChoiceStatement, input.answer, input.answer, legacyId]
  );
  if (!upd.affectedRows) {
    throw new QuestionUnitEditError(`원본 문제(question_units #${legacyId})를 찾을 수 없습니다.`, 404);
  }

  let kgSync: { updated: boolean; error?: string } = { updated: false };
  let problem = { problemHtml: "", solutionHtml: "", answerHtml: "" };
  let cacheRefreshed = false;

  if (problemId != null) {
    try {
      const r = await sync(db as pg.Pool, problemIds);
      kgSync = r.error ? { updated: r.updatedIds.length > 0, error: r.error } : { updated: r.updatedIds.length > 0 };
    } catch (e) {
      kgSync = { updated: false, error: e instanceof Error ? e.message : String(e) };
    }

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

    cacheRefreshed = true;
    try {
      await refreshCache(conceptId);
    } catch (e) {
      console.error("[question-unit] 캐시 갱신 실패", e);
      cacheRefreshed = false;
    }
  }

  try {
    await log({
      category: "problem",
      action: "update",
      summary: isLegacy
        ? `문제 원본 편집: question_units #${legacyId}`
        : `문제 원본 편집: #${problemId} (question_units #${legacyId})`,
      detail: { problemId, problemIds, legacyQuestionUnitId: legacyId, conceptId },
      actor: input.actor,
    });
  } catch (e) {
    console.error("[question-unit] 작업 이력 기록 실패", e);
  }

  return { ok: true, problemId, legacyQuestionUnitId: legacyId, kgSync, cacheRefreshed, problem };
}

export interface QuestionUnitCreateInput {
  unitId: string;
  rawStatement: string;
  rawNoteStatement: string;
  rawChoiceStatement: string;
  answer: string;
  fromLegacyQuestionUnitId?: number | null;
  actor: string;
}

export interface QuestionUnitCreateResponse {
  ok: true;
  problemId: number;
  legacyQuestionUnitId: number;
  unitId: string;
  kgSync: { updated: boolean; error?: string };
  cacheRefreshed: boolean;
  problem: { problemHtml: string; solutionHtml: string; answerHtml: string };
}

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// 편집 중인 내용을 고른 단원의 새 문제로 등록한다. 원본 문제는 바꾸지 않는다.
export async function createQuestionUnit(
  input: QuestionUnitCreateInput,
  deps: QuestionUnitEditDeps = {}
): Promise<QuestionUnitCreateResponse> {
  const { unitId, actor } = input;
  const parsed = parseTransferUnitId(unitId);
  const units = await (deps.listUnits ?? defaultListUnits)();
  if (
    !parsed ||
    (parsed.kind !== "basic-chapter" && parsed.kind !== "high-chapter") ||
    !units.some((u) => u.unitId === unitId)
  ) {
    throw new QuestionUnitEditError(`문제를 등록할 수 없는 단원입니다: ${unitId}`, 400);
  }
  if (!input.rawStatement.trim()) throw new QuestionUnitEditError("문제 본문을 입력하세요.", 400);

  const { curriculumType, schoolType } = curriculumOfUnit(unitId);
  const chapterId = mariaChapterOf(unitId);
  const schoolLevel = schoolType === "MIDDLESCHOOL" ? "middle" : "high";
  const gradeNum = /(\d+)$/.exec(curriculumType)?.[1] ?? "1";
  const grade = `${schoolLevel === "middle" ? "중" : "고"}${gradeNum}`;
  const writtenBy = toMariaUtf8(`problem-form:${actor}`).slice(0, 255);
  const rawStatement = toMariaUtf8(input.rawStatement);
  const rawNote = toMariaUtf8(input.rawNoteStatement);
  const rawChoice = toMariaUtf8(input.rawChoiceStatement);
  const answer = toMariaUtf8(input.answer);
  const fromId = input.fromLegacyQuestionUnitId ?? null;

  const db = deps.pgPool ?? pool;
  const maria = await (deps.mariaPool ?? getWritePool()).getConnection();
  let problemId = 0;
  let legacyId = 0;
  let mariaCommitted = false;
  try {
    const client = await db.connect();
    try {
      await maria.query("BEGIN");
      await client.query("BEGIN");
      const [ins] = await maria.query(
        `INSERT INTO question_units (
           written_by, curriculum_type, subscriber, raw_statement, raw_choice_statement,
           raw_note_statement, subject_type, release_year, release_month,
           q_point, q_order, apply_type, answer, answer_html, is_on, updated_at, chapter_id
         ) VALUES (?, ?, 'problem-form', ?, ?, ?, 'MATH', 0, 1, 4, 0, 'COMMON', ?, ?, 1, NOW(), ?)`,
        [writtenBy, curriculumType, rawStatement, rawChoice, rawNote, shortAnswerForMaria(answer), answer, chapterId]
      );
      legacyId = Number((ins as { insertId?: number }).insertId);
      if (!(legacyId > 0)) throw new Error("question_units 에서 새 id 를 받지 못했습니다.");
      if (chapterId) {
        await maria.query(
          `INSERT INTO math_chapter_question_units (chapter_id, question_unit_id, written_by, is_on, updated_at)
           VALUES (?, ?, ?, 1, NOW())`,
          [chapterId, legacyId, writtenBy]
        );
      }

      const kg = await client.query(
        `INSERT INTO kg.problems (
           external_id, legacy_question_unit_id, school_level, grade, source_book, section_type, section_label,
           question_format, problem_num, problem_md, answer_md, solution_md, problem_html, solution_html,
           answer_html, meta, is_active, updated_at
         ) VALUES ($1, $2, $3, $4, 'problem-form', 'chapter_problem', '새로 등록', '서술형/단답형', 0,
           $5, $6, $7, $8, $9, $10, $11::jsonb, true, now()) RETURNING id`,
        [
          `PF-NEW-${legacyId}`,
          legacyId,
          schoolLevel,
          grade,
          stripHtml(rawStatement),
          stripHtml(answer) || "풀이 참조",
          stripHtml(rawNote),
          rawStatement,
          rawNote,
          answer || "<div>풀이 참조</div>",
          JSON.stringify({ createdBy: actor, unitId, fromLegacyQuestionUnitId: fromId }),
        ]
      );
      problemId = Number(kg.rows[0].id);
      const ord = await client.query(
        `SELECT COALESCE(MAX(display_order), 0)::int + 1 AS next_order
           FROM kg.problem_unit_edges WHERE unit_id = $1 AND is_active = true`,
        [unitId]
      );
      await client.query(
        `INSERT INTO kg.problem_unit_edges (problem_id, unit_id, relation_kind, display_order, judged_by, source)
         VALUES ($1, $2, 'chapter_problem', $3, $4, 'problem-form')`,
        [problemId, unitId, Number(ord.rows[0]?.next_order ?? 1), `human:${actor}`]
      );

      await maria.query("COMMIT");
      mariaCommitted = true;
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      if (mariaCommitted) {
        throw new Error(`원본(question_units #${legacyId})은 저장됐지만 KG 반영에 실패했습니다: ${errMsg(e)}`);
      }
      await maria.query("ROLLBACK").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  } finally {
    maria.release();
  }

  const sync = deps.sync ?? syncProblemsFromLegacy;
  let kgSync: { updated: boolean; error?: string } = { updated: false };
  try {
    const r = await sync(db as pg.Pool, [problemId]);
    kgSync = r.error ? { updated: r.updatedIds.length > 0, error: r.error } : { updated: r.updatedIds.length > 0 };
  } catch (e) {
    kgSync = { updated: false, error: errMsg(e) };
  }
  let problem = { problemHtml: "", solutionHtml: "", answerHtml: "" };
  try {
    const res = await db.query<{ problem_html: string | null; solution_html: string | null; answer_html: string | null }>(
      `SELECT problem_html, solution_html, answer_html FROM kg.problems WHERE id = $1`,
      [problemId]
    );
    const row = res.rows[0];
    if (row) problem = { problemHtml: str(row.problem_html), solutionHtml: str(row.solution_html), answerHtml: str(row.answer_html) };
  } catch (e) {
    if (!kgSync.error) kgSync = { ...kgSync, error: errMsg(e) };
  }

  let cacheRefreshed = true;
  try {
    await (deps.invalidate ?? invalidateKgCache)();
  } catch (e) {
    console.error("[question-unit] 캐시 무효화 실패", e);
    cacheRefreshed = false;
  }

  try {
    await (deps.writeLog ?? writeWorkLog)({
      category: "problem",
      action: "create",
      summary: `문제 새로 등록: #${problemId} (question_units #${legacyId}) → ${unitId}`,
      detail: { problemId, legacyQuestionUnitId: legacyId, unitId, fromLegacyQuestionUnitId: fromId },
      actor,
    });
  } catch (e) {
    console.error("[question-unit] 작업 이력 기록 실패", e);
  }

  return { ok: true, problemId, legacyQuestionUnitId: legacyId, unitId, kgSync, cacheRefreshed, problem };
}
