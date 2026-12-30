import { withReadOnly } from "../graphDb.ts";
import { conceptStatementView, stripHtml } from "./legacyDb.ts";
import { orderConcepts } from "../planner/plan.ts";
import { FIRST_SOURCE_ID } from "../textbookSource.ts";
import {
  BASIC_SUBJECTS,
  BASIC_SUBJECT_BY_ID,
  EXTRA_CHAPTER_NAME,
  EXTRA_CHAPTER_ORDER,
  HIGH_SUBJECTS,
  HIGH_SUBJECT_BY_ID,
  ONTOLOGY_ROOT,
  TRACK_META,
  getSectionLabel,
  makeExtraUnitId,
  parseExtraUnitId,
  truncateStatementPreview,
  type ChapterQuestionsResponse,
  type OntologyChapterDTO,
  type OntologyConceptDTO,
  type OntologyProblemDTO,
  type OntologySearchItem,
  type OntologySubjectDTO,
  type OntologyTrackDTO,
  type OntologyTrackId,
  type OntologyTreeResponse,
} from "../mathOntology.ts";

// Shown concepts: original MariaDB concepts (source_id > 0) or textbook QA concepts (<= -200001).
// Excludes absorbed/merged duplicates (-original_id) and essay concepts (-100001..-200000).
export function shownConceptSql(alias: "" | "mc." = "mc."): string {
  return `(${alias}source_id > 0 OR ${alias}source_id <= ${FIRST_SOURCE_ID})`;
}

// CRITICAL High-School Exclusion Rule for 기본 과정 (basic track):
// Excludes any concept marked HIGHSCHOOL or having any active edge to high-school/essay units.
export function basicConceptExclusionSql(alias: "" | "mc." = "mc."): string {
  return `(COALESCE(${alias}school_type, '') <> 'HIGHSCHOOL'
    AND NOT EXISTS (
      SELECT 1
        FROM kg.concept_unit_edges hce
       WHERE hce.concept_id = ${alias}id
         AND hce.is_active = true
         AND (
           hce.unit_id LIKE 'L3-HIGH-%'
           OR hce.unit_id LIKE 'L4-H%'
           OR hce.unit_id LIKE 'L4-ESSAY-%'
         )
    ))`;
}

// Pure row types for tree assembly (also used in unit tests)
export type RawBasicChapterRow = {
  subject_id: string;
  chapter_id: string;
  chapter_name: string;
  grade: number | null;
  ord: number;
};

export type RawHighChapterRow = {
  subject_id: string;
  chapter_id: string;
  chapter_name: string;
  ord: number;
};

export type RawCountRow = {
  key: string;
  n: number;
};

export type RawConceptRow = {
  id: number;
  source_id: number;
  title: string | null;
  statement: string | null;
  html_statement: string | null;
  img_path: string | null;
  concept_type: string | null;
  school_type: string | null;
  example_count: number;
};

export type RawProblemRow = {
  id: number;
  external_id: string;
  legacy_question_unit_id: number | null;
  source_book: string;
  section_type: string;
  section_label: string | null;
  question_format: string;
  grade: string | null;
  high_school_link: string | null;
  exam_tag: string | null;
  problem_num: number | null;
  relation_kind: string;
  is_primary: boolean;
  display_order: number;
  problem_html: string;
  key_point_html: string | null;
  hint_html: string | null;
  answer_html: string;
  solution_html: string;
};

export function normalizeConceptRow(row: RawConceptRow, unitId: string): OntologyConceptDTO {
  const { statementHtml } = conceptStatementView(row.statement, row.html_statement, row.img_path);
  const plain = stripHtml(statementHtml || row.statement || row.html_statement);
  return {
    id: Number(row.id),
    sourceId: Number(row.source_id),
    title: stripHtml(row.title) || `개념 #${row.source_id}`,
    statementHtml,
    statementPreview: truncateStatementPreview(plain, 220),
    conceptType: row.concept_type ?? null,
    schoolType: row.school_type ?? null,
    exampleCount: Number(row.example_count ?? 0),
    unitId,
  };
}

export function normalizeProblemRow(row: RawProblemRow): OntologyProblemDTO {
  return {
    id: Number(row.id),
    externalId: row.external_id,
    legacyQuestionUnitId: row.legacy_question_unit_id == null ? null : Number(row.legacy_question_unit_id),
    sourceBook: row.source_book,
    sectionType: row.section_type,
    sectionLabel: getSectionLabel(row.section_type, row.section_label),
    questionFormat: row.question_format,
    grade: row.grade ?? null,
    highSchoolLink: row.high_school_link ?? null,
    examTag: row.exam_tag ?? null,
    problemNum: row.problem_num == null ? null : Number(row.problem_num),
    relationKind: row.relation_kind,
    isPrimary: Boolean(row.is_primary),
    displayOrder: Number(row.display_order ?? 0),
    problemHtml: row.problem_html ?? "",
    keyPointHtml: row.key_point_html ?? null,
    hintHtml: row.hint_html ?? null,
    answerHtml: row.answer_html ?? "",
    solutionHtml: row.solution_html ?? "",
  };
}

export function normalizeProblemDto(p: OntologyProblemDTO): OntologyProblemDTO {
  return {
    ...p,
    sectionLabel: getSectionLabel(p.sectionType, p.sectionLabel),
  };
}

export function buildMathOntologyTree(input: {
  basicChapters: RawBasicChapterRow[];
  highChapters: RawHighChapterRow[];
  basicConceptCounts: RawCountRow[];
  basicProblemCounts: RawCountRow[];
  extraConceptCounts: RawCountRow[];
  extraProblemCounts: RawCountRow[];
  highConceptCounts: RawCountRow[];
  highProblemCounts: RawCountRow[];
  distinctBasicConcepts?: number;
  distinctHighConcepts?: number;
}): OntologyTreeResponse {
  const toMap = (rows: RawCountRow[]) => new Map(rows.map((r) => [r.key, Number(r.n ?? 0)]));
  const basicConceptMap = toMap(input.basicConceptCounts);
  const basicProblemMap = toMap(input.basicProblemCounts);
  const extraConceptMap = toMap(input.extraConceptCounts);
  const extraProblemMap = toMap(input.extraProblemCounts);
  const highConceptMap = toMap(input.highConceptCounts);
  const highProblemMap = toMap(input.highProblemCounts);

  const basicBySubject = new Map<string, RawBasicChapterRow[]>();
  for (const row of input.basicChapters) {
    const list = basicBySubject.get(row.subject_id) ?? [];
    list.push(row);
    basicBySubject.set(row.subject_id, list);
  }

  const basicSubjectDTOs: OntologySubjectDTO[] = BASIC_SUBJECTS.map((subj) => {
    const rawChapters = [...(basicBySubject.get(subj.id) ?? [])].sort((a, b) => {
      const ga = a.grade ?? 99;
      const gb = b.grade ?? 99;
      if (ga !== gb) return ga - gb;
      if (a.ord !== b.ord) return a.ord - b.ord;
      return a.chapter_id.localeCompare(b.chapter_id);
    });

    const chapters: OntologyChapterDTO[] = rawChapters.map((ch) => ({
      id: ch.chapter_id,
      unitId: ch.chapter_id,
      name: ch.chapter_name,
      grade: ch.grade,
      order: ch.ord,
      trackId: "basic",
      subjectId: subj.id,
      conceptCount: basicConceptMap.get(ch.chapter_id) ?? 0,
      chapterProblemCount: basicProblemMap.get(ch.chapter_id) ?? 0,
    }));

    const extraConcepts = extraConceptMap.get(subj.id) ?? 0;
    const extraProblems = extraProblemMap.get(subj.id) ?? 0;
    if (extraConcepts > 0 || extraProblems > 0) {
      const extraId = makeExtraUnitId(subj.id);
      chapters.push({
        id: extraId,
        unitId: extraId,
        name: EXTRA_CHAPTER_NAME,
        grade: null,
        order: EXTRA_CHAPTER_ORDER,
        trackId: "basic",
        subjectId: subj.id,
        conceptCount: extraConcepts,
        chapterProblemCount: extraProblems,
        isExtra: true,
      });
    }

    const conceptCount = chapters.reduce((acc, ch) => acc + ch.conceptCount, 0);
    const chapterProblemCount = chapters.reduce((acc, ch) => acc + ch.chapterProblemCount, 0);

    return {
      id: subj.id,
      name: subj.name,
      order: subj.order,
      trackId: "basic",
      chapterCount: chapters.length,
      conceptCount,
      chapterProblemCount,
      chapters,
    };
  });

  const highBySubject = new Map<string, RawHighChapterRow[]>();
  for (const row of input.highChapters) {
    const list = highBySubject.get(row.subject_id) ?? [];
    list.push(row);
    highBySubject.set(row.subject_id, list);
  }

  const highSubjectDTOs: OntologySubjectDTO[] = HIGH_SUBJECTS.map((subj) => {
    const rawChapters = [...(highBySubject.get(subj.id) ?? [])].sort((a, b) => {
      if (a.ord !== b.ord) return a.ord - b.ord;
      return a.chapter_id.localeCompare(b.chapter_id);
    });

    const chapters: OntologyChapterDTO[] = rawChapters.map((ch) => ({
      id: ch.chapter_id,
      unitId: ch.chapter_id,
      name: ch.chapter_name,
      grade: null,
      order: ch.ord,
      trackId: "high",
      subjectId: subj.id,
      conceptCount: highConceptMap.get(ch.chapter_id) ?? 0,
      chapterProblemCount: highProblemMap.get(ch.chapter_id) ?? 0,
    }));

    const conceptCount = chapters.reduce((acc, ch) => acc + ch.conceptCount, 0);
    const chapterProblemCount = chapters.reduce((acc, ch) => acc + ch.chapterProblemCount, 0);

    return {
      id: subj.id,
      name: subj.name,
      order: subj.order,
      trackId: "high",
      chapterCount: chapters.length,
      conceptCount,
      chapterProblemCount,
      chapters,
    };
  });

  const tracks: OntologyTrackDTO[] = [
    {
      id: "basic",
      name: TRACK_META.basic.name,
      subtitle: TRACK_META.basic.subtitle,
      subjects: basicSubjectDTOs,
    },
    {
      id: "high",
      name: TRACK_META.high.name,
      subtitle: TRACK_META.high.subtitle,
      subjects: highSubjectDTOs,
    },
  ];

  const basicChaptersTotal = basicSubjectDTOs.reduce((acc, s) => acc + s.chapterCount, 0);
  const basicConceptsSum = basicSubjectDTOs.reduce((acc, s) => acc + s.conceptCount, 0);
  const highChaptersTotal = highSubjectDTOs.reduce((acc, s) => acc + s.chapterCount, 0);
  const highConceptsSum = highSubjectDTOs.reduce((acc, s) => acc + s.conceptCount, 0);

  return {
    root: { id: ONTOLOGY_ROOT.id, label: ONTOLOGY_ROOT.label },
    tracks,
    stats: {
      basicSubjects: basicSubjectDTOs.length,
      basicChapters: basicChaptersTotal,
      basicConcepts: input.distinctBasicConcepts ?? basicConceptsSum,
      highSubjects: highSubjectDTOs.length,
      highChapters: highChaptersTotal,
      highConcepts: input.distinctHighConcepts ?? highConceptsSum,
    },
  };
}

type KgTableFlags = {
  mc: boolean;
  cue: boolean;
  prob: boolean;
  pce: boolean;
  pue: boolean;
};

let cachedTableFlags: KgTableFlags | null = null;

async function getKgTableFlags(
  c: { query: <T>(sql: string) => Promise<{ rows: T[] }> }
): Promise<KgTableFlags> {
  if (cachedTableFlags) return cachedTableFlags;
  const row = (
    await c.query<KgTableFlags>(`
      SELECT to_regclass('kg.math_concepts') IS NOT NULL AS mc,
             to_regclass('kg.concept_unit_edges') IS NOT NULL AS cue,
             to_regclass('kg.problems') IS NOT NULL AS prob,
             to_regclass('kg.problem_concept_edges') IS NOT NULL AS pce,
             to_regclass('kg.problem_unit_edges') IS NOT NULL AS pue
    `)
  ).rows[0];
  // Cache once all core tables exist so we don't pay a remote RTT per request.
  if (row && row.mc && row.cue && row.prob && row.pce && row.pue) {
    cachedTableFlags = row;
  }
  return row ?? { mc: false, cue: false, prob: false, pce: false, pue: false };
}

export async function getMathOntologyTree(): Promise<OntologyTreeResponse> {
  const basicIds = BASIC_SUBJECTS.map((s) => s.id);
  const highIds = HIGH_SUBJECTS.map((s) => s.id);

  return withReadOnly(async (c) => {
    const reg = await getKgTableFlags(c);

    const hasConcepts = reg.mc && reg.cue;
    const hasProblems = reg.prob && reg.pue;

    const conceptCtes = hasConcepts
      ? `
        basic_concept_counts AS (
          SELECT ce.unit_id AS key, COUNT(DISTINCT mc.id)::int AS n
            FROM kg.concept_unit_edges ce
            JOIN kg.math_concepts mc ON mc.id = ce.concept_id
           WHERE ce.is_active = true
             AND ce.unit_id LIKE 'L3-MID%'
             AND ${shownConceptSql("mc.")}
             AND ${basicConceptExclusionSql("mc.")}
           GROUP BY ce.unit_id
        ),
        extra_concept_counts AS (
          SELECT ce.unit_id AS key, COUNT(DISTINCT mc.id)::int AS n
            FROM kg.concept_unit_edges ce
            JOIN kg.math_concepts mc ON mc.id = ce.concept_id
           WHERE ce.is_active = true
             AND ce.unit_id = ANY($1::text[])
             AND ${shownConceptSql("mc.")}
             AND ${basicConceptExclusionSql("mc.")}
             AND NOT EXISTS (
               SELECT 1
                 FROM kg.concept_unit_edges mce
                WHERE mce.concept_id = mc.id
                  AND mce.is_active = true
                  AND mce.unit_id LIKE 'L3-MID%'
             )
           GROUP BY ce.unit_id
        ),
        high_concept_counts AS (
          SELECT ce.unit_id AS key, COUNT(DISTINCT mc.id)::int AS n
            FROM kg.concept_unit_edges ce
            JOIN kg.math_concepts mc ON mc.id = ce.concept_id
           WHERE ce.is_active = true
             AND ce.unit_id LIKE 'L4-H%'
             AND ${shownConceptSql("mc.")}
           GROUP BY ce.unit_id
        ),
        distinct_basic_concepts AS (
          SELECT COUNT(DISTINCT mc.id)::int AS n
            FROM kg.concept_unit_edges ce
            JOIN kg.math_concepts mc ON mc.id = ce.concept_id
           WHERE ce.is_active = true
             AND (ce.unit_id LIKE 'L3-MID%' OR ce.unit_id = ANY($1::text[]))
             AND ${shownConceptSql("mc.")}
             AND ${basicConceptExclusionSql("mc.")}
        ),
        distinct_high_concepts AS (
          SELECT COUNT(DISTINCT mc.id)::int AS n
            FROM kg.concept_unit_edges ce
            JOIN kg.math_concepts mc ON mc.id = ce.concept_id
           WHERE ce.is_active = true
             AND ce.unit_id LIKE 'L4-H%'
             AND ${shownConceptSql("mc.")}
        ),`
      : `
        basic_concept_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false),
        extra_concept_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false),
        high_concept_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false),
        distinct_basic_concepts AS (SELECT 0::int AS n),
        distinct_high_concepts AS (SELECT 0::int AS n),`;

    const problemCtes = hasProblems
      ? `
        basic_problem_counts AS (
          SELECT pue.unit_id AS key, COUNT(DISTINCT p.id)::int AS n
            FROM kg.problem_unit_edges pue
            JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
           WHERE pue.is_active = true
             AND pue.unit_id LIKE 'L3-MID%'
           GROUP BY pue.unit_id
        ),
        extra_problem_counts AS (
          SELECT pue.unit_id AS key, COUNT(DISTINCT p.id)::int AS n
            FROM kg.problem_unit_edges pue
            JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
           WHERE pue.is_active = true
             AND pue.unit_id = ANY($1::text[])
             AND NOT EXISTS (
               SELECT 1
                 FROM kg.problem_unit_edges mpue
                WHERE mpue.problem_id = pue.problem_id
                  AND mpue.is_active = true
                  AND mpue.unit_id LIKE 'L3-MID%'
             )
           GROUP BY pue.unit_id
        ),
        high_problem_counts AS (
          SELECT pue.unit_id AS key, COUNT(DISTINCT p.id)::int AS n
            FROM kg.problem_unit_edges pue
            JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
           WHERE pue.is_active = true
             AND pue.unit_id LIKE 'L4-H%'
           GROUP BY pue.unit_id
        )`
      : `
        basic_problem_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false),
        extra_problem_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false),
        high_problem_counts AS (SELECT NULL::text AS key, 0::int AS n WHERE false)`;

    // Consolidated single-roundtrip CTE query for the entire ontology tree
    const row = (
      await c.query<{
        basic_chapters: RawBasicChapterRow[];
        high_chapters: RawHighChapterRow[];
        basic_concept_counts: RawCountRow[];
        extra_concept_counts: RawCountRow[];
        high_concept_counts: RawCountRow[];
        distinct_basic_concepts: number;
        distinct_high_concepts: number;
        basic_problem_counts: RawCountRow[];
        extra_problem_counts: RawCountRow[];
        high_problem_counts: RawCountRow[];
      }>(
        `WITH
         basic_chapters AS (
           SELECT e1.src AS subject_id,
                  n.id AS chapter_id,
                  COALESCE(n.props->>'name', n.id) AS chapter_name,
                  CASE WHEN n.props->>'grade' ~ '^[0-9]+$' THEN (n.props->>'grade')::int END AS grade,
                  COALESCE((n.props->>'order')::int, 0) AS ord
             FROM kg.edges e1
             JOIN kg.edges e2 ON e2.src = e1.dst AND e2.type = 'HAS_CHILD'
             JOIN kg.nodes n ON n.id = e2.dst
            WHERE e1.type = 'HAS_CHILD'
              AND e1.src = ANY($1::text[])
              AND e1.dst LIKE 'L2-%-PRE'
              AND n.type = 'level'
              AND n.id LIKE 'L3-MID%'
            ORDER BY (n.props->>'grade')::int ASC NULLS LAST,
                     COALESCE((n.props->>'order')::int, 0) ASC,
                     n.id ASC
         ),
         high_chapters AS (
           SELECT e.src AS subject_id,
                  n.id AS chapter_id,
                  COALESCE(n.props->>'name', n.id) AS chapter_name,
                  COALESCE((n.props->>'order')::int, 0) AS ord
             FROM kg.edges e
             JOIN kg.nodes n ON n.id = e.dst
            WHERE e.type = 'HAS_CHILD'
              AND e.src = ANY($2::text[])
              AND n.type = 'level'
              AND n.id LIKE 'L4-H%'
            ORDER BY COALESCE((n.props->>'order')::int, 0) ASC,
                     n.id ASC
         ),
         ${conceptCtes}
         ${problemCtes}
         SELECT
           COALESCE((SELECT json_agg(row_to_json(basic_chapters)) FROM basic_chapters), '[]'::json) AS basic_chapters,
           COALESCE((SELECT json_agg(row_to_json(high_chapters)) FROM high_chapters), '[]'::json) AS high_chapters,
           COALESCE((SELECT json_agg(row_to_json(basic_concept_counts)) FROM basic_concept_counts), '[]'::json) AS basic_concept_counts,
           COALESCE((SELECT json_agg(row_to_json(extra_concept_counts)) FROM extra_concept_counts), '[]'::json) AS extra_concept_counts,
           COALESCE((SELECT json_agg(row_to_json(high_concept_counts)) FROM high_concept_counts), '[]'::json) AS high_concept_counts,
           COALESCE((SELECT n FROM distinct_basic_concepts LIMIT 1), 0)::int AS distinct_basic_concepts,
           COALESCE((SELECT n FROM distinct_high_concepts LIMIT 1), 0)::int AS distinct_high_concepts,
           COALESCE((SELECT json_agg(row_to_json(basic_problem_counts)) FROM basic_problem_counts), '[]'::json) AS basic_problem_counts,
           COALESCE((SELECT json_agg(row_to_json(extra_problem_counts)) FROM extra_problem_counts), '[]'::json) AS extra_problem_counts,
           COALESCE((SELECT json_agg(row_to_json(high_problem_counts)) FROM high_problem_counts), '[]'::json) AS high_problem_counts`,
        [basicIds, highIds]
      )
    ).rows[0];

    return buildMathOntologyTree({
      basicChapters: row.basic_chapters ?? [],
      highChapters: row.high_chapters ?? [],
      basicConceptCounts: row.basic_concept_counts ?? [],
      basicProblemCounts: row.basic_problem_counts ?? [],
      extraConceptCounts: row.extra_concept_counts ?? [],
      extraProblemCounts: row.extra_problem_counts ?? [],
      highConceptCounts: row.high_concept_counts ?? [],
      highProblemCounts: row.high_problem_counts ?? [],
      distinctBasicConcepts: row.distinct_basic_concepts ?? 0,
      distinctHighConcepts: row.distinct_high_concepts ?? 0,
    });
  });
}

export function buildChapterConceptsSql(
  unitId: string,
  track: OntologyTrackId,
  hasProblems: boolean
): { sql: string; params: unknown[] } | null {
  const exampleCountExpr = hasProblems
    ? `(SELECT COUNT(DISTINCT pce.problem_id)::int
          FROM kg.problem_concept_edges pce
          JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
         WHERE pce.concept_id = mc.id AND pce.is_active = true)`
    : `0`;

  const baseSelect = `
    SELECT mc.id::int AS id,
           mc.source_id,
           mc.title,
           mc.statement,
           mc.html_statement,
           mc.img_path,
           mc.concept_type,
           mc.school_type,
           ${exampleCountExpr} AS example_count
      FROM kg.concept_unit_edges ce
      JOIN kg.math_concepts mc ON mc.id = ce.concept_id
  `;

  if (track === "basic") {
    const extraSubjectId = parseExtraUnitId(unitId);
    if (extraSubjectId) {
      return {
        sql: `${baseSelect}
         WHERE ce.is_active = true
           AND ce.unit_id = $1
           AND ${shownConceptSql("mc.")}
           AND ${basicConceptExclusionSql("mc.")}
           AND NOT EXISTS (
             SELECT 1
               FROM kg.concept_unit_edges mce
              WHERE mce.concept_id = mc.id
                AND mce.is_active = true
                AND mce.unit_id LIKE 'L3-MID%'
           )
         ORDER BY ce.is_primary DESC, mc.id ASC`,
        params: [extraSubjectId],
      };
    }

    if (!unitId.startsWith("L3-MID")) {
      return null;
    }

    return {
      sql: `${baseSelect}
       WHERE ce.is_active = true
         AND ce.unit_id = $1
         AND ${shownConceptSql("mc.")}
         AND ${basicConceptExclusionSql("mc.")}
       ORDER BY ce.is_primary DESC, mc.id ASC`,
      params: [unitId],
    };
  }

  // track === "high"
  if (!unitId.startsWith("L4-H") && !unitId.startsWith("L3-HIGH-")) {
    return null;
  }

  return {
    sql: `${baseSelect}
     WHERE ce.is_active = true
       AND ce.unit_id = $1
       AND ${shownConceptSql("mc.")}
     ORDER BY ce.is_primary DESC, mc.id ASC`,
    params: [unitId],
  };
}

export async function getChapterConcepts(
  unitId: string,
  track: OntologyTrackId
): Promise<OntologyConceptDTO[]> {
  return withReadOnly(async (c) => {
    const reg = await getKgTableFlags(c);
    if (!reg.mc || !reg.cue) return [];

    const built = buildChapterConceptsSql(unitId, track, reg.prob && reg.pce);
    if (!built) return [];

    const rows = (await c.query<RawConceptRow>(built.sql, built.params)).rows;
    const seen = new Set<number>();
    const out: OntologyConceptDTO[] = [];
    for (const r of rows) {
      const id = Number(r.id);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(normalizeConceptRow(r, unitId));
    }
    return out;
  });
}

export type PrerequisiteEdge = { before: number; after: number };

// 주어진 개념끼리의 선수관계 (before = 먼저 배우는 개념)
async function getPrerequisitesAmong(ids: number[]): Promise<PrerequisiteEdge[]> {
  return withReadOnly(async (c) =>
    (
      await c.query<PrerequisiteEdge>(
        `SELECT src_concept_id::int AS before, dst_concept_id::int AS after FROM kg.concept_prerequisites
          WHERE src_concept_id = ANY($1::bigint[]) AND dst_concept_id = ANY($1::bigint[])`,
        [ids]
      )
    ).rows
  );
}

// 선수 개념을 먼저 놓는다. 선수관계 저장은 KG 캐시를 비우지 않으므로 캐시 밖에서 매번 부른다.
// 순서는 보조 정보라서 선수관계를 읽지 못해도 목록은 원래 순서로 돌려준다.
export async function sortByPrerequisites<T extends { id: number }>(
  concepts: T[],
  fetchEdges: (ids: number[]) => Promise<PrerequisiteEdge[]> = getPrerequisitesAmong
): Promise<T[]> {
  if (concepts.length < 2) return concepts;
  try {
    return orderConcepts(concepts, await fetchEdges(concepts.map((c) => c.id)));
  } catch (e) {
    console.warn(`선수관계를 읽지 못해 원래 순서로 보여 줍니다: ${e instanceof Error ? e.message : String(e)}`);
    return concepts;
  }
}

export function buildChapterProblemsWhereSql(unitId: string): { whereSql: string; params: unknown[] } {
  const extraSubjectId = parseExtraUnitId(unitId);
  if (extraSubjectId) {
    return {
      whereSql: `pue.is_active = true
        AND pue.unit_id = $1
        AND NOT EXISTS (
          SELECT 1
            FROM kg.problem_unit_edges mpue
           WHERE mpue.problem_id = pue.problem_id
             AND mpue.is_active = true
             AND mpue.unit_id LIKE 'L3-MID%'
        )`,
      params: [extraSubjectId],
    };
  }
  return {
    whereSql: `pue.is_active = true AND pue.unit_id = $1`,
    params: [unitId],
  };
}

export async function getChapterQuestionProblemIds(unitId: string): Promise<number[]> {
  return withReadOnly(async (c) => {
    const reg = await getKgTableFlags(c);
    if (!reg.prob || !reg.pue) return [];

    const { whereSql, params } = buildChapterProblemsWhereSql(unitId);
    const rows = (
      await c.query<{ id: number }>(
        `SELECT DISTINCT p.id::int AS id
           FROM kg.problem_unit_edges pue
           JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
          WHERE ${whereSql}
            AND p.legacy_question_unit_id IS NOT NULL
            AND p.legacy_question_unit_id > 0`,
        params
      )
    ).rows;
    return rows.map((r) => Number(r.id));
  });
}

export async function getChapterQuestions(
  unitId: string,
  syncedCount = 0
): Promise<ChapterQuestionsResponse | null> {
  return withReadOnly(async (c) => {
    const extraSubjectId = parseExtraUnitId(unitId);
    let meta: {
      unitId: string;
      unitName: string;
      trackId: OntologyTrackId;
      trackName: string;
      subjectId: string;
      subjectName: string;
      grade: number | null;
    } | null = null;

    if (extraSubjectId) {
      const subj = BASIC_SUBJECT_BY_ID.get(extraSubjectId)!;
      meta = {
        unitId,
        unitName: EXTRA_CHAPTER_NAME,
        trackId: "basic",
        trackName: TRACK_META.basic.name,
        subjectId: subj.id,
        subjectName: subj.name,
        grade: null,
      };
    } else if (unitId.startsWith("L3-MID")) {
      const row = (
        await c.query<{
          id: string;
          name: string;
          grade: number | null;
          subject_id: string | null;
        }>(
          `SELECT n.id,
                  COALESCE(n.props->>'name', n.id) AS name,
                  CASE WHEN n.props->>'grade' ~ '^[0-9]+$' THEN (n.props->>'grade')::int END AS grade,
                  (
                    SELECT e1.src
                      FROM kg.edges e2
                      JOIN kg.edges e1 ON e1.dst = e2.src AND e1.type = 'HAS_CHILD'
                     WHERE e2.dst = n.id
                       AND e2.type = 'HAS_CHILD'
                       AND e2.src LIKE 'L2-%-PRE'
                       AND e1.src LIKE 'L1-%'
                     LIMIT 1
                  ) AS subject_id
             FROM kg.nodes n
            WHERE n.id = $1 AND n.type = 'level'`,
          [unitId]
        )
      ).rows[0];
      if (!row) return null;
      const subj = row.subject_id ? BASIC_SUBJECT_BY_ID.get(row.subject_id) : undefined;
      meta = {
        unitId: row.id,
        unitName: row.name,
        trackId: "basic",
        trackName: TRACK_META.basic.name,
        subjectId: subj?.id ?? row.subject_id ?? "L1-NUM",
        subjectName: subj?.name ?? row.subject_id ?? "기본 과정",
        grade: row.grade,
      };
    } else if (unitId.startsWith("L4-H")) {
      const row = (
        await c.query<{
          id: string;
          name: string;
          subject_id: string | null;
        }>(
          `SELECT n.id,
                  COALESCE(n.props->>'name', n.id) AS name,
                  (
                    SELECT e.src
                      FROM kg.edges e
                     WHERE e.dst = n.id
                       AND e.type = 'HAS_CHILD'
                       AND e.src LIKE 'L3-HIGH-%'
                     LIMIT 1
                  ) AS subject_id
             FROM kg.nodes n
            WHERE n.id = $1 AND n.type = 'level'`,
          [unitId]
        )
      ).rows[0];
      if (!row) return null;
      const subj = row.subject_id ? HIGH_SUBJECT_BY_ID.get(row.subject_id) : undefined;
      meta = {
        unitId: row.id,
        unitName: row.name,
        trackId: "high",
        trackName: TRACK_META.high.name,
        subjectId: subj?.id ?? row.subject_id ?? "L3-HIGH-CM1",
        subjectName: subj?.name ?? row.subject_id ?? "고등학교 과정",
        grade: null,
      };
    } else {
      return null;
    }

    const reg = await getKgTableFlags(c);

    let problems: OntologyProblemDTO[] = [];
    if (reg.prob && reg.pue) {
      const { whereSql, params } = buildChapterProblemsWhereSql(unitId);
      const rows = (
        await c.query<RawProblemRow>(
          `WITH dedup AS (
             SELECT DISTINCT ON (p.id)
                    p.id::int AS id,
                    p.external_id,
                    p.legacy_question_unit_id::int AS legacy_question_unit_id,
                    p.source_book,
                    p.section_type,
                    p.section_label,
                    p.question_format,
                    p.grade,
                    p.high_school_link,
                    p.exam_tag,
                    p.problem_num,
                    pue.relation_kind,
                    true AS is_primary,
                    pue.display_order,
                    COALESCE(NULLIF(p.problem_html, ''), p.problem_md) AS problem_html,
                    COALESCE(NULLIF(p.key_point_html, ''), p.key_point) AS key_point_html,
                    COALESCE(NULLIF(p.hint_html, ''), p.hint) AS hint_html,
                    COALESCE(NULLIF(p.answer_html, ''), p.answer_md) AS answer_html,
                    COALESCE(NULLIF(p.solution_html, ''), p.solution_md) AS solution_html
               FROM kg.problem_unit_edges pue
               JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
              WHERE ${whereSql}
              ORDER BY p.id, pue.display_order ASC, pue.id ASC
           )
           SELECT *
             FROM dedup
            ORDER BY display_order ASC, problem_num ASC NULLS LAST, id ASC`,
          params
        )
      ).rows;
      problems = rows.map(normalizeProblemRow);
    }

    return {
      ...meta,
      total: problems.length,
      syncedCount,
      problems,
    };
  });
}

export type RawSearchRow = {
  concept_id: number;
  source_id: number;
  title: string | null;
  statement: string | null;
  html_statement: string | null;
  img_path: string | null;
  example_count: number;
  subject_id: string;
  chapter_id: string;
  chapter_name: string;
};

export function normalizeSearchRow(
  row: RawSearchRow,
  trackId: OntologyTrackId
): OntologySearchItem {
  const { statementHtml } = conceptStatementView(row.statement, row.html_statement, row.img_path);
  const plain = stripHtml(statementHtml || row.statement || row.html_statement);
  const subjectName =
    trackId === "basic"
      ? BASIC_SUBJECT_BY_ID.get(row.subject_id)?.name ?? row.subject_id
      : HIGH_SUBJECT_BY_ID.get(row.subject_id)?.name ?? row.subject_id;

  return {
    conceptId: Number(row.concept_id),
    sourceId: Number(row.source_id),
    title: stripHtml(row.title) || `개념 #${row.source_id}`,
    statementPreview: truncateStatementPreview(plain, 220),
    exampleCount: Number(row.example_count ?? 0),
    trackId,
    trackName: TRACK_META[trackId].name,
    subjectId: row.subject_id,
    subjectName,
    chapterId: row.chapter_id,
    chapterName: row.chapter_name,
  };
}

export function rankSearchItems(
  items: OntologySearchItem[],
  query: string,
  limit: number
): OntologySearchItem[] {
  const qLower = query.trim().toLowerCase();
  const exactSource = qLower.replace(/^#/, "");
  const score = (item: OntologySearchItem): number => {
    if (String(item.sourceId) === exactSource) return 0;
    const t = item.title.toLowerCase();
    if (t === qLower) return 1;
    if (t.startsWith(qLower)) return 2;
    if (t.includes(qLower)) return 3;
    return 4;
  };
  const sorted = [...items].sort((a, b) => {
    const sa = score(a);
    const sb = score(b);
    if (sa !== sb) return sa - sb;
    if (a.trackId !== b.trackId) return a.trackId === "basic" ? -1 : 1;
    return a.conceptId - b.conceptId;
  });
  const seen = new Set<string>();
  const out: OntologySearchItem[] = [];
  for (const item of sorted) {
    const k = `${item.trackId}:${item.conceptId}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export async function searchOntologyConcepts(
  query: string,
  track: OntologyTrackId | "all" = "all",
  limit = 30
): Promise<OntologySearchItem[]> {
  const q = query.trim();
  if (!q) return [];
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
  const like = `%${q}%`;
  const exact = q.replace(/^#/, "");
  const basicIds = BASIC_SUBJECTS.map((s) => s.id);
  const highIds = HIGH_SUBJECTS.map((s) => s.id);

  return withReadOnly(async (c) => {
    const reg = await getKgTableFlags(c);
    if (!reg.mc || !reg.cue) return [];

    const exampleCountExpr =
      reg.prob && reg.pce
        ? `(SELECT COUNT(DISTINCT pce.problem_id)::int
              FROM kg.problem_concept_edges pce
              JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
             WHERE pce.concept_id = mc.id AND pce.is_active = true)`
        : `0`;

    const results: OntologySearchItem[] = [];

    if (track === "basic" || track === "all") {
      const basicRows = (
        await c.query<RawSearchRow>(
          `SELECT mc.id::int AS concept_id,
                  mc.source_id,
                  mc.title,
                  mc.statement,
                  mc.html_statement,
                  mc.img_path,
                  ${exampleCountExpr} AS example_count,
                  COALESCE(mid_ch.subject_id, l1_ch.subject_id) AS subject_id,
                  COALESCE(mid_ch.chapter_id, l1_ch.subject_id || ':extra') AS chapter_id,
                  COALESCE(mid_ch.chapter_name, $5::text) AS chapter_name
             FROM kg.math_concepts mc
             LEFT JOIN LATERAL (
               SELECT ce.unit_id AS chapter_id,
                      COALESCE(n.props->>'name', ce.unit_id) AS chapter_name,
                      e1.src AS subject_id
                 FROM kg.concept_unit_edges ce
                 JOIN kg.nodes n ON n.id = ce.unit_id
                 JOIN kg.edges e2 ON e2.dst = n.id AND e2.type = 'HAS_CHILD' AND e2.src LIKE 'L2-%-PRE'
                 JOIN kg.edges e1 ON e1.dst = e2.src AND e1.type = 'HAS_CHILD' AND e1.src = ANY($3::text[])
                WHERE ce.concept_id = mc.id
                  AND ce.is_active = true
                  AND ce.unit_id LIKE 'L3-MID%'
                ORDER BY ce.is_primary DESC, ce.unit_id ASC
                LIMIT 1
             ) mid_ch ON true
             LEFT JOIN LATERAL (
               SELECT ce.unit_id AS subject_id
                 FROM kg.concept_unit_edges ce
                WHERE ce.concept_id = mc.id
                  AND ce.is_active = true
                  AND ce.unit_id = ANY($3::text[])
                ORDER BY ce.is_primary DESC, ce.unit_id ASC
                LIMIT 1
             ) l1_ch ON mid_ch.chapter_id IS NULL
            WHERE ${shownConceptSql("mc.")}
              AND ${basicConceptExclusionSql("mc.")}
              AND (mid_ch.chapter_id IS NOT NULL OR l1_ch.subject_id IS NOT NULL)
              AND (
                mc.title ILIKE $1
                OR mc.statement ILIKE $1
                OR mc.source_id::text = $2
              )
            ORDER BY (mc.source_id::text = $2) DESC,
                     (mc.title ILIKE $1) DESC,
                     mc.id ASC
            LIMIT $4`,
          [like, exact, basicIds, safeLimit, EXTRA_CHAPTER_NAME]
        )
      ).rows;

      for (const r of basicRows) {
        results.push(normalizeSearchRow(r, "basic"));
      }
    }

    if (track === "high" || track === "all") {
      const highRows = (
        await c.query<RawSearchRow>(
          `SELECT mc.id::int AS concept_id,
                  mc.source_id,
                  mc.title,
                  mc.statement,
                  mc.html_statement,
                  mc.img_path,
                  ${exampleCountExpr} AS example_count,
                  high_ch.subject_id,
                  high_ch.chapter_id,
                  high_ch.chapter_name
             FROM kg.math_concepts mc
             JOIN LATERAL (
               SELECT ce.unit_id AS chapter_id,
                      COALESCE(n.props->>'name', ce.unit_id) AS chapter_name,
                      e.src AS subject_id
                 FROM kg.concept_unit_edges ce
                 JOIN kg.nodes n ON n.id = ce.unit_id
                 JOIN kg.edges e ON e.dst = n.id AND e.type = 'HAS_CHILD' AND e.src = ANY($3::text[])
                WHERE ce.concept_id = mc.id
                  AND ce.is_active = true
                  AND ce.unit_id LIKE 'L4-H%'
                ORDER BY ce.is_primary DESC, ce.unit_id ASC
                LIMIT 1
             ) high_ch ON true
            WHERE ${shownConceptSql("mc.")}
              AND (
                mc.title ILIKE $1
                OR mc.statement ILIKE $1
                OR mc.source_id::text = $2
              )
            ORDER BY (mc.source_id::text = $2) DESC,
                     (mc.title ILIKE $1) DESC,
                     mc.id ASC
            LIMIT $4`,
          [like, exact, highIds, safeLimit]
        )
      ).rows;

      for (const r of highRows) {
        results.push(normalizeSearchRow(r, "high"));
      }
    }

    return rankSearchItems(results, q, safeLimit);
  });
}

export type OntologyConceptLocation = {
  concept: OntologyConceptDTO;
  trackId: OntologyTrackId;
  subjectId: string;
  subjectName: string;
  chapterUnitId: string;
  chapterName: string;
};

type RawLocationRow = RawConceptRow & {
  track_id: OntologyTrackId;
  subject_id: string;
  chapter_id: string;
  chapter_name: string;
};

// KG 개념 ID(kg.math_concepts.id)로 트리상의 위치(과정·과목·단원)와 개념 DTO 를 조회한다.
export async function getOntologyConceptLocation(
  conceptId: number
): Promise<OntologyConceptLocation | null> {
  if (!Number.isInteger(conceptId) || conceptId <= 0) return null;
  const basicIds = BASIC_SUBJECTS.map((s) => s.id);
  const highIds = HIGH_SUBJECTS.map((s) => s.id);

  return withReadOnly(async (c) => {
    const reg = await getKgTableFlags(c);
    if (!reg.mc || !reg.cue) return null;

    const exampleCountExpr =
      reg.prob && reg.pce
        ? `(SELECT COUNT(DISTINCT pce.problem_id)::int
              FROM kg.problem_concept_edges pce
              JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
             WHERE pce.concept_id = mc.id AND pce.is_active = true)`
        : `0`;

    // 1. 고등학교 과정(L4-H*) 우선 확인
    const highRow = (
      await c.query<RawLocationRow>(
        `SELECT 'high'::text AS track_id,
                mc.id::int AS id,
                mc.source_id,
                mc.title,
                mc.statement,
                mc.html_statement,
                mc.img_path,
                mc.concept_type,
                mc.school_type,
                ${exampleCountExpr} AS example_count,
                high_ch.subject_id,
                high_ch.chapter_id,
                high_ch.chapter_name
           FROM kg.math_concepts mc
           JOIN LATERAL (
             SELECT ce.unit_id AS chapter_id,
                    COALESCE(n.props->>'name', ce.unit_id) AS chapter_name,
                    e1.src AS subject_id
               FROM kg.concept_unit_edges ce
               JOIN kg.nodes n ON n.id = ce.unit_id
               JOIN kg.edges e1 ON e1.dst = n.id AND e1.type = 'HAS_CHILD' AND e1.src = ANY($2::text[])
              WHERE ce.concept_id = mc.id
                AND ce.is_active = true
                AND ce.unit_id LIKE 'L4-H%'
              ORDER BY ce.is_primary DESC, ce.unit_id ASC
              LIMIT 1
           ) high_ch ON true
          WHERE mc.id = $1
            AND ${shownConceptSql("mc.")}
          LIMIT 1`,
        [conceptId, highIds]
      )
    ).rows[0];

    if (highRow) {
      return {
        concept: normalizeConceptRow(highRow, highRow.chapter_id),
        trackId: "high",
        subjectId: highRow.subject_id,
        subjectName: HIGH_SUBJECT_BY_ID.get(highRow.subject_id)?.name ?? highRow.subject_id,
        chapterUnitId: highRow.chapter_id,
        chapterName: highRow.chapter_name,
      };
    }

    // 2. 기본 과정(L3-MID* 또는 L1-*:extra) 확인
    const basicRow = (
      await c.query<RawLocationRow>(
        `SELECT 'basic'::text AS track_id,
                mc.id::int AS id,
                mc.source_id,
                mc.title,
                mc.statement,
                mc.html_statement,
                mc.img_path,
                mc.concept_type,
                mc.school_type,
                ${exampleCountExpr} AS example_count,
                COALESCE(mid_ch.subject_id, l1_ch.subject_id) AS subject_id,
                COALESCE(mid_ch.chapter_id, l1_ch.subject_id || ':extra') AS chapter_id,
                COALESCE(mid_ch.chapter_name, $3::text) AS chapter_name
           FROM kg.math_concepts mc
           LEFT JOIN LATERAL (
             SELECT ce.unit_id AS chapter_id,
                    COALESCE(n.props->>'name', ce.unit_id) AS chapter_name,
                    e1.src AS subject_id
               FROM kg.concept_unit_edges ce
               JOIN kg.nodes n ON n.id = ce.unit_id
               JOIN kg.edges e2 ON e2.dst = n.id AND e2.type = 'HAS_CHILD' AND e2.src LIKE 'L2-%-PRE'
               JOIN kg.edges e1 ON e1.dst = e2.src AND e1.type = 'HAS_CHILD' AND e1.src = ANY($2::text[])
              WHERE ce.concept_id = mc.id
                AND ce.is_active = true
                AND ce.unit_id LIKE 'L3-MID%'
              ORDER BY ce.is_primary DESC, ce.unit_id ASC
              LIMIT 1
           ) mid_ch ON true
           LEFT JOIN LATERAL (
             SELECT ce.unit_id AS subject_id
               FROM kg.concept_unit_edges ce
              WHERE ce.concept_id = mc.id
                AND ce.is_active = true
                AND ce.unit_id = ANY($2::text[])
              ORDER BY ce.is_primary DESC, ce.unit_id ASC
              LIMIT 1
           ) l1_ch ON mid_ch.chapter_id IS NULL
          WHERE mc.id = $1
            AND ${shownConceptSql("mc.")}
            AND ${basicConceptExclusionSql("mc.")}
            AND (mid_ch.chapter_id IS NOT NULL OR l1_ch.subject_id IS NOT NULL)
          LIMIT 1`,
        [conceptId, basicIds, EXTRA_CHAPTER_NAME]
      )
    ).rows[0];

    if (!basicRow) return null;
    return {
      concept: normalizeConceptRow(basicRow, basicRow.chapter_id),
      trackId: "basic",
      subjectId: basicRow.subject_id,
      subjectName: BASIC_SUBJECT_BY_ID.get(basicRow.subject_id)?.name ?? basicRow.subject_id,
      chapterUnitId: basicRow.chapter_id,
      chapterName: basicRow.chapter_name,
    };
  });
}
