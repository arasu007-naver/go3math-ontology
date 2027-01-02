import {
  FIVE_BOOKS,
  OUT_OF_CURRICULUM,
  PROTECTED_EDGE_SOURCES,
  type CurriculumFit,
  type JudgedBy,
  type P2uProblemInput,
  type ReviewBucket,
  type ReviewStatus,
  type TargetUnitOption,
} from "../types.ts";

export interface Queryable {
  query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount?: number | null }>;
}

export interface UpsertReviewInput {
  problemId: number;
  currentUnitIds: string[];
  proposedUnitId: string;
  curriculumFit: CurriculumFit;
  outReason: string | null;
  confidence: number;
  geminiUnitId: string | null;
  claudeUnitId: string | null;
  judgedBy: JudgedBy;
  reason: string;
  reviewBucket: ReviewBucket;
}

export interface ProblemFilter {
  books?: string[];
  unitIds?: string[];
  onlyUnreviewed?: boolean;
  limit?: number;
}

export interface ReviewListFilter {
  subjectPrefix?: string; // e.g., "L4-HCM2-" or "OUT_OF_CURRICULUM"
  bucket?: ReviewBucket;
  status?: ReviewStatus;
  limit?: number;
  offset?: number;
}

export interface ReviewItemDTO {
  problemId: number;
  legacyQuestionUnitId: number | null;
  externalId: string;
  sourceBook: string;
  sectionLabel: string;
  problemSnippet: string;
  problemHtml: string;
  answerHtml: string;
  solutionHtml: string;
  currentUnitIds: string[];
  proposedUnitId: string;
  overrideUnitId: string | null;
  curriculumFit: CurriculumFit;
  outReason: string | null;
  confidence: number;
  geminiUnitId: string | null;
  claudeUnitId: string | null;
  judgedBy: JudgedBy;
  reason: string;
  reviewBucket: ReviewBucket;
  status: ReviewStatus;
  reviewedBy: string | null;
}

export interface ReviewSummaryDTO {
  pendingAutoReady: number;
  pendingNeedsReview: number;
  approved: number;
  rejected: number;
  applied: number;
  onHold: number;
}

export interface ReviewListResponse {
  summary: ReviewSummaryDTO;
  total: number;
  items: ReviewItemDTO[];
}

export interface DecideInput {
  problemId: number;
  status: "approved" | "rejected" | "pending" | "on_hold";
  overrideUnitId?: string | null;
  actor: string;
}

export async function loadTargetUnits(db: Queryable): Promise<TargetUnitOption[]> {
  const { rows } = await db.query(`
    SELECT u.id AS unit_id,
           COALESCE(s.props->>'name', a.props->>'name', '기타') AS subject_name,
           u.props->>'name' AS unit_name,
           COALESCE((s.props->>'order')::int, 999) AS subj_order,
           COALESCE((u.props->>'order')::int, 999) AS unit_order,
           COALESCE((
             SELECT string_agg(regexp_replace(c.title, '<[^>]+>', '', 'g'), ', ' ORDER BY c.id)
             FROM (
               SELECT c.id, c.title
               FROM kg.concept_unit_edges cue
               JOIN kg.math_concepts c ON c.id = cue.concept_id
               WHERE cue.unit_id = u.id AND cue.is_active AND cue.is_primary
               ORDER BY c.id
               LIMIT 10
             ) c
           ), '') AS concept_preview
    FROM kg.nodes u
    LEFT JOIN kg.edges pe ON pe.dst = u.id AND pe.type = 'HAS_CHILD' AND pe.src LIKE 'L3-HIGH-%'
    LEFT JOIN kg.nodes s ON s.id = pe.src
    LEFT JOIN kg.edges me ON u.id LIKE 'L3-MID%' AND me.dst = u.id AND me.type = 'HAS_CHILD' AND me.src LIKE 'L2-PRE-%'
    LEFT JOIN kg.edges ae ON ae.dst = me.src AND ae.type = 'HAS_CHILD' AND ae.src LIKE 'L1-%'
    LEFT JOIN kg.nodes a ON a.id = ae.src
    WHERE u.type = 'level' AND (u.id LIKE 'L4-H%' OR u.id LIKE 'L3-MID%')
    ORDER BY (CASE WHEN u.id LIKE 'L4-H%' THEN 0 ELSE 1 END), subj_order, unit_order, u.id
  `);
  return rows.map((r) => ({
    unitId: String(r.unit_id),
    subjectName: String(r.subject_name ?? ""),
    unitName: String(r.unit_name ?? ""),
    conceptPreview: String(r.concept_preview ?? ""),
  }));
}

export async function loadFiveBookProblems(db: Queryable, filter: ProblemFilter = {}): Promise<P2uProblemInput[]> {
  const books = filter.books?.length ? filter.books : [...FIVE_BOOKS];
  const protectedSources = [...PROTECTED_EDGE_SOURCES];
  const params: unknown[] = [books, protectedSources];
  const where: string[] = [
    "p.is_active = true",
    "p.source_book = ANY($1::text[])",
    "COALESCE(p.meta->>'handEdited', 'false') <> 'true'",
    `NOT EXISTS (
      SELECT 1 FROM kg.problem_unit_edges pue
      WHERE pue.problem_id = p.id AND pue.is_active AND pue.source = ANY($2::text[])
    )`,
    `NOT EXISTS (
      SELECT 1 FROM kg.problem_concept_edges pce
      WHERE pce.problem_id = p.id AND pce.is_active AND pce.source = ANY($2::text[])
    )`,
  ];

  if (filter.unitIds?.length) {
    params.push(filter.unitIds);
    const idx = params.length;
    where.push(`(
      EXISTS (SELECT 1 FROM kg.problem_unit_edges pue WHERE pue.problem_id = p.id AND pue.is_active AND pue.unit_id = ANY($${idx}::text[]))
      OR EXISTS (
        SELECT 1 FROM kg.problem_concept_edges pce
        JOIN kg.concept_unit_edges cue ON cue.concept_id = pce.concept_id AND cue.is_active AND cue.is_primary
        WHERE pce.problem_id = p.id AND pce.is_active AND cue.unit_id = ANY($${idx}::text[])
      )
    )`);
  }

  if (filter.onlyUnreviewed) {
    where.push(`NOT EXISTS (SELECT 1 FROM kg.unit_routing_reviews r WHERE r.problem_id = p.id)`);
  }

  let limitSql = "";
  if (filter.limit && filter.limit > 0) {
    params.push(filter.limit);
    limitSql = `LIMIT $${params.length}`;
  }

  const { rows } = await db.query(
    `SELECT p.id, p.external_id, p.source_book, COALESCE(p.section_label, '') AS section_label,
            COALESCE(p.problem_md, '') AS problem_md, COALESCE(p.solution_md, '') AS solution_md,
            COALESCE((
              SELECT array_agg(DISTINCT uid)
              FROM (
                SELECT pue.unit_id AS uid FROM kg.problem_unit_edges pue
                WHERE pue.problem_id = p.id AND pue.is_active AND (pue.unit_id LIKE 'L4-H%' OR pue.unit_id LIKE 'L3-MID%')
                UNION
                SELECT cue.unit_id AS uid FROM kg.problem_concept_edges pce
                JOIN kg.concept_unit_edges cue ON cue.concept_id = pce.concept_id AND cue.is_active AND cue.is_primary
                WHERE pce.problem_id = p.id AND pce.is_active AND (cue.unit_id LIKE 'L4-H%' OR cue.unit_id LIKE 'L3-MID%')
              ) u
            ), ARRAY[]::text[]) AS current_unit_ids
     FROM kg.problems p
     WHERE ${where.join(" AND ")}
     ORDER BY p.id
     ${limitSql}`,
    params
  );

  return rows.map((r) => ({
    problemId: Number(r.id),
    externalId: String(r.external_id ?? ""),
    sourceBook: String(r.source_book ?? ""),
    sectionLabel: String(r.section_label ?? ""),
    problemMd: String(r.problem_md ?? ""),
    solutionMd: String(r.solution_md ?? ""),
    currentUnitIds: Array.isArray(r.current_unit_ids) ? r.current_unit_ids.map(String) : [],
  }));
}

export async function upsertPendingReview(
  db: Queryable,
  row: UpsertReviewInput
): Promise<"inserted" | "updated" | "kept_decided"> {
  const { rows } = await db.query(
    `INSERT INTO kg.unit_routing_reviews (
       problem_id, current_unit_ids, proposed_unit_id, curriculum_fit, out_reason,
       confidence, gemini_unit_id, claude_unit_id, judged_by, reason, review_bucket, status, updated_at
     ) VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending', now())
     ON CONFLICT (problem_id) DO UPDATE SET
       current_unit_ids = EXCLUDED.current_unit_ids,
       proposed_unit_id = EXCLUDED.proposed_unit_id,
       curriculum_fit   = EXCLUDED.curriculum_fit,
       out_reason       = EXCLUDED.out_reason,
       confidence       = EXCLUDED.confidence,
       gemini_unit_id   = EXCLUDED.gemini_unit_id,
       claude_unit_id   = EXCLUDED.claude_unit_id,
       judged_by        = EXCLUDED.judged_by,
       reason           = EXCLUDED.reason,
       review_bucket    = EXCLUDED.review_bucket,
       updated_at       = now()
     WHERE kg.unit_routing_reviews.status = 'pending'
     RETURNING (xmax = 0) AS inserted`,
    [
      row.problemId,
      JSON.stringify(row.currentUnitIds),
      row.proposedUnitId,
      row.curriculumFit,
      row.outReason,
      row.confidence,
      row.geminiUnitId,
      row.claudeUnitId,
      row.judgedBy,
      row.reason,
      row.reviewBucket,
    ]
  );
  if (rows.length === 0) return "kept_decided";
  return rows[0].inserted ? "inserted" : "updated";
}

function subjectWhereClause(subjectPrefix: string | undefined, params: unknown[]): string | null {
  if (!subjectPrefix || subjectPrefix === "ALL") return null;
  if (subjectPrefix === OUT_OF_CURRICULUM) {
    return `COALESCE(r.override_unit_id, r.proposed_unit_id) = '${OUT_OF_CURRICULUM}'`;
  }
  params.push(`${subjectPrefix}%`);
  return `COALESCE(r.override_unit_id, r.proposed_unit_id) LIKE $${params.length}`;
}

export async function listReviews(db: Queryable, filter: ReviewListFilter = {}): Promise<ReviewListResponse> {
  const sumParams: unknown[] = [];
  const sumSubj = subjectWhereClause(filter.subjectPrefix, sumParams);
  const sumRes = await db.query(
    `SELECT
       count(*) FILTER (WHERE r.status = 'pending' AND r.review_bucket = 'auto_ready')::int AS pending_auto_ready,
       count(*) FILTER (WHERE r.status = 'pending' AND r.review_bucket = 'needs_review')::int AS pending_needs_review,
       count(*) FILTER (WHERE r.status = 'approved')::int AS approved,
       count(*) FILTER (WHERE r.status = 'rejected')::int AS rejected,
       count(*) FILTER (WHERE r.status = 'applied')::int AS applied,
       count(*) FILTER (WHERE r.status = 'on_hold')::int AS on_hold
     FROM kg.unit_routing_reviews r
     ${sumSubj ? `WHERE ${sumSubj}` : ""}`,
    sumParams
  );
  const sr = sumRes.rows[0] ?? {};
  const summary: ReviewSummaryDTO = {
    pendingAutoReady: Number(sr.pending_auto_ready ?? 0),
    pendingNeedsReview: Number(sr.pending_needs_review ?? 0),
    approved: Number(sr.approved ?? 0),
    rejected: Number(sr.rejected ?? 0),
    applied: Number(sr.applied ?? 0),
    onHold: Number(sr.on_hold ?? 0),
  };

  const params: unknown[] = [];
  const where: string[] = [];
  const subj = subjectWhereClause(filter.subjectPrefix, params);
  if (subj) where.push(subj);
  if (filter.status) {
    params.push(filter.status);
    where.push(`r.status = $${params.length}`);
  }
  if (filter.bucket) {
    params.push(filter.bucket);
    where.push(`r.review_bucket = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const countRes = await db.query(`SELECT count(*)::int AS total FROM kg.unit_routing_reviews r ${whereSql}`, params);
  const total = Number(countRes.rows[0]?.total ?? 0);

  const limit = Math.min(Math.max(filter.limit ?? 50, 1), 200);
  const offset = Math.max(filter.offset ?? 0, 0);
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT r.problem_id, p.legacy_question_unit_id, p.external_id, p.source_book, COALESCE(p.section_label, '') AS section_label,
            left(regexp_replace(COALESCE(p.problem_md, ''), E'\\s+', ' ', 'g'), 220) AS problem_snippet,
            COALESCE(NULLIF(p.problem_html, ''), p.problem_md, '') AS problem_html,
            COALESCE(NULLIF(p.answer_html, ''), p.answer_md, '') AS answer_html,
            COALESCE(NULLIF(p.solution_html, ''), p.solution_md, '') AS solution_html,
            r.current_unit_ids, r.proposed_unit_id, r.override_unit_id, r.curriculum_fit, r.out_reason,
            r.confidence, r.gemini_unit_id, r.claude_unit_id, r.judged_by, r.reason,
            r.review_bucket, r.status, r.reviewed_by
     FROM kg.unit_routing_reviews r
     JOIN kg.problems p ON p.id = r.problem_id
     ${whereSql}
     ORDER BY r.confidence ASC, r.problem_id ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    summary,
    total,
    items: rows.map((r) => ({
      problemId: Number(r.problem_id),
      legacyQuestionUnitId: r.legacy_question_unit_id != null ? Number(r.legacy_question_unit_id) : null,
      externalId: String(r.external_id ?? ""),
      sourceBook: String(r.source_book ?? ""),
      sectionLabel: String(r.section_label ?? ""),
      problemSnippet: String(r.problem_snippet ?? ""),
      problemHtml: String(r.problem_html ?? ""),
      answerHtml: String(r.answer_html ?? ""),
      solutionHtml: String(r.solution_html ?? ""),
      currentUnitIds: Array.isArray(r.current_unit_ids) ? r.current_unit_ids.map(String) : [],
      proposedUnitId: String(r.proposed_unit_id),
      overrideUnitId: r.override_unit_id ? String(r.override_unit_id) : null,
      curriculumFit: r.curriculum_fit as CurriculumFit,
      outReason: r.out_reason ? String(r.out_reason) : null,
      confidence: Number(r.confidence ?? 0),
      geminiUnitId: r.gemini_unit_id ? String(r.gemini_unit_id) : null,
      claudeUnitId: r.claude_unit_id ? String(r.claude_unit_id) : null,
      judgedBy: r.judged_by as JudgedBy,
      reason: String(r.reason ?? ""),
      reviewBucket: r.review_bucket as ReviewBucket,
      status: r.status as ReviewStatus,
      reviewedBy: r.reviewed_by ? String(r.reviewed_by) : null,
    })),
  };
}

export async function decideReview(db: Queryable, input: DecideInput): Promise<void> {
  const override = input.overrideUnitId?.trim() || null;
  await db.query(
    `UPDATE kg.unit_routing_reviews
        SET status = $2,
            override_unit_id = COALESCE($3, override_unit_id),
            reviewed_by = $4,
            reviewed_at = now(),
            updated_at = now()
      WHERE problem_id = $1 AND status <> 'applied'`,
    [input.problemId, input.status, override, input.actor]
  );
}

export async function bulkApproveAutoReady(
  db: Queryable,
  input: { subjectPrefix?: string; actor: string }
): Promise<{ approved: number }> {
  const params: unknown[] = [input.actor];
  const where = ["r.status = 'pending'", "r.review_bucket = 'auto_ready'"];
  const subj = subjectWhereClause(input.subjectPrefix, params);
  if (subj) where.push(subj);

  const res = await db.query(
    `UPDATE kg.unit_routing_reviews r
        SET status = 'approved',
            reviewed_by = $1,
            reviewed_at = now(),
            updated_at = now()
      WHERE ${where.join(" AND ")}`,
    params
  );
  return { approved: Number(res.rowCount ?? 0) };
}
