// Idempotent batched importer for 수학독본_통합본.md (verified MathJax HTML + 2022 curriculum mapping)
//   1) Concepts (686 subsections -> ~256 existing 2022 concepts):
//      - Backup originals to PG kg.math_concepts_backup (ON CONFLICT DO NOTHING)
//      - Concat verified HTML/MD to end inside <!-- suhak-dokbon-v1:start --> ... <!-- suhak-dokbon-v1:end -->
//      - Update BOTH MariaDB math_concepts and PG kg.math_concepts
//   2) Examples (2,314 items -> Path 1: 과목-단원-개념-예제):
//      - Upsert MariaDB question_units (unit_role='concept_example', source_key=id)
//        + math_concept_question_units + question_concept_pair + math_chapter_question_units
//      - Upsert PG kg.problems (school_level='high', section_type='concept_example')
//        + kg.problem_concept_edges (is_primary=true, relation_kind='primary_concept')
//   3) Problems (1,675 items -> Path 2: 과목-단원-문제):
//      - Upsert MariaDB question_units (unit_role='chapter_problem', source_key=id, concept_id=NULL)
//        + math_chapter_question_units
//      - Upsert PG kg.problems (school_level='high', section_type='chapter_problem')
//        + kg.problem_unit_edges (L4 chapter_problem + L3 subject_problem)
//
// Default is DRY RUN (runs inside transactions on both DBs and ROLLBACKs). Pass --write to commit.
// Usage:
//   cd web && node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types \
//     --env-file-if-exists=.env --env-file-if-exists=.env.local \
//     scripts/db-import-suhak-dokbon.ts [--write] [--html=<path>] [--mapping=<path>]
import fs from "node:fs";
import mysql, { type RowDataPacket } from "mysql2/promise";
import pg from "pg";
import { handEditedProblems } from "./lib/handEditedProblems.ts";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

const WRITE = process.argv.includes("--write");
const DEFAULT_HTML_PATH =
  "/Users/jaesung/.gemini/antigravity/brain/4a616a8b-ac55-4635-ad15-3574391b1e3e/scratch/suhak_dokbon_verified_html.json";
const DEFAULT_MAPPING_PATH =
  "/Users/jaesung/.gemini/antigravity/brain/4a616a8b-ac55-4635-ad15-3574391b1e3e/scratch/suhak_dokbon_mapping.json";

const WRITER_TAG = "seed:suhak-dokbon-v1";
const SOURCE_TAG = "suhak-dokbon-v1";
const MARKER_START = "<!-- suhak-dokbon-v1:start -->";
const MARKER_END = "<!-- suhak-dokbon-v1:end -->";
const MARKER_RE = /\s*<!-- suhak-dokbon-v1:start -->[\s\S]*?<!-- suhak-dokbon-v1:end -->\s*/g;

function argVal(prefix: string, fallback: string): string {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function strip4ByteUtf8(s: string): string {
  return s.replace(/[\u{10000}-\u{10FFFF}]/gu, "");
}

function stripPriorAppend(existing: string | null | undefined): string {
  if (!existing) return "";
  return existing.replace(MARKER_RE, "").trimEnd();
}

function inferGradeAndCurriculum(subjectNodeId: string | null): {
  mariaCurriculumType: string;
  pgGrade: string;
} {
  if (subjectNodeId === "L3-HIGH-CM1" || subjectNodeId === "L3-HIGH-CM2") {
    return { mariaCurriculumType: "HIGHSCHOOL_1", pgGrade: "고1" };
  }
  if (subjectNodeId === "L3-HIGH-ALG" || subjectNodeId === "L3-HIGH-CAL1") {
    return { mariaCurriculumType: "HIGHSCHOOL_2", pgGrade: "고2" };
  }
  return { mariaCurriculumType: "HIGHSCHOOL_3", pgGrade: "고3" };
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

type VerifiedConcept = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  titleHtml: string;
  parentSectionTitle: string | null;
  bodyMd: string;
  bodyHtml: string;
};

type VerifiedExample = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  titleHtml: string;
  sourceTag: string;
  solutionKind: string;
  problemMd: string;
  problemHtml: string;
  solutionMd: string;
  solutionHtml: string;
};

type VerifiedProblem = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  titleHtml: string;
  containerTitle: string | null;
  sourceTag: string;
  problemMd: string;
  problemHtml: string;
  techniqueMd: string | null;
  techniqueHtml: string | null;
  solutionMd: string;
  solutionHtml: string;
};

type VerifiedHtmlDataset = {
  concepts: VerifiedConcept[];
  examples: VerifiedExample[];
  problems: VerifiedProblem[];
};

type MappedConcept = {
  id: string;
  target_concept_id: number;
  target_concept_source_id: number;
  target_unit_id: string;
  target_unit_name: string;
  target_subject_node_id: string;
  target_mariadb_chapter_id: number | null;
  target_mariadb_subject_id: number | null;
  score: number;
  confidence: string;
};

type MappedExample = MappedConcept;

type MappedProblem = {
  id: string;
  target_unit_id: string;
  target_unit_name: string;
  target_subject_node_id: string;
  target_mariadb_chapter_id: number | null;
  target_mariadb_subject_id: number | null;
  score: number;
  confidence: string;
};

type MappingDataset = {
  concepts: MappedConcept[];
  examples: MappedExample[];
  problems: MappedProblem[];
};

async function ensureMediumTextColumns(maria: mysql.Connection): Promise<void> {
  // Upgrading TEXT (64KB) -> MEDIUMTEXT (16MB) prevents ER_DATA_TOO_LONG on long appended concept/problem HTML.
  // Executed before BEGIN because ALTER TABLE triggers an implicit commit in MariaDB.
  const [dbRows] = await maria.query<RowDataPacket[]>("SELECT DATABASE() AS db");
  const dbName = String(dbRows[0].db);
  const targets: Array<{ table: string; col: string }> = [
    { table: "math_concepts", col: "raw_statement" },
    { table: "math_concepts", col: "html_statement" },
    { table: "question_units", col: "raw_statement" },
    { table: "question_units", col: "raw_note_statement" },
  ];
  const [rows] = await maria.query<RowDataPacket[]>(
    `SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('math_concepts', 'question_units')`,
    [dbName]
  );
  const typeMap = new Map(rows.map((r) => [`${r.TABLE_NAME}.${r.COLUMN_NAME}`, String(r.DATA_TYPE).toLowerCase()]));
  for (const t of targets) {
    const dt = typeMap.get(`${t.table}.${t.col}`);
    if (dt === "text") {
      const sql = `ALTER TABLE \`${t.table}\` MODIFY COLUMN \`${t.col}\` MEDIUMTEXT`;
      console.log(`[DDL] ${WRITE ? "EXEC" : "DRY"}: ${sql}`);
      if (WRITE) await maria.query(sql);
    }
  }
}

async function main() {
  const t0 = Date.now();
  const htmlPath = argVal("--html=", DEFAULT_HTML_PATH);
  const mappingPath = argVal("--mapping=", DEFAULT_MAPPING_PATH);

  console.log(`=== db-import-suhak-dokbon (${WRITE ? "WRITE" : "DRY RUN"}) ===`);
  console.log(`  HTML:    ${htmlPath}`);
  console.log(`  Mapping: ${mappingPath}`);

  const htmlData: VerifiedHtmlDataset = JSON.parse(fs.readFileSync(htmlPath, "utf8"));
  const mapData: MappingDataset = JSON.parse(fs.readFileSync(mappingPath, "utf8"));

  console.log(
    `[load] verified=(C:${htmlData.concepts.length}, E:${htmlData.examples.length}, P:${htmlData.problems.length}) ` +
      `mapped=(C:${mapData.concepts.length}, E:${mapData.examples.length}, P:${mapData.problems.length})`
  );

  const conceptMapById = new Map(mapData.concepts.map((m) => [m.id, m]));
  const exampleMapById = new Map(mapData.examples.map((m) => [m.id, m]));
  const problemMapById = new Map(mapData.problems.map((m) => [m.id, m]));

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

  try {
    // 0. Ensure MEDIUMTEXT capacity before starting transaction
    await ensureMediumTextColumns(maria);

    await maria.beginTransaction();
    await pgClient.query("BEGIN");

    // 1. Load live lookup tables from PG & MariaDB (fresh positive source_ids + 수리논술 chapters)
    const pgConceptsRes = await pgClient.query<{
      id: string;
      source_id: number;
      title: string;
      statement: string;
      html_title: string | null;
      html_statement: string | null;
      concept_type: string | null;
      math_field: string | null;
      curriculum_type: string | null;
      school_type: string | null;
      curriculum_year: string | null;
      written_by: string | null;
    }>(`
      SELECT id, source_id, title, statement, html_title, html_statement,
             concept_type, math_field, curriculum_type, school_type, curriculum_year, written_by
      FROM kg.math_concepts
    `);
    const pgConceptById = new Map(pgConceptsRes.rows.map((r) => [Number(r.id), r]));

    const [mariaChapterRows] = await maria.query<RowDataPacket[]>(`
      SELECT mc.id, mc.subject_id, mc.chapter_title, s.title AS subject_title
      FROM math_chapters mc
      JOIN subjects s ON s.id = mc.subject_id
      WHERE s.curriculum_type = '2022'
    `);
    const chapterToSubject = new Map<number, number>();
    const essayChapterByTitle = new Map<string, { chapterId: number; subjectId: number }>();
    for (const r of mariaChapterRows) {
      const chId = Number(r.id);
      const subjId = Number(r.subject_id);
      chapterToSubject.set(chId, subjId);
      if (String(r.subject_title) === "수리논술") {
        essayChapterByTitle.set(String(r.chapter_title), { chapterId: chId, subjectId: subjId });
      }
    }

    function resolveMariaChapterSubject(m: {
      target_mariadb_chapter_id: number | null;
      target_mariadb_subject_id: number | null;
      target_unit_name: string;
    }): { chapterId: number; subjectId: number } {
      if (m.target_mariadb_chapter_id) {
        const chId = Number(m.target_mariadb_chapter_id);
        const subjId = m.target_mariadb_subject_id
          ? Number(m.target_mariadb_subject_id)
          : chapterToSubject.get(chId);
        if (subjId) return { chapterId: chId, subjectId: subjId };
      }
      const essay = essayChapterByTitle.get(m.target_unit_name);
      if (essay) return essay;
      throw new Error(`Unable to resolve MariaDB chapter/subject for unit '${m.target_unit_name}'`);
    }

    // ------------------------------------------------------------------------
    // PHASE A: Concepts — Concat 686 subsections to end of existing 2022 concepts
    // ------------------------------------------------------------------------
    const groupedConcepts = new Map<number, VerifiedConcept[]>();
    for (const c of htmlData.concepts) {
      const m = conceptMapById.get(c.id);
      if (!m) throw new Error(`Missing mapping for concept ${c.id}`);
      const list = groupedConcepts.get(m.target_concept_id) ?? [];
      list.push(c);
      groupedConcepts.set(m.target_concept_id, list);
    }

    const targetKgIds = [...groupedConcepts.keys()].sort((a, b) => a - b);
    console.log(`[A] Appending ${htmlData.concepts.length} concept subsections -> ${targetKgIds.length} existing concepts`);

    // Load current MariaDB raw_statement / html_statement for target concepts
    const targetMariaIds: number[] = [];
    for (const kgId of targetKgIds) {
      const pgRow = pgConceptById.get(kgId);
      if (!pgRow) throw new Error(`PG kg.math_concepts id=${kgId} not found`);
      if (pgRow.source_id <= 0) {
        throw new Error(`PG kg.math_concepts id=${kgId} still has non-positive source_id=${pgRow.source_id}; run Phase 2 sync first`);
      }
      targetMariaIds.push(pgRow.source_id);
    }

    const [mariaConceptRows] = await maria.query<RowDataPacket[]>(
      `SELECT id, raw_statement, html_statement FROM math_concepts WHERE id IN (?)`,
      [targetMariaIds]
    );
    const mariaConceptById = new Map(
      mariaConceptRows.map((r) => [
        Number(r.id),
        {
          raw_statement: r.raw_statement == null ? "" : String(r.raw_statement),
          html_statement: r.html_statement == null ? "" : String(r.html_statement),
        },
      ])
    );

    // Backup originals to kg.math_concepts_backup (idempotent: ON CONFLICT DO NOTHING)
    const backupIds: number[] = [];
    const backupPayloads: string[] = [];
    const conceptUpdates: Array<{
      kgId: number;
      mariaId: number;
      newRaw: string;
      newHtml: string;
    }> = [];

    for (const kgId of targetKgIds) {
      const pgRow = pgConceptById.get(kgId)!;
      const mariaId = pgRow.source_id;
      const mariaRow = mariaConceptById.get(mariaId);
      if (!mariaRow) {
        throw new Error(`MariaDB math_concepts id=${mariaId} (for PG id=${kgId}) not found`);
      }

      backupIds.push(kgId);
      backupPayloads.push(
        JSON.stringify({
          backup_reason: "pre-suhak-dokbon-v1",
          kg_concept_id: kgId,
          source_id: mariaId,
          title: pgRow.title,
          statement: pgRow.statement,
          html_title: pgRow.html_title,
          html_statement: pgRow.html_statement,
          mariadb_raw_statement: mariaRow.raw_statement,
          mariadb_html_statement: mariaRow.html_statement,
        })
      );

      const subs = groupedConcepts
        .get(kgId)!
        .slice()
        .sort((a, b) => a.chapterNum - b.chapterNum || a.indexInChapter - b.indexInChapter);

      const appendedHtmlParts = subs.map((s) => {
        const heading = `<div><strong>[수학독본 제${s.chapterNum}장] ${s.titleHtml}</strong></div>`;
        return s.bodyHtml ? `${heading}\n${s.bodyHtml}` : heading;
      });
      const appendedMdParts = subs.map((s) => {
        const heading = `### [수학독본 제${s.chapterNum}장] ${s.title}`;
        return s.bodyMd ? `${heading}\n\n${s.bodyMd}` : heading;
      });

      const baseHtml = stripPriorAppend(mariaRow.html_statement || pgRow.html_statement || "");
      const baseRaw = stripPriorAppend(mariaRow.raw_statement || pgRow.statement || "");

      const blockHtml = `${MARKER_START}\n<hr />\n${appendedHtmlParts.join("\n<hr />\n")}\n${MARKER_END}`;

      const newHtml = strip4ByteUtf8(baseHtml ? `${baseHtml}\n\n${blockHtml}` : blockHtml);
      // MariaDB raw_statement 와 PG statement 도 반드시 HTML + MathJax LaTeX 로 저장 (원시 Markdown 금지)
      const newRaw = strip4ByteUtf8(baseRaw ? `${baseRaw}\n\n${blockHtml}` : blockHtml);

      conceptUpdates.push({ kgId, mariaId, newRaw, newHtml });
    }

    // Batch backup insert into PG kg.math_concepts_backup
    for (const batchIdx of chunk(
      backupIds.map((_, i) => i),
      100
    )) {
      await pgClient.query(
        `INSERT INTO kg.math_concepts_backup (concept_id, data)
         SELECT id, payload::jsonb
         FROM UNNEST($1::bigint[], $2::text[]) AS t(id, payload)
         ON CONFLICT (concept_id) DO NOTHING`,
        [batchIdx.map((i) => backupIds[i]), batchIdx.map((i) => backupPayloads[i])]
      );
    }

    // Batch update PG kg.math_concepts
    for (const batch of chunk(conceptUpdates, 50)) {
      await pgClient.query(
        `UPDATE kg.math_concepts AS mc
         SET statement = v.raw_stmt,
             html_statement = v.html_stmt,
             updated_at = now()
         FROM UNNEST($1::bigint[], $2::text[], $3::text[]) AS v(id, raw_stmt, html_stmt)
         WHERE mc.id = v.id`,
        [batch.map((b) => b.kgId), batch.map((b) => b.newRaw), batch.map((b) => b.newHtml)]
      );
    }

    // Update MariaDB math_concepts (256 rows; batched CASE UPDATE of 25 rows avoids huge packet size while staying fast)
    let maxConceptHtmlBytes = 0;
    for (const batch of chunk(conceptUpdates, 25)) {
      const ids = batch.map((b) => b.mariaId);
      const rawCases = batch.map(() => "WHEN ? THEN ?").join(" ");
      const htmlCases = batch.map(() => "WHEN ? THEN ?").join(" ");
      const params: Array<number | string> = [];
      for (const b of batch) params.push(b.mariaId, b.newRaw);
      for (const b of batch) {
        const bytes = Buffer.byteLength(b.newHtml, "utf8");
        if (bytes > maxConceptHtmlBytes) maxConceptHtmlBytes = bytes;
        params.push(b.mariaId, b.newHtml);
      }
      params.push(...ids);
      await maria.query(
        `UPDATE math_concepts
         SET raw_statement = CASE id ${rawCases} END,
             html_statement = CASE id ${htmlCases} END,
             updated_at = NOW()
         WHERE id IN (${ids.map(() => "?").join(",")})`,
        params
      );
    }
    console.log(
      `[A] Updated ${conceptUpdates.length} concepts in BOTH MariaDB & PG (max html_statement=${maxConceptHtmlBytes} bytes, elapsed=${Date.now() - t0}ms)`
    );

    // ------------------------------------------------------------------------
    // PHASE B & C: Prepare all 3,989 question_units (2,314 Examples + 1,675 Problems)
    // ------------------------------------------------------------------------
    type PreparedUnit = {
      id: string;
      role: "concept_example" | "chapter_problem";
      mariaConceptId: number | null;
      pgConceptId: number | null;
      mariaChapterId: number;
      mariaSubjectId: number;
      unitId: string;
      subjectNodeId: string;
      mariaCurriculumType: string;
      pgGrade: string;
      sourceBook: string;
      sectionLabel: string;
      problemNum: number;
      problemMd: string;
      keyPointMd: string | null;
      keyPointHtml: string | null;
      solutionMd: string;
      problemHtml: string;
      solutionHtml: string;
      metaJson: string;
    };

    const preparedUnits: PreparedUnit[] = [];

    for (const ex of htmlData.examples) {
      const m = exampleMapById.get(ex.id);
      if (!m) throw new Error(`Missing mapping for example ${ex.id}`);
      const pgConcept = pgConceptById.get(m.target_concept_id);
      if (!pgConcept || pgConcept.source_id <= 0) {
        throw new Error(`Invalid PG concept/source_id for example ${ex.id} (target_concept_id=${m.target_concept_id})`);
      }
      const { chapterId, subjectId } = resolveMariaChapterSubject(m);
      const { mariaCurriculumType, pgGrade } = inferGradeAndCurriculum(m.target_subject_node_id);

      const problemHtml = strip4ByteUtf8(ex.problemHtml || "");
      const solutionHtml = strip4ByteUtf8(ex.solutionHtml || "");
      const problemMd = (ex.problemMd && ex.problemMd.trim()) ? ex.problemMd : ex.title;

      preparedUnits.push({
        id: ex.id,
        role: "concept_example",
        mariaConceptId: pgConcept.source_id,
        pgConceptId: m.target_concept_id,
        mariaChapterId: chapterId,
        mariaSubjectId: subjectId,
        unitId: m.target_unit_id,
        subjectNodeId: m.target_subject_node_id,
        mariaCurriculumType,
        pgGrade,
        sourceBook: strip4ByteUtf8(ex.sourceTag || "수학독본_통합본"),
        sectionLabel: `제${ex.chapterNum}장 ${ex.chapterTitle}`,
        problemNum: ex.indexInChapter,
        problemMd,
        keyPointMd: null,
        keyPointHtml: null,
        solutionMd: ex.solutionMd || "",
        problemHtml,
        solutionHtml,
        metaJson: JSON.stringify({
          chapterNum: ex.chapterNum,
          chapterTitle: ex.chapterTitle,
          title: ex.title,
          sourceTag: ex.sourceTag,
          solutionKind: ex.solutionKind,
          mappingConfidence: m.confidence,
          mappingScore: m.score,
        }),
      });
    }

    for (const p of htmlData.problems) {
      const m = problemMapById.get(p.id);
      if (!m) throw new Error(`Missing mapping for problem ${p.id}`);
      const { chapterId, subjectId } = resolveMariaChapterSubject(m);
      const { mariaCurriculumType, pgGrade } = inferGradeAndCurriculum(m.target_subject_node_id);

      const problemHtml = strip4ByteUtf8(p.problemHtml || "");
      const combinedSolutionHtml = strip4ByteUtf8(
        p.techniqueHtml
          ? `<div><strong>[테크닉]</strong></div>\n${p.techniqueHtml}\n<div><strong>[풀이]</strong></div>\n${p.solutionHtml}`
          : (p.solutionHtml || "")
      );
      const combinedSolutionMd = p.techniqueMd
        ? `[테크닉]\n${p.techniqueMd}\n\n[풀이]\n${p.solutionMd}`
        : (p.solutionMd || "");
      const problemMd = (p.problemMd && p.problemMd.trim()) ? p.problemMd : p.title;

      preparedUnits.push({
        id: p.id,
        role: "chapter_problem",
        mariaConceptId: null,
        pgConceptId: null,
        mariaChapterId: chapterId,
        mariaSubjectId: subjectId,
        unitId: m.target_unit_id,
        subjectNodeId: m.target_subject_node_id,
        mariaCurriculumType,
        pgGrade,
        sourceBook: strip4ByteUtf8(p.sourceTag || "수학독본_통합본"),
        sectionLabel: p.containerTitle
          ? `제${p.chapterNum}장 ${p.containerTitle}`
          : `제${p.chapterNum}장 ${p.chapterTitle}`,
        problemNum: p.indexInChapter,
        problemMd,
        keyPointMd: p.techniqueMd,
        keyPointHtml: p.techniqueHtml ? strip4ByteUtf8(p.techniqueHtml) : null,
        solutionMd: combinedSolutionMd,
        problemHtml,
        solutionHtml: combinedSolutionHtml,
        metaJson: JSON.stringify({
          chapterNum: p.chapterNum,
          chapterTitle: p.chapterTitle,
          title: p.title,
          containerTitle: p.containerTitle,
          sourceTag: p.sourceTag,
          mappingConfidence: m.confidence,
          mappingScore: m.score,
        }),
      });
    }

    console.log(`[B/C] Upserting ${preparedUnits.length} MariaDB question_units in batches of 100...`);
    const ANSWER_PLAIN = "풀이 참조";
    const ANSWER_HTML = "<div>풀이 참조</div>";

    for (const batch of chunk(preparedUnits, 100)) {
      const placeholders = batch
        .map(
          () =>
            "(?, ?, ?, ?, '<div style=\"\"></div>', ?, 'MATH', 0, 1, 4, ?, 'COMMON', ?, ?, 1, NOW(), ?, ?, ?, ?, ?)"
        )
        .join(",\n");
      const params: Array<string | number | null> = [];
      for (const u of batch) {
        params.push(
          WRITER_TAG,
          u.mariaCurriculumType,
          u.sourceBook,
          u.problemHtml,
          u.solutionHtml,
          u.problemNum,
          ANSWER_PLAIN,
          ANSWER_HTML,
          u.mariaConceptId,
          u.mariaChapterId,
          u.mariaSubjectId,
          u.role,
          u.id
        );
      }
      await maria.query(
        `INSERT INTO question_units (
           written_by, curriculum_type, subscriber, raw_statement, raw_choice_statement,
           raw_note_statement, subject_type, release_year, release_month,
           q_point, q_order, apply_type, answer, answer_html, is_on, updated_at,
           concept_id, chapter_id, subject_id, unit_role, source_key
         ) VALUES ${placeholders}
         ON DUPLICATE KEY UPDATE
           curriculum_type = VALUES(curriculum_type),
           subscriber = VALUES(subscriber),
           raw_statement = VALUES(raw_statement),
           raw_note_statement = VALUES(raw_note_statement),
           q_order = VALUES(q_order),
           answer = VALUES(answer),
           answer_html = VALUES(answer_html),
           is_on = 1,
           updated_at = NOW(),
           concept_id = VALUES(concept_id),
           chapter_id = VALUES(chapter_id),
           subject_id = VALUES(subject_id),
           unit_role = VALUES(unit_role)`,
        params
      );
    }

    // Fetch all MariaDB question_units.id for our source_keys in one query
    const [quIdRows] = await maria.query<RowDataPacket[]>(
      `SELECT id, source_key FROM question_units WHERE source_key LIKE 'SD-%'`
    );
    const mariaQuIdByKey = new Map(quIdRows.map((r) => [String(r.source_key), Number(r.id)]));
    if (mariaQuIdByKey.size < preparedUnits.length) {
      throw new Error(
        `Expected at least ${preparedUnits.length} MariaDB question_units for SD-*, found ${mariaQuIdByKey.size}`
      );
    }
    console.log(`[B/C] MariaDB question_units upserted (mapped ${mariaQuIdByKey.size} IDs, elapsed=${Date.now() - t0}ms)`);

    // Upsert MariaDB legacy join tables for 100% backward compatibility
    const exampleUnits = preparedUnits.filter((u) => u.role === "concept_example");
    for (const batch of chunk(exampleUnits, 200)) {
      const vals = batch.map(() => "(?, ?, ?, 1, NOW())").join(", ");
      const params: Array<string | number> = [];
      for (const u of batch) params.push(u.mariaConceptId!, mariaQuIdByKey.get(u.id)!, WRITER_TAG);
      await maria.query(
        `INSERT INTO math_concept_question_units (concept_id, question_unit_id, written_by, is_on, updated_at)
         VALUES ${vals}
         ON DUPLICATE KEY UPDATE is_on = 1, updated_at = NOW()`,
        params
      );

      const qcpVals = batch.map(() => "(?, ?, 1)").join(", ");
      const qcpParams: number[] = [];
      for (const u of batch) qcpParams.push(mariaQuIdByKey.get(u.id)!, u.mariaConceptId!);
      await maria.query(
        `INSERT INTO question_concept_pair (question_unit_id, concept_id, is_on)
         VALUES ${qcpVals}
         ON DUPLICATE KEY UPDATE concept_id = VALUES(concept_id), is_on = 1`,
        qcpParams
      );
    }

    for (const batch of chunk(preparedUnits, 200)) {
      const vals = batch.map(() => "(?, ?, ?, 1, NOW())").join(", ");
      const params: Array<string | number> = [];
      for (const u of batch) params.push(u.mariaChapterId, mariaQuIdByKey.get(u.id)!, WRITER_TAG);
      await maria.query(
        `INSERT INTO math_chapter_question_units (chapter_id, question_unit_id, written_by, is_on, updated_at)
         VALUES ${vals}
         ON DUPLICATE KEY UPDATE is_on = 1, updated_at = NOW()`,
        params
      );
    }
    console.log(`[B/C] MariaDB join tables upserted (elapsed=${Date.now() - t0}ms)`);

    // ------------------------------------------------------------------------
    // Upsert PG kg.problems (3,989 rows in batches of 100)
    // ------------------------------------------------------------------------
    const pgProblemIdByExternal = new Map<string, number>();
    for (const batch of chunk(preparedUnits, 100)) {
      const res = await pgClient.query<{ id: string; external_id: string }>(
        `INSERT INTO kg.problems (
           external_id, legacy_question_unit_id, school_level, source_book,
           section_type, section_label, question_format, grade, problem_num,
           problem_md, key_point, answer_md, solution_md,
           problem_html, key_point_html, answer_html, solution_html,
           meta, is_active, updated_at
         )
         SELECT
           v.external_id, v.legacy_qu_id, 'high', v.source_book,
           v.section_type, v.section_label, '서술형/단답형', v.grade, v.problem_num,
           v.problem_md, v.key_point, $1::text, v.solution_md,
           v.problem_html, v.key_point_html, $2::text, v.solution_html,
           v.meta::jsonb, true, now()
         FROM UNNEST(
           $3::text[], $4::bigint[], $5::text[],
           $6::text[], $7::text[], $8::text[], $9::int[],
           $10::text[], $11::text[], $12::text[],
           $13::text[], $14::text[], $15::text[], $16::text[]
         ) AS v(
           external_id, legacy_qu_id, source_book,
           section_type, section_label, grade, problem_num,
           problem_md, key_point, solution_md,
           problem_html, key_point_html, solution_html, meta
         )
         ON CONFLICT (external_id) DO UPDATE SET
           legacy_question_unit_id = EXCLUDED.legacy_question_unit_id,
           school_level = EXCLUDED.school_level,
           source_book = EXCLUDED.source_book,
           section_type = EXCLUDED.section_type,
           section_label = EXCLUDED.section_label,
           grade = EXCLUDED.grade,
           problem_num = EXCLUDED.problem_num,
           problem_md = EXCLUDED.problem_md,
           key_point = EXCLUDED.key_point,
           answer_md = EXCLUDED.answer_md,
           solution_md = EXCLUDED.solution_md,
           problem_html = EXCLUDED.problem_html,
           key_point_html = EXCLUDED.key_point_html,
           answer_html = EXCLUDED.answer_html,
           solution_html = EXCLUDED.solution_html,
           meta = EXCLUDED.meta,
           is_active = true,
           updated_at = now()
         RETURNING id, external_id`,
        [
          ANSWER_PLAIN,
          ANSWER_HTML,
          batch.map((u) => u.id),
          batch.map((u) => mariaQuIdByKey.get(u.id)!),
          batch.map((u) => u.sourceBook),
          batch.map((u) => u.role),
          batch.map((u) => u.sectionLabel),
          batch.map((u) => u.pgGrade),
          batch.map((u) => u.problemNum),
          batch.map((u) => u.problemMd),
          batch.map((u) => u.keyPointMd),
          batch.map((u) => u.solutionMd),
          batch.map((u) => u.problemHtml),
          batch.map((u) => u.keyPointHtml),
          batch.map((u) => u.solutionHtml),
          batch.map((u) => u.metaJson),
        ]
      );
      for (const r of res.rows) pgProblemIdByExternal.set(r.external_id, Number(r.id));
    }
    console.log(`[B/C] PG kg.problems upserted (${pgProblemIdByExternal.size} rows, elapsed=${Date.now() - t0}ms)`);

    // Upsert PG kg.problem_concept_edges (Path 1: 2,314 examples)
    // First deactivate any stale primary edge if target concept changed on re-run
    // 사람이 연결을 고친 문제는 건너뛴다(옮긴 예제가 옛 개념에 다시 붙지 않게)
    const allProblemIds = [...pgProblemIdByExternal.values()];
    const conceptEdited = await handEditedProblems(pgClient, "concept", allProblemIds);
    const linkedExamples = exampleUnits.filter((u) => !conceptEdited.has(String(pgProblemIdByExternal.get(u.id))));
    for (const batch of chunk(linkedExamples, 200)) {
      const pIds = batch.map((u) => pgProblemIdByExternal.get(u.id)!);
      const cIds = batch.map((u) => u.pgConceptId!);
      const orders = batch.map((u) => u.problemNum);

      await pgClient.query(
        `UPDATE kg.problem_concept_edges AS e
         SET is_active = false, superseded_at = now(), updated_at = now()
         FROM UNNEST($1::bigint[], $2::bigint[]) AS v(problem_id, concept_id)
         WHERE e.problem_id = v.problem_id
           AND e.is_primary = true
           AND e.is_active = true
           AND e.concept_id <> v.concept_id`,
        [pIds, cIds]
      );

      await pgClient.query(
        `INSERT INTO kg.problem_concept_edges (
           problem_id, concept_id, is_primary, relation_kind, display_order,
           judged_by, source, is_active, updated_at
         )
         SELECT v.problem_id, v.concept_id, true, 'primary_concept', v.display_order,
                $4::text, $5::text, true, now()
         FROM UNNEST($1::bigint[], $2::bigint[], $3::int[]) AS v(problem_id, concept_id, display_order)
         ON CONFLICT (problem_id, concept_id) WHERE is_active DO UPDATE SET
           is_primary = true,
           relation_kind = 'primary_concept',
           display_order = EXCLUDED.display_order,
           judged_by = EXCLUDED.judged_by,
           updated_at = now()`,
        [pIds, cIds, orders, WRITER_TAG, SOURCE_TAG]
      );
    }
    console.log(`[B] PG kg.problem_concept_edges upserted (${linkedExamples.length} Path 1 edges, ${exampleUnits.length - linkedExamples.length} hand-edited skipped, elapsed=${Date.now() - t0}ms)`);

    // Upsert PG kg.problem_unit_edges (Path 2: 1,675 problems -> L4 chapter_problem + L3 subject_problem)
    const problemUnits = preparedUnits.filter((u) => u.role === "chapter_problem");
    const unitEdges: Array<{
      problemId: number;
      unitId: string;
      relationKind: "chapter_problem" | "subject_problem";
      displayOrder: number;
    }> = [];
    for (const u of problemUnits) {
      const pid = pgProblemIdByExternal.get(u.id)!;
      unitEdges.push({
        problemId: pid,
        unitId: u.unitId,
        relationKind: "chapter_problem",
        displayOrder: u.problemNum,
      });
      if (u.subjectNodeId) {
        unitEdges.push({
          problemId: pid,
          unitId: u.subjectNodeId,
          relationKind: "subject_problem",
          displayOrder: u.problemNum,
        });
      }
    }

    const unitEdited = await handEditedProblems(pgClient, "unit", allProblemIds);
    const linkedUnitEdges = unitEdges.filter((e) => !unitEdited.has(String(e.problemId)));
    for (const batch of chunk(linkedUnitEdges, 200)) {
      await pgClient.query(
        `INSERT INTO kg.problem_unit_edges (
           problem_id, unit_id, relation_kind, display_order,
           judged_by, source, is_active, updated_at
         )
         SELECT v.problem_id, v.unit_id, v.relation_kind, v.display_order,
                $5::text, $6::text, true, now()
         FROM UNNEST($1::bigint[], $2::text[], $3::text[], $4::int[]) AS v(problem_id, unit_id, relation_kind, display_order)
         ON CONFLICT (problem_id, unit_id, relation_kind) WHERE is_active DO UPDATE SET
           display_order = EXCLUDED.display_order,
           judged_by = EXCLUDED.judged_by,
           updated_at = now()`,
        [
          batch.map((e) => e.problemId),
          batch.map((e) => e.unitId),
          batch.map((e) => e.relationKind),
          batch.map((e) => e.displayOrder),
          WRITER_TAG,
          SOURCE_TAG,
        ]
      );
    }
    console.log(`[C] PG kg.problem_unit_edges upserted (${linkedUnitEdges.length} Path 2 edges, ${unitEdges.length - linkedUnitEdges.length} hand-edited skipped, elapsed=${Date.now() - t0}ms)`);

    // Verification counts before commit/rollback
    const [mVerify] = await maria.query<RowDataPacket[]>(`
      SELECT
        SUM(CASE WHEN unit_role = 'concept_example' AND source_key LIKE 'SD-%' THEN 1 ELSE 0 END) AS sd_examples,
        SUM(CASE WHEN unit_role = 'chapter_problem' AND source_key LIKE 'SD-%' THEN 1 ELSE 0 END) AS sd_problems,
        COUNT(*) AS total_question_units
      FROM question_units
    `);
    const pgVerify = await pgClient.query(`
      SELECT
        COUNT(*) FILTER (WHERE school_level = 'high' AND section_type = 'concept_example')::int AS high_examples,
        COUNT(*) FILTER (WHERE school_level = 'high' AND section_type = 'chapter_problem')::int AS high_problems,
        COUNT(*)::int AS total_problems,
        (SELECT COUNT(*)::int FROM kg.v_hierarchy1_concept_problems WHERE school_level = 'high') AS v_h1_high,
        (SELECT COUNT(*)::int FROM kg.v_hierarchy2_unit_problems WHERE school_level = 'high') AS v_h2_high
      FROM kg.problems
    `);
    console.log("[verify] MariaDB:", mVerify[0]);
    console.log("[verify] PG:", pgVerify.rows[0]);

    if (WRITE) {
      await pgClient.query(
        `INSERT INTO kg.work_log (category, action, summary, item_count, book_stem, detail, actor)
         VALUES ('problem', 'migrate', $1, $2, '수학독본_통합본', $3::jsonb, 'system')`,
        [
          `수학독본_통합본 적재: 개념 ${conceptUpdates.length}건 병합(${htmlData.concepts.length}절), 예제 ${exampleUnits.length}건(Path 1), 문제 ${problemUnits.length}건(Path 2)`,
          htmlData.concepts.length + preparedUnits.length,
          JSON.stringify({
            script: "db-import-suhak-dokbon",
            conceptsAppendedSubsections: htmlData.concepts.length,
            conceptsUpdatedTargets: conceptUpdates.length,
            examplesPath1: exampleUnits.length,
            problemsPath2: problemUnits.length,
            mariaVerify: mVerify[0],
            pgVerify: pgVerify.rows[0],
            elapsedMs: Date.now() - t0,
          }),
        ]
      );
      await maria.commit();
      await pgClient.query("COMMIT");
      await refreshKgCache();
      console.log(`COMMITTED both MariaDB and PostgreSQL in ${Date.now() - t0}ms.`);
    } else {
      await maria.rollback();
      await pgClient.query("ROLLBACK");
      console.log(`DRY RUN complete — ROLLED BACK both MariaDB and PostgreSQL in ${Date.now() - t0}ms.`);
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
