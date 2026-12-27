import mysql, { type RowDataPacket } from "mysql2/promise";
import type pg from "pg";
import { invalidateKgCache } from "./kgCache.ts";
import { withImageSrc } from "./legacyDb.ts";

// MariaDB question_units 원본 수정(https://coo.qoolla.com office-manager)을
// PostgreSQL kg.problems 사본으로 전파·동기화한다. (MariaDB 는 READ ONLY 조회만)

let mariaPool: mysql.Pool | null = null;
function legacyDb(): mysql.Pool {
  if (mariaPool) return mariaPool;
  const uri = process.env.MARIADB_DSN;
  if (!uri) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");
  mariaPool = mysql.createPool({
    uri,
    connectionLimit: 4,
    dateStrings: true,
    maxIdle: 0,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 10_000,
  });
  mariaPool.pool.on("connection", (conn) => conn.query("SET SESSION TRANSACTION READ ONLY"));
  return mariaPool;
}

export type LegacyQuestionUnitRow = {
  id: number;
  rawStatement: string;
  rawNoteStatement: string;
  answer: string;
  answerHtml: string | null;
  imgPath: string | null;
  updatedAt: string | null;
};

export type LegacyUnitReader = (ids: number[]) => Promise<LegacyQuestionUnitRow[]>;

const defaultUnitReader: LegacyUnitReader = async (ids) => {
  if (!ids.length) return [];
  const [rows] = await legacyDb().query<RowDataPacket[]>(
    `SELECT id, raw_statement, raw_note_statement, answer, answer_html, img_path, updated_at
       FROM question_units
      WHERE id IN (?)`,
    [ids]
  );
  return rows.map((r) => ({
    id: Number(r.id),
    rawStatement: r.raw_statement == null ? "" : String(r.raw_statement),
    rawNoteStatement: r.raw_note_statement == null ? "" : String(r.raw_note_statement),
    answer: r.answer == null ? "" : String(r.answer),
    answerHtml: r.answer_html == null ? null : String(r.answer_html),
    imgPath: r.img_path == null ? null : String(r.img_path),
    updatedAt: r.updated_at == null ? null : String(r.updated_at),
  }));
};

const norm = (s: string | null | undefined) => (s ?? "").trim();

export type ProblemSyncResult = {
  updatedIds: number[];
  checkedCount: number;
  error?: string;
};

/**
 * 지정한 kg.problems.id 목록에 대해 MariaDB question_units 원본 변경 사항을 확인하고,
 * 수정된 문항의 problem_html / solution_html / answer_html 을 kg.problems 에 전파한다.
 */
export async function syncProblemsFromLegacy(
  db: pg.Pool,
  problemIds: number[],
  read: LegacyUnitReader = defaultUnitReader
): Promise<ProblemSyncResult> {
  if (!problemIds.length) return { updatedIds: [], checkedCount: 0 };
  const updatedIds: number[] = [];
  try {
    const kgRes = await db.query<{
      id: number;
      legacy_question_unit_id: string | null;
      problem_html: string;
      solution_html: string;
      answer_html: string;
    }>(
      `SELECT id::int AS id,
              legacy_question_unit_id::text,
              COALESCE(problem_html, '') AS problem_html,
              COALESCE(solution_html, '') AS solution_html,
              COALESCE(answer_html, '') AS answer_html
         FROM kg.problems
        WHERE id = ANY($1::bigint[])
          AND is_active = true
          AND legacy_question_unit_id IS NOT NULL
          AND legacy_question_unit_id > 0`,
      [problemIds]
    );
    if (!kgRes.rows.length) return { updatedIds: [], checkedCount: 0 };

    const legacyIds = kgRes.rows.map((r) => Number(r.legacy_question_unit_id));
    const rawList = await read(legacyIds);
    const byLegacyId = new Map(rawList.map((r) => [r.id, r]));

    for (const row of kgRes.rows) {
      const legacyId = Number(row.legacy_question_unit_id);
      const raw = byLegacyId.get(legacyId);
      if (!raw) continue;

      const nextProblemHtml = withImageSrc(raw.rawStatement, raw.imgPath);
      const nextSolutionHtml = withImageSrc(raw.rawNoteStatement, raw.imgPath);
      const nextAnswerHtml = withImageSrc(
        raw.answerHtml && raw.answerHtml.trim() ? raw.answerHtml : raw.answer,
        raw.imgPath
      );

      if (
        norm(nextProblemHtml) === norm(row.problem_html) &&
        norm(nextSolutionHtml) === norm(row.solution_html) &&
        norm(nextAnswerHtml) === norm(row.answer_html)
      ) {
        continue;
      }

      await db.query(
        `UPDATE kg.problems
            SET problem_html = $2,
                solution_html = $3,
                answer_html = $4,
                updated_at = now()
          WHERE id = $1`,
        [row.id, nextProblemHtml, nextSolutionHtml, nextAnswerHtml]
      );
      updatedIds.push(row.id);
    }

    return { updatedIds, checkedCount: kgRes.rows.length };
  } catch (e) {
    return {
      updatedIds: [],
      checkedCount: 0,
      error: e instanceof Error ? e.message : String(e),
    };
  } finally {
    // 문항마다 따로 커밋되므로 중간에 실패해도 이미 반영된 문항이 있으면 캐시를 비운다
    if (updatedIds.length) await invalidateKgCache();
  }
}

/**
 * 특정 개념(conceptId)에 연결된 모든 kg.problems 를 MariaDB 원본과 동기화한다.
 */
export async function syncConceptProblemsFromLegacy(
  db: pg.Pool,
  conceptId: number,
  read: LegacyUnitReader = defaultUnitReader
): Promise<ProblemSyncResult> {
  try {
    const idsRes = await db.query<{ id: number }>(
      `SELECT p.id::int AS id
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.concept_id = $1 AND pce.is_active = true AND p.legacy_question_unit_id > 0`,
      [conceptId]
    );
    return syncProblemsFromLegacy(
      db,
      idsRes.rows.map((r) => r.id),
      read
    );
  } catch (e) {
    return {
      updatedIds: [],
      checkedCount: 0,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/**
 * MariaDB question_units.id 기준 단건 전파 (coo.qoolla.com 수정 후 직접 동기화 호출용)
 */
export async function syncProblemByLegacyUnitId(
  db: pg.Pool,
  legacyQuestionUnitId: number,
  read: LegacyUnitReader = defaultUnitReader
): Promise<{ updated: boolean; problemId: number | null; error?: string }> {
  try {
    const r = await db.query<{ id: number }>(
      `SELECT id::int AS id FROM kg.problems WHERE legacy_question_unit_id = $1 AND is_active = true`,
      [legacyQuestionUnitId]
    );
    const problemId = r.rows[0]?.id ?? null;
    if (problemId == null) return { updated: false, problemId: null };
    const res = await syncProblemsFromLegacy(db, [problemId], read);
    return { updated: res.updatedIds.includes(problemId), problemId, error: res.error };
  } catch (e) {
    return { updated: false, problemId: null, error: e instanceof Error ? e.message : String(e) };
  }
}
