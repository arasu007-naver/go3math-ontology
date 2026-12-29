import { createHash } from "node:crypto";
import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { stripHtml } from "./legacyDb.ts";

// MariaDB mathdb 쓰기 전용 풀 (legacyDb.ts 의 READ ONLY 풀과 엄격히 분리).
// /concept-examples 에서 가져온 JSON 예제를 question_units 및 연결 테이블에 선반영할 때만 사용한다.
let writePool: mysql.Pool | null = null;

function getWritePool(): MariaDbWritePool {
  if (writePool) return writePool as unknown as MariaDbWritePool;
  const uri = process.env.MARIADB_DSN;
  if (!uri) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");
  writePool = mysql.createPool({
    uri,
    connectionLimit: 4,
    dateStrings: true,
    maxIdle: 0,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 10_000,
  });
  return writePool as unknown as MariaDbWritePool;
}

export interface MariaDbConnection {
  query: (sql: string, params?: unknown[]) => Promise<[unknown, unknown?]>;
  release: () => void;
}

export interface MariaDbWritePool {
  getConnection: () => Promise<MariaDbConnection>;
}

export interface MariaDbWriteDeps {
  pool?: MariaDbWritePool;
}

export interface MariaDbImportConceptMeta {
  conceptId: number;
  mariaConceptId: number | null;
  fallbackCurriculumType: string;
}

export interface MariaDbImportedExampleInput {
  clientId: number | null;
  sourceBook: string;
  problemHtml: string;
  solutionHtml: string;
  answerHtml: string;
  hintHtml: string | null;
  problemNum: number;
}

export interface MariaDbImportedExampleOutput {
  clientId: number | null;
  legacyQuestionUnitId: number;
  sourceKey: string;
  problemHtml: string;
  solutionHtml: string;
  answerHtml: string;
  hintHtml: string | null;
}

export interface InsertImportedConceptExamplesInput {
  concept: MariaDbImportConceptMeta;
  actor: string;
  items: MariaDbImportedExampleInput[];
}

// MariaDB utf8(3-byte BMP / utf8mb3) 안전 처리: 4바이트 보충문자(> U+FFFF) 제거
export function toMariaUtf8(s: string): string {
  let out = "";
  for (const ch of s) {
    if ((ch.codePointAt(0) ?? 0) <= 0xffff) out += ch;
  }
  return out;
}

// question_units.answer(varchar(127)) 안전 축약
export function shortAnswerForMaria(answerHtml: string): string {
  const plain = toMariaUtf8(stripHtml(answerHtml)).replace(/\s+/g, " ").trim();
  if (!plain) return "풀이 참조";
  if (plain.length <= 127) return plain;
  return `${plain.slice(0, 124)}...`;
}

export function buildImportedSourceKey(
  conceptId: number,
  problemHtml: string,
  solutionHtml: string,
  answerHtml: string
): string {
  const digest = createHash("sha256")
    .update(`${problemHtml}\0${solutionHtml}\0${answerHtml}`)
    .digest("hex")
    .slice(0, 24);
  return `ce-imp:c${conceptId}:${digest}`;
}

/**
 * 가져온 JSON 예제를 MariaDB `question_units` 및 연결 테이블
 * (`math_concept_question_units`, `question_concept_pair`, `math_chapter_question_units`)에
 * 단일 트랜잭션으로 멱등 업서트하고 실제 `question_units.id` 목록을 반환한다.
 */
export async function insertImportedConceptExamplesToMariaDb(
  input: InsertImportedConceptExamplesInput,
  deps?: MariaDbWriteDeps
): Promise<MariaDbImportedExampleOutput[]> {
  if (input.items.length === 0) return [];

  const dbPool = deps?.pool ?? getWritePool();
  const conn = await dbPool.getConnection();

  try {
    await conn.query("BEGIN");

    let curriculumType = input.concept.fallbackCurriculumType || "MIDDLESCHOOL_3";
    let mariaConceptId: number | null =
      input.concept.mariaConceptId != null && input.concept.mariaConceptId > 0
        ? input.concept.mariaConceptId
        : null;
    let mariaChapterId: number | null = null;
    let mariaSubjectId: number | null = null;

    if (mariaConceptId != null) {
      const [mcRowsRaw] = await conn.query(
        `SELECT mc.id, mc.curriculum_type, mc.chapter_id, ch.subject_id
           FROM math_concepts mc
           LEFT JOIN math_chapters ch ON ch.id = mc.chapter_id
          WHERE mc.id = ?
          LIMIT 1`,
        [mariaConceptId]
      );
      const mcRows = Array.isArray(mcRowsRaw) ? (mcRowsRaw as RowDataPacket[]) : [];
      if (mcRows.length > 0) {
        const row = mcRows[0];
        mariaConceptId = Number(row.id);
        if (typeof row.curriculum_type === "string" && row.curriculum_type.trim()) {
          curriculumType = row.curriculum_type.trim();
        }
        if (row.chapter_id != null && Number(row.chapter_id) > 0) {
          mariaChapterId = Number(row.chapter_id);
        }
        if (row.subject_id != null && Number(row.subject_id) > 0) {
          mariaSubjectId = Number(row.subject_id);
        }
      } else {
        mariaConceptId = null;
      }
    }

    const writtenBy = toMariaUtf8(`concept-examples:${input.actor}`).slice(0, 255);
    const outputs: MariaDbImportedExampleOutput[] = [];

    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      const normProblemHtml = toMariaUtf8(item.problemHtml.trim());
      const normSolutionHtml = toMariaUtf8(item.solutionHtml.trim());
      const normAnswerHtml = toMariaUtf8(item.answerHtml.trim());
      const normHintHtml =
        item.hintHtml && item.hintHtml.trim() ? toMariaUtf8(item.hintHtml.trim()) : null;

      const sourceKey = buildImportedSourceKey(
        input.concept.conceptId,
        normProblemHtml,
        normSolutionHtml,
        normAnswerHtml
      );

      const rawNoteStatement = normHintHtml
        ? `<div><strong>[힌트]</strong></div>\n${normHintHtml}\n${normSolutionHtml}`
        : normSolutionHtml;
      const shortAnswer = shortAnswerForMaria(normAnswerHtml);
      const effectiveAnswerHtml = normAnswerHtml || "<div>풀이 참조</div>";
      const subscriber =
        toMariaUtf8((item.sourceBook || "").trim()).slice(0, 255) || "concept-examples-import";
      const qOrder =
        Number.isFinite(item.problemNum) && item.problemNum >= 0
          ? Math.trunc(item.problemNum)
          : i + 1;

      const [existingRaw] = await conn.query(
        `SELECT id FROM question_units WHERE source_key = ? LIMIT 1`,
        [sourceKey]
      );
      const existingRows = Array.isArray(existingRaw) ? (existingRaw as RowDataPacket[]) : [];

      let legacyQuestionUnitId: number;
      if (existingRows.length > 0) {
        legacyQuestionUnitId = Number(existingRows[0].id);
        await conn.query(
          `UPDATE question_units
              SET raw_statement = ?,
                  raw_note_statement = ?,
                  answer = ?,
                  answer_html = ?,
                  subscriber = ?,
                  is_on = 1,
                  updated_at = NOW(),
                  concept_id = COALESCE(concept_id, ?),
                  chapter_id = COALESCE(chapter_id, ?),
                  subject_id = COALESCE(subject_id, ?),
                  unit_role = 'concept_example'
            WHERE id = ?`,
          [
            normProblemHtml,
            rawNoteStatement,
            shortAnswer,
            effectiveAnswerHtml,
            subscriber,
            mariaConceptId,
            mariaChapterId,
            mariaSubjectId,
            legacyQuestionUnitId,
          ]
        );
      } else {
        const [insRaw] = await conn.query(
          `INSERT INTO question_units (
             written_by, curriculum_type, subscriber, raw_statement, raw_choice_statement,
             raw_note_statement, subject_type, release_year, release_month,
             q_point, q_order, apply_type, answer, answer_html, is_on, updated_at,
             concept_id, chapter_id, subject_id, unit_role, source_key
           ) VALUES (
             ?, ?, ?, ?, '<div style=""></div>',
             ?, 'MATH', 0, 1,
             4, ?, 'COMMON', ?, ?, 1, NOW(),
             ?, ?, ?, 'concept_example', ?
           )`,
          [
            writtenBy,
            curriculumType,
            subscriber,
            normProblemHtml,
            rawNoteStatement,
            qOrder,
            shortAnswer,
            effectiveAnswerHtml,
            mariaConceptId,
            mariaChapterId,
            mariaSubjectId,
            sourceKey,
          ]
        );
        const insertId = Number((insRaw as ResultSetHeader | undefined)?.insertId);
        if (!Number.isInteger(insertId) || insertId <= 0) {
          throw new Error("MariaDB question_units INSERT에서 유효한 insertId를 받지 못했습니다.");
        }
        legacyQuestionUnitId = insertId;
      }

      if (mariaConceptId != null && mariaConceptId > 0) {
        const [mcquRaw] = await conn.query(
          `SELECT id
             FROM math_concept_question_units
            WHERE concept_id = ? AND question_unit_id = ?
            LIMIT 1`,
          [mariaConceptId, legacyQuestionUnitId]
        );
        const mcquRows = Array.isArray(mcquRaw) ? (mcquRaw as RowDataPacket[]) : [];
        if (mcquRows.length > 0) {
          await conn.query(
            `UPDATE math_concept_question_units
                SET is_on = 1, updated_at = NOW()
              WHERE id = ?`,
            [Number(mcquRows[0].id)]
          );
        } else {
          await conn.query(
            `INSERT INTO math_concept_question_units (
               concept_id, question_unit_id, written_by, is_on, updated_at
             ) VALUES (?, ?, ?, 1, NOW())`,
            [mariaConceptId, legacyQuestionUnitId, writtenBy]
          );
        }

        await conn.query(
          `INSERT INTO question_concept_pair (question_unit_id, concept_id, is_on)
           VALUES (?, ?, 1)
           ON DUPLICATE KEY UPDATE concept_id = VALUES(concept_id), is_on = 1`,
          [legacyQuestionUnitId, mariaConceptId]
        );
      }

      if (mariaChapterId != null && mariaChapterId > 0) {
        const [mchquRaw] = await conn.query(
          `SELECT id
             FROM math_chapter_question_units
            WHERE chapter_id = ? AND question_unit_id = ?
            LIMIT 1`,
          [mariaChapterId, legacyQuestionUnitId]
        );
        const mchquRows = Array.isArray(mchquRaw) ? (mchquRaw as RowDataPacket[]) : [];
        if (mchquRows.length > 0) {
          await conn.query(
            `UPDATE math_chapter_question_units
                SET is_on = 1, updated_at = NOW()
              WHERE id = ?`,
            [Number(mchquRows[0].id)]
          );
        } else {
          await conn.query(
            `INSERT INTO math_chapter_question_units (
               chapter_id, question_unit_id, written_by, is_on, updated_at
             ) VALUES (?, ?, ?, 1, NOW())`,
            [mariaChapterId, legacyQuestionUnitId, writtenBy]
          );
        }
      }

      outputs.push({
        clientId: item.clientId,
        legacyQuestionUnitId,
        sourceKey,
        problemHtml: normProblemHtml,
        solutionHtml: normSolutionHtml,
        answerHtml: normAnswerHtml,
        hintHtml: normHintHtml,
      });
    }

    await conn.query("COMMIT");
    return outputs;
  } catch (e) {
    await conn.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    conn.release();
  }
}
