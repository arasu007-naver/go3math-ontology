// PG kg.problems 에 적재된 고등 교재(기본: 특작_수학_10가나) 문항을 MariaDB question_units 에 멱등 업서트하고
// kg.problems.legacy_question_unit_id 를 역갱신한다.
//
// 기본은 DRY RUN (MariaDB·PG 모두 트랜잭션 안에서 실행 후 ROLLBACK). --write 를 주어야 커밋한다.
// 사용: npm run db:sync-high-problems-mariadb -- [--book=특작_수학_10가나] [--write]
import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import pg from "pg";
import { L4_TO_MARIADB_CHAPTER } from "../src/lib/server/mariaUnitMapping.ts";
import { shortAnswerForMaria, toMariaUtf8 } from "../src/lib/server/legacyWriteDb.ts";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

const WRITE = process.argv.includes("--write");
const bookArg = process.argv.find((a) => a.startsWith("--book="))?.slice("--book=".length) || "특작_수학_10가나";

function curriculumTypeOfUnit(unitId: string | null): string {
  if (!unitId) return "HIGHSCHOOL_1";
  if (unitId.startsWith("L4-HCM1-") || unitId.startsWith("L4-HCM2-")) return "HIGHSCHOOL_1";
  if (unitId.startsWith("L4-HALG-") || unitId.startsWith("L4-HCAL1-") || unitId.startsWith("L4-HPS-")) return "HIGHSCHOOL_2";
  if (unitId.startsWith("L4-HCAL2-") || unitId.startsWith("L4-HGEO-")) return "HIGHSCHOOL_3";
  return "HIGHSCHOOL_1";
}

const mariaDsn = process.env.MARIADB_DSN;
if (!mariaDsn) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");

const pgConn = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
const pgClient = new pg.Client(
  pgConn
    ? { connectionString: pgConn }
    : {
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT || 5432),
        database: process.env.PGDATABASE,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
      }
);
const maria = await mysql.createConnection({ uri: mariaDsn, dateStrings: true });

await pgClient.connect();

try {
  await maria.query("BEGIN");
  await pgClient.query("BEGIN");

  // MariaDB math_chapters.subject_id 조회
  const [chRowsRaw] = await maria.query<RowDataPacket[]>(`SELECT id, subject_id FROM math_chapters`);
  const subjectByChapter = new Map<number, number>();
  for (const r of chRowsRaw) {
    if (r.id != null && r.subject_id != null) subjectByChapter.set(Number(r.id), Number(r.subject_id));
  }

  const { rows: problems } = await pgClient.query(
    `SELECT p.id, p.external_id, p.legacy_question_unit_id, p.source_book, p.section_type,
            p.problem_num, COALESCE(p.problem_html, p.problem_md, '') AS problem_html,
            COALESCE(p.solution_html, p.solution_md, '') AS solution_html,
            COALESCE(p.answer_html, p.answer_md, '') AS answer_html,
            (SELECT pue.unit_id FROM kg.problem_unit_edges pue
              WHERE pue.problem_id = p.id AND pue.is_active AND pue.unit_id LIKE 'L4-H%'
              ORDER BY pue.id LIMIT 1) AS primary_unit_id
       FROM kg.problems p
      WHERE p.is_active = true AND p.source_book = $1
      ORDER BY p.id`,
    [bookArg]
  );

  let inserted = 0;
  let updated = 0;
  let linked = 0;
  let chapterLinked = 0;
  const writtenBy = "seed:high-kg-v1";

  for (let i = 0; i < problems.length; i++) {
    const p = problems[i];
    const problemId = Number(p.id);
    const externalId = String(p.external_id);
    const sourceKey = toMariaUtf8(`high-kg:${externalId}`).slice(0, 128);
    const primaryUnitId = p.primary_unit_id ? String(p.primary_unit_id) : null;
    const mariaChapterId = primaryUnitId ? (L4_TO_MARIADB_CHAPTER[primaryUnitId] ?? null) : null;
    const mariaSubjectId = mariaChapterId ? (subjectByChapter.get(mariaChapterId) ?? null) : null;
    const curriculumType = curriculumTypeOfUnit(primaryUnitId);
    const subscriber = toMariaUtf8(String(p.source_book || bookArg)).slice(0, 255);
    const rawStatement = toMariaUtf8(String(p.problem_html || "").trim()) || "<div></div>";
    const rawNoteStatement = toMariaUtf8(String(p.solution_html || "").trim());
    const answerHtml = toMariaUtf8(String(p.answer_html || "").trim()) || "<div>풀이 참조</div>";
    const shortAnswer = shortAnswerForMaria(answerHtml);
    const qOrder = Number.isFinite(Number(p.problem_num)) && Number(p.problem_num) >= 0 ? Math.trunc(Number(p.problem_num)) : i + 1;
    const unitRole = p.section_type === "concept_example" ? "concept_example" : "chapter_problem";

    let mariaId = p.legacy_question_unit_id != null && Number(p.legacy_question_unit_id) > 0
      ? Number(p.legacy_question_unit_id)
      : null;

    if (!mariaId) {
      const [exRows] = await maria.query<RowDataPacket[]>(
        `SELECT id FROM question_units WHERE source_key = ? LIMIT 1`,
        [sourceKey]
      );
      if (exRows.length > 0) mariaId = Number(exRows[0].id);
    }

    if (mariaId) {
      await maria.query(
        `UPDATE question_units
            SET raw_statement = ?,
                raw_note_statement = ?,
                answer = ?,
                answer_html = ?,
                subscriber = ?,
                is_on = 1,
                updated_at = NOW(),
                chapter_id = COALESCE(chapter_id, ?),
                subject_id = COALESCE(subject_id, ?),
                unit_role = COALESCE(unit_role, ?)
          WHERE id = ?`,
        [rawStatement, rawNoteStatement, shortAnswer, answerHtml, subscriber, mariaChapterId, mariaSubjectId, unitRole, mariaId]
      );
      updated++;
    } else {
      const [ins] = await maria.query<ResultSetHeader>(
        `INSERT INTO question_units (
           written_by, curriculum_type, subscriber, raw_statement, raw_choice_statement,
           raw_note_statement, subject_type, release_year, release_month,
           q_point, q_order, apply_type, answer, answer_html, is_on, updated_at,
           chapter_id, subject_id, unit_role, source_key
         ) VALUES (
           ?, ?, ?, ?, '<div style=""></div>',
           ?, 'MATH', 0, 1,
           4, ?, 'COMMON', ?, ?, 1, NOW(),
           ?, ?, ?, ?
         )`,
        [
          writtenBy,
          curriculumType,
          subscriber,
          rawStatement,
          rawNoteStatement,
          qOrder,
          shortAnswer,
          answerHtml,
          mariaChapterId,
          mariaSubjectId,
          unitRole,
          sourceKey,
        ]
      );
      mariaId = Number(ins.insertId);
      if (!Number.isInteger(mariaId) || mariaId <= 0) {
        throw new Error(`MariaDB INSERT 실패: ${externalId}`);
      }
      inserted++;
    }

    if (mariaChapterId) {
      const [chLink] = await maria.query<RowDataPacket[]>(
        `SELECT id FROM math_chapter_question_units WHERE chapter_id = ? AND question_unit_id = ? LIMIT 1`,
        [mariaChapterId, mariaId]
      );
      if (chLink.length === 0) {
        await maria.query(
          `INSERT INTO math_chapter_question_units (chapter_id, question_unit_id, written_by, is_on, updated_at)
           VALUES (?, ?, ?, 1, NOW())`,
          [mariaChapterId, mariaId, writtenBy]
        );
        chapterLinked++;
      }
    }

    if (Number(p.legacy_question_unit_id) !== mariaId) {
      await pgClient.query(
        `UPDATE kg.problems SET legacy_question_unit_id = $1, updated_at = now() WHERE id = $2`,
        [mariaId, problemId]
      );
      linked++;
    }
  }

  if (WRITE) {
    await maria.query("COMMIT");
    await pgClient.query("COMMIT");
    await refreshKgCache().catch(() => {});
    console.log(
      `[COMMIT 완료] ${bookArg} (${problems.length}문항): MariaDB 추가 ${inserted} · 갱신 ${updated} · 단원연결 ${chapterLinked} · PG legacy_question_unit_id 연결 ${linked}`
    );
  } else {
    await maria.query("ROLLBACK");
    await pgClient.query("ROLLBACK");
    console.log(
      `[DRY RUN 완료 - ROLLBACK] ${bookArg} (${problems.length}문항): MariaDB 추가 예정 ${inserted} · 갱신 예정 ${updated} · 단원연결 예정 ${chapterLinked} · PG 연결 예정 ${linked}`
    );
  }
} catch (err) {
  await maria.query("ROLLBACK").catch(() => {});
  await pgClient.query("ROLLBACK").catch(() => {});
  console.error("실패:", (err as Error).message);
  process.exitCode = 1;
} finally {
  await maria.end();
  await pgClient.end();
}
