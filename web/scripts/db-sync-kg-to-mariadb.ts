// Sync PG-only KG concepts (140 rows: 96 seed:textbook-qa + 44 seed:concepts-essay)
// back into MariaDB math_concepts & math_concept_chapters, update kg.math_concepts.source_id
// from negative to positive MariaDB id, and backfill NULL math_concepts.chapter_id for the
// existing 426 L4-H* high-school concepts.
//
// Default is DRY RUN (runs inside transactions on both DBs and ROLLBACKs). Pass --write to commit.
// Usage:
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types \
//     --env-file-if-exists=.env --env-file-if-exists=.env.local \
//     scripts/db-sync-kg-to-mariadb.ts [--write]
import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import pg from "pg";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

const WRITE = process.argv.includes("--write");

// Explicit 52 PG L4-H* units -> 22 MariaDB 2022 core math_chapters.id
const L4_TO_MARIADB_CHAPTER: Record<string, number> = {
  // S15 공통수학1
  "L4-HCM1-01": 94, "L4-HCM1-02": 94,
  "L4-HCM1-03": 95, "L4-HCM1-04": 95, "L4-HCM1-05": 95, "L4-HCM1-06": 95,
  "L4-HCM1-08": 96, "L4-HCM1-09": 96,
  "L4-HCM1-07": 97,
  // S16 공통수학2
  "L4-HCM2-05": 98, "L4-HCM2-06": 98, "L4-HCM2-07": 98, "L4-HCM2-08": 98,
  "L4-HCM2-01": 99, "L4-HCM2-02": 99,
  "L4-HCM2-03": 100, "L4-HCM2-04": 100,
  // S17 대수
  "L4-HALG-01": 101, "L4-HALG-02": 101, "L4-HALG-03": 101,
  "L4-HALG-04": 102, "L4-HALG-05": 102,
  "L4-HALG-06": 103, "L4-HALG-07": 103, "L4-HALG-08": 103,
  // S18 미적분Ⅰ
  "L4-HCAL1-01": 104, "L4-HCAL1-02": 104,
  "L4-HCAL1-03": 105, "L4-HCAL1-04": 105,
  "L4-HCAL1-05": 106, "L4-HCAL1-06": 106, "L4-HCAL1-07": 106,
  // S19 확률과 통계
  "L4-HPS-01": 107, "L4-HPS-02": 107,
  "L4-HPS-03": 108, "L4-HPS-04": 108,
  "L4-HPS-05": 109, "L4-HPS-06": 109,
  // S20 미적분Ⅱ
  "L4-HCAL2-01": 110, "L4-HCAL2-02": 110,
  "L4-HCAL2-03": 111, "L4-HCAL2-04": 111, "L4-HCAL2-05": 111, "L4-HCAL2-06": 111,
  "L4-HCAL2-07": 112, "L4-HCAL2-08": 112,
  // S21 기하
  "L4-HGEO-04": 113,
  "L4-HGEO-01": 114, "L4-HGEO-02": 114, "L4-HGEO-03": 114,
  "L4-HGEO-05": 115, "L4-HGEO-06": 115,
};

const VALID_MATH_FIELDS = new Set([
  "NUMBERS",
  "ALGEBRA",
  "GEOMETRY",
  "COMBINATORICS",
  "CALCULUS",
  "VECTORS",
  "STATISTICS",
]);

const VALID_CONCEPT_TYPES = new Set([
  "PRINCIPLE",
  "TARGET",
  "SITUATION",
  "DEFINITION",
  "THEOREM",
  "PROOFS",
  "TERM",
  "DETAIL",
  "APPLY",
]);

const VALID_CURRICULUM_TYPES = new Set([
  "HIGHSCHOOL_3",
  "HIGHSCHOOL_2",
  "HIGHSCHOOL_1",
  "MIDDLESCHOOL_3",
  "MIDDLESCHOOL_2",
  "MIDDLESCHOOL_1",
  "ELEMENTARY_6",
  "ELEMENTARY_5",
  "ELEMENTARY_4",
  "ELEMENTARY_3",
  "ELEMENTARY_2",
  "ELEMENTARY_1",
]);

function strip4ByteUtf8(s: string | null | undefined): string | null {
  if (s == null) return null;
  return s.replace(/[\u{10000}-\u{10FFFF}]/gu, "");
}

function inferMathField(rawField: string | null, unitId: string | null): string {
  if (rawField && VALID_MATH_FIELDS.has(rawField)) return rawField;
  if (!unitId) return "ALGEBRA";
  if (unitId.startsWith("L4-HPS-") || unitId === "L4-HCM1-08" || unitId === "L4-HCM1-09") {
    return "COMBINATORICS";
  }
  if (unitId.startsWith("L4-HCAL1-") || unitId.startsWith("L4-HCAL2-")) {
    return "CALCULUS";
  }
  if (unitId.startsWith("L4-HGEO-")) {
    return unitId === "L4-HGEO-01" || unitId === "L4-HGEO-02" ? "VECTORS" : "GEOMETRY";
  }
  return "ALGEBRA";
}

function inferConceptType(rawType: string | null): string {
  if (rawType && VALID_CONCEPT_TYPES.has(rawType)) return rawType;
  return "TERM";
}

function inferCurriculumType(rawType: string | null, unitId: string | null): string {
  if (rawType && VALID_CURRICULUM_TYPES.has(rawType)) return rawType;
  if (unitId?.startsWith("L4-HCM1-") || unitId?.startsWith("L4-HCM2-")) return "HIGHSCHOOL_1";
  if (unitId?.startsWith("L4-HALG-") || unitId?.startsWith("L4-HCAL1-")) return "HIGHSCHOOL_2";
  return "HIGHSCHOOL_3";
}

async function main() {
  console.log(`=== db-sync-kg-to-mariadb (${WRITE ? "WRITE" : "DRY RUN"}) ===`);

  const dsn = process.env.MARIADB_DSN;
  if (!dsn) throw new Error("MARIADB_DSN is not set");

  const maria = await mysql.createConnection(dsn);
  const pgClient = new pg.Client({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });
  await pgClient.connect();

  await maria.beginTransaction();
  await pgClient.query("BEGIN");

  try {
    // 1. Ensure 수리논술 subject & its 8 L4-ESSAY-* chapters in MariaDB
    let essaySubjectId: number;
    const [existingSubj] = await maria.query<RowDataPacket[]>(
      `SELECT id FROM subjects WHERE (subject = '수리논술' OR title = '수리논술') AND curriculum_type = '2022' LIMIT 1`
    );
    if (existingSubj.length > 0) {
      essaySubjectId = Number(existingSubj[0].id);
      console.log(`[1] Found existing MariaDB subject 수리논술 (id=${essaySubjectId})`);
    } else {
      const [insSubj] = await maria.query<ResultSetHeader>(
        `INSERT INTO subjects (category, writer, subject, title, description, school_grade, curriculum_type)
         VALUES ('MATH', 'sync:kg-to-mariadb', '수리논술', '수리논술', '수리논술 논증 및 심화 개념', 'HIGH_SCHOOL', '2022')`
      );
      essaySubjectId = insSubj.insertId;
      console.log(`[1] Created MariaDB subject 수리논술 (id=${essaySubjectId})`);
    }

    const essayNodesRes = await pgClient.query<{ id: string; name: string }>(
      `SELECT id, props->>'name' AS name
       FROM kg.nodes
       WHERE id LIKE 'L4-ESSAY-%'
       ORDER BY (props->>'order')::int NULLS LAST, id`
    );

    const essayUnitToChapter = new Map<string, number>();
    let essayChaptersCreated = 0;
    for (const node of essayNodesRes.rows) {
      const [existingCh] = await maria.query<RowDataPacket[]>(
        `SELECT id FROM math_chapters WHERE subject_id = ? AND chapter_title = ? LIMIT 1`,
        [essaySubjectId, node.name]
      );
      if (existingCh.length > 0) {
        essayUnitToChapter.set(node.id, Number(existingCh[0].id));
      } else {
        const [insCh] = await maria.query<ResultSetHeader>(
          `INSERT INTO math_chapters (curriculum_grade, chapter_title, written_by, description, is_on, subject_id, curriculum_type)
           VALUES (3, ?, 'sync:kg-to-mariadb', ?, 1, ?, '2022')`,
          [node.name, `PG KG ${node.id}`, essaySubjectId]
        );
        essayUnitToChapter.set(node.id, insCh.insertId);
        essayChaptersCreated++;
      }
    }
    console.log(
      `[1] Ensured ${essayUnitToChapter.size} 수리논술 chapters in MariaDB (${essayChaptersCreated} newly created)`
    );

    // 2. Sync all PG-only concepts (source_id < 0) into MariaDB math_concepts & math_concept_chapters
    const pgOnlyRes = await pgClient.query<{
      id: string;
      source_id: number;
      title: string;
      statement: string;
      html_title: string | null;
      html_statement: string | null;
      concept_type: string | null;
      math_field: string | null;
      curriculum_type: string | null;
      difficulty_level: number | null;
      img_path: string | null;
      written_by: string | null;
      unit_id: string | null;
    }>(`
      SELECT mc.id, mc.source_id, mc.title, mc.statement, mc.html_title, mc.html_statement,
             mc.concept_type, mc.math_field, mc.curriculum_type, mc.difficulty_level,
             mc.img_path, mc.written_by, cue.unit_id
      FROM kg.math_concepts mc
      LEFT JOIN kg.concept_unit_edges cue ON cue.concept_id = mc.id AND cue.is_primary AND cue.is_active
      WHERE mc.source_id < 0
      ORDER BY mc.id
    `);

    console.log(`[2] Found ${pgOnlyRes.rows.length} PG-only concepts (source_id < 0) to sync`);

    let insertedCount = 0;
    let updatedPgCount = 0;
    for (const c of pgOnlyRes.rows) {
      const unitId = c.unit_id;
      const chapterId = unitId
        ? (L4_TO_MARIADB_CHAPTER[unitId] ?? essayUnitToChapter.get(unitId) ?? null)
        : null;
      if (!chapterId) {
        throw new Error(`Could not resolve MariaDB chapter_id for kg.math_concepts.id=${c.id} unit_id=${unitId}`);
      }

      const rawTitle = strip4ByteUtf8(c.title) ?? "";
      const htmlTitle = strip4ByteUtf8(c.html_title ?? c.title) ?? "";
      const rawStatement = strip4ByteUtf8(c.statement ?? "") ?? "";
      const htmlStatement = strip4ByteUtf8(c.html_statement ?? c.statement ?? "") ?? "";
      const writtenBy = strip4ByteUtf8(c.written_by || "sync:kg-to-mariadb") ?? "sync:kg-to-mariadb";
      const mathField = inferMathField(c.math_field, unitId);
      const conceptType = inferConceptType(c.concept_type);
      const curriculumType = inferCurriculumType(c.curriculum_type, unitId);

      const [insConcept] = await maria.query<ResultSetHeader>(
        `INSERT INTO math_concepts (
           chapter_id, written_by, math_field, concept_type, curriculum_type,
           curriculum_year, difficulty_level, raw_title, html_title,
           is_on, raw_statement, html_statement, img_path, school_type
         ) VALUES (?, ?, ?, ?, ?, '2022', ?, ?, ?, 1, ?, ?, ?, 'HIGHSCHOOL')`,
        [
          chapterId,
          writtenBy,
          mathField,
          conceptType,
          curriculumType,
          c.difficulty_level,
          rawTitle,
          htmlTitle,
          rawStatement,
          htmlStatement,
          strip4ByteUtf8(c.img_path),
        ]
      );
      const newMariaId = insConcept.insertId;
      insertedCount++;

      await maria.query(
        `INSERT IGNORE INTO math_concept_chapters (concept_id, chapter_id) VALUES (?, ?)`,
        [newMariaId, chapterId]
      );

      await pgClient.query(
        `UPDATE kg.math_concepts
         SET source_id = $1,
             school_type = COALESCE(school_type, 'HIGHSCHOOL'),
             curriculum_year = COALESCE(curriculum_year, '2022'),
             updated_at = now()
         WHERE id = $2`,
        [newMariaId, c.id]
      );
      updatedPgCount++;
    }

    console.log(
      `[2] Inserted ${insertedCount} concepts into MariaDB math_concepts & updated ${updatedPgCount} PG source_id(s)`
    );

    // 3. Backfill math_concepts.chapter_id (WHERE chapter_id IS NULL) for existing L4-H* concepts (source_id > 0)
    const existingHighRes = await pgClient.query<{ id: string; source_id: number; unit_id: string }>(`
      SELECT mc.id, mc.source_id, cue.unit_id
      FROM kg.math_concepts mc
      JOIN kg.concept_unit_edges cue ON cue.concept_id = mc.id AND cue.is_primary AND cue.is_active
      WHERE mc.source_id > 0 AND cue.unit_id LIKE 'L4-H%'
      ORDER BY mc.id
    `);

    let backfilledChapterId = 0;
    let ensuredMccLinks = 0;
    for (const row of existingHighRes.rows) {
      const chapterId = L4_TO_MARIADB_CHAPTER[row.unit_id];
      if (!chapterId) continue;

      const [upd] = await maria.query<ResultSetHeader>(
        `UPDATE math_concepts
         SET chapter_id = ?,
             curriculum_year = COALESCE(curriculum_year, '2022'),
             school_type = COALESCE(school_type, 'HIGHSCHOOL')
         WHERE id = ? AND chapter_id IS NULL`,
        [chapterId, row.source_id]
      );
      if (upd.affectedRows > 0) backfilledChapterId++;

      const [mcc] = await maria.query<ResultSetHeader>(
        `INSERT IGNORE INTO math_concept_chapters (concept_id, chapter_id) VALUES (?, ?)`,
        [row.source_id, chapterId]
      );
      if (mcc.affectedRows > 0) ensuredMccLinks++;
    }

    console.log(
      `[3] Backfilled chapter_id on ${backfilledChapterId}/${existingHighRes.rows.length} existing L4-H* MariaDB concepts (+${ensuredMccLinks} new math_concept_chapters rows)`
    );

    // 4. Verification inside transaction before commit/rollback
    const [mVerify] = await maria.query<RowDataPacket[]>(`
      SELECT COUNT(*) AS total,
             SUM(CASE WHEN chapter_id IS NOT NULL THEN 1 ELSE 0 END) AS with_chapter_id,
             SUM(CASE WHEN curriculum_year = '2022' THEN 1 ELSE 0 END) AS curr_2022
      FROM math_concepts
    `);
    const pgVerify = await pgClient.query(`
      SELECT COUNT(*)::int AS total,
             COUNT(*) FILTER (WHERE source_id > 0)::int AS pos_source_id,
             COUNT(*) FILTER (WHERE source_id < 0)::int AS neg_source_id
      FROM kg.math_concepts
    `);
    console.log("[4] Post-sync MariaDB math_concepts:", mVerify[0]);
    console.log("[4] Post-sync PG kg.math_concepts:", pgVerify.rows[0]);

    if (WRITE) {
      await pgClient.query(
        `INSERT INTO kg.work_log (category, action, summary, item_count, detail, actor)
         VALUES ('concept', 'migrate', $1, $2, $3::jsonb, 'system')`,
        [
          `Synced ${insertedCount} PG-only concepts to MariaDB & backfilled ${backfilledChapterId} L4-H* chapter_ids`,
          insertedCount + backfilledChapterId,
          JSON.stringify({
            essaySubjectId,
            essayChaptersCreated,
            insertedCount,
            updatedPgCount,
            backfilledChapterId,
            ensuredMccLinks,
          }),
        ]
      );
      await maria.commit();
      await pgClient.query("COMMIT");
      await refreshKgCache();
      console.log("COMMITTED both MariaDB and PostgreSQL transactions.");
    } else {
      await maria.rollback();
      await pgClient.query("ROLLBACK");
      console.log("DRY RUN complete — ROLLED BACK both MariaDB and PostgreSQL transactions.");
    }
  } catch (err) {
    await maria.rollback();
    await pgClient.query("ROLLBACK");
    throw err;
  } finally {
    await maria.end();
    await pgClient.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
