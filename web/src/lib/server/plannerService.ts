import type { Pool, PoolClient } from "pg";
import type { OntologyConceptDTO, OntologyProblemDTO } from "../mathOntology.ts";
import {
  DEFAULT_UNIT_COSTS,
  addDays,
  applicableOptions,
  firstDayWithRoom,
  isPlannerUnitId,
  isProofProblem,
  limitsError,
  reflowOverdue,
  scheduleItems,
  seoulToday,
  selectPlanItems,
  weekdayOf,
  type ItemKind,
  type ItemResult,
  type PlanOptions,
  type PlanSource,
  type PlannerPreview,
  type PlannerState,
  type SourceProblem,
  type UnitCosts,
  type WeekdayLimits,
} from "../planner/plan.ts";
import { stripHtml } from "./legacyDb.ts";
import {
  normalizeConceptRow,
  normalizeProblemRow,
  shownConceptSql,
  type RawConceptRow,
  type RawProblemRow,
} from "./mathOntologyQueries.ts";

// 단원별 학습 플래너: kg.* 를 읽어 계획을 만들고 planner.* 에 저장한다(db/planner-schema.sql, npm run db:planner).

export class PlannerError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type PlanInput = {
  unitId: string;
  startDate: string;
  options: PlanOptions;
  weekdayLimits: WeekdayLimits;
};

type Db = Pool | PoolClient;

// 한 사람의 계획은 한 번에 하나씩만 바꾼다(여러 탭에서 동시에 눌러도 하루 한도를 지키게)
async function userTx<T>(pool: Pool, userId: string, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SELECT pg_advisory_xact_lock(hashtext('planner'), hashtext($1))", [userId]);
    const out = await fn(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

async function loadCosts(db: Db): Promise<UnitCosts> {
  const rows = (await db.query<{ kind: keyof UnitCosts; units: number }>("SELECT kind, units FROM planner.unit_rule")).rows;
  return { ...DEFAULT_UNIT_COSTS, ...Object.fromEntries(rows.map((r) => [r.kind, r.units])) };
}

type ProblemRow = {
  id: number;
  concept_id?: number;
  source_book: string;
  exam_tag: string | null;
  text: string;
  points: number | null;
};

const PROBLEM_COLUMNS = `p.id::int AS id, p.source_book, p.exam_tag, left(p.problem_md, 4000) AS text,
  CASE WHEN p.meta->>'points' ~ '^[0-9]+$' THEN (p.meta->>'points')::int END AS points`;

function toProblem(r: ProblemRow): SourceProblem {
  const body = stripHtml(r.text).replace(/\s+/g, " ").trim();
  const preview = body.length > 60 ? `${body.slice(0, 60)}…` : body;
  return {
    id: r.id,
    label: r.exam_tag || preview || `문제 #${r.id}`,
    isProof: isProofProblem({ sourceBook: r.source_book, text: r.text }),
    points: r.points,
  };
}

async function loadUnit(db: Db, unitId: string): Promise<{ unitName: string; subjectName: string }> {
  if (!isPlannerUnitId(unitId)) throw new PlannerError(400, "플래너를 만들 수 없는 단원입니다.");
  const row = (
    await db.query<{ unit_name: string; subject_name: string | null }>(
      `SELECT COALESCE(n.props->>'name', n.id) AS unit_name,
              (SELECT s.props->>'name' FROM kg.edges e JOIN kg.nodes s ON s.id = e.src
                WHERE e.dst = n.id AND e.type = 'HAS_CHILD' AND e.src LIKE 'L3-HIGH-%' LIMIT 1) AS subject_name
         FROM kg.nodes n WHERE n.id = $1 AND n.type = 'level'`,
      [unitId]
    )
  ).rows[0];
  if (!row) throw new PlannerError(404, "단원을 찾지 못했습니다.");
  return { unitName: row.unit_name, subjectName: row.subject_name ?? "" };
}

// conceptIds 를 주면 그 개념과, 그 개념에 연결된 단원문제·기출만 읽는다
async function loadSource(db: Db, unitId: string, conceptIds: number[] | null): Promise<PlanSource> {
  const unitConcepts = (
    await db.query<{ id: number; source_id: number; title: string | null }>(
      `SELECT mc.id::int AS id, mc.source_id, mc.title
         FROM kg.concept_unit_edges ce JOIN kg.math_concepts mc ON mc.id = ce.concept_id
        WHERE ce.is_active AND ce.unit_id = $1 AND ${shownConceptSql("mc.")}
        ORDER BY ce.is_primary DESC, mc.id`,
      [unitId]
    )
  ).rows;
  const picked = conceptIds && new Set(conceptIds);
  const concepts = picked ? unitConcepts.filter((c) => picked.has(c.id)) : unitConcepts;
  if (picked && concepts.length !== picked.size) throw new PlannerError(400, "이 단원에 없는 개념이 들어 있습니다.");
  const ids = concepts.map((c) => c.id);
  const prerequisites = (
    await db.query<{ before: number; after: number }>(
      `SELECT src_concept_id::int AS before, dst_concept_id::int AS after FROM kg.concept_prerequisites
        WHERE src_concept_id = ANY($1::bigint[]) AND dst_concept_id = ANY($1::bigint[])`,
      [ids]
    )
  ).rows;
  const exampleRows = (
    await db.query<ProblemRow>(
      `SELECT ${PROBLEM_COLUMNS}, pce.concept_id::int AS concept_id
         FROM kg.problem_concept_edges pce JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active
        WHERE pce.is_active AND pce.concept_id = ANY($1::bigint[]) AND p.section_type <> 'exam'
        ORDER BY pce.concept_id, pce.is_primary DESC, pce.display_order, p.id`,
      [ids]
    )
  ).rows;
  // 한 문제가 같은 단원에 relation_kind 별로 여러 번 연결될 수 있어 문제마다 한 번만 읽는다
  const unitRows = (
    await db.query<ProblemRow & { is_exam: boolean }>(
      `SELECT ${PROBLEM_COLUMNS}, p.section_type = 'exam' AS is_exam
         FROM (SELECT problem_id, min(display_order) AS ord FROM kg.problem_unit_edges
                WHERE is_active AND unit_id = $1 GROUP BY problem_id) u
         JOIN kg.problems p ON p.id = u.problem_id AND p.is_active
        WHERE $2::bigint[] IS NULL OR EXISTS (
                SELECT 1 FROM kg.problem_concept_edges pce
                 WHERE pce.problem_id = p.id AND pce.is_active AND pce.concept_id = ANY($2::bigint[]))
        ORDER BY CASE WHEN p.section_type = 'exam' AND p.meta->>'year' ~ '^[0-9]+$' THEN (p.meta->>'year')::int END DESC NULLS LAST,
                 CASE WHEN p.section_type = 'exam' AND p.meta->>'month' ~ '^[0-9]+$' THEN (p.meta->>'month')::int END DESC NULLS LAST,
                 u.ord, p.problem_num NULLS LAST, p.id`,
      [unitId, picked ? ids : null]
    )
  ).rows;

  const examples = new Map<number, SourceProblem[]>();
  for (const r of exampleRows) {
    const list = examples.get(r.concept_id!) ?? [];
    list.push(toProblem(r));
    examples.set(r.concept_id!, list);
  }
  return {
    concepts: concepts.map((c) => ({ id: c.id, title: stripHtml(c.title) || `개념 #${c.source_id}` })),
    prerequisites,
    examples,
    chapterProblems: unitRows.filter((r) => !r.is_exam).map(toProblem),
    exams: unitRows.filter((r) => r.is_exam).map(toProblem),
  };
}

// 이 사람이 날짜별로 이미 쓰는 유닛(모든 계획의 합). 한도는 계획이 아니라 하루에 걸린다.
async function usedByDate(
  db: Db,
  userId: string,
  skip: { itemId?: number; pendingOfPlan?: number } = {}
): Promise<Map<string, number>> {
  const rows = (
    await db.query<{ d: string; units: number }>(
      `SELECT i.study_date::text AS d, sum(i.units)::int AS units
         FROM planner.plan_item i JOIN planner.plan p ON p.id = i.plan_id
        WHERE p.user_id = $1 AND p.deleted_at IS NULL
          AND i.id IS DISTINCT FROM $2::bigint
          AND NOT (i.plan_id IS NOT DISTINCT FROM $3::bigint AND i.result IS NULL)
        GROUP BY 1`,
      [userId, skip.itemId ?? null, skip.pendingOfPlan ?? null]
    )
  ).rows;
  return new Map(rows.map((r) => [r.d, r.units]));
}

async function buildPlan(db: Db, userId: string, input: PlanInput) {
  const err = limitsError(input.weekdayLimits);
  if (err) throw new PlannerError(400, err);
  const unit = await loadUnit(db, input.unitId);
  const options = applicableOptions(input.unitId, input.options);
  const [source, costs, occupied] = [
    await loadSource(db, input.unitId, options.conceptIds),
    await loadCosts(db),
    await usedByDate(db, userId),
  ];
  const { items, shortages } = selectPlanItems(source, options, costs);
  const scheduled = scheduleItems(items, { from: input.startDate, limits: input.weekdayLimits, occupied });
  return { unit, options, items: scheduled, shortages };
}

export async function previewPlan(db: Pool, userId: string, input: PlanInput): Promise<PlannerPreview> {
  const { unit, items, shortages } = await buildPlan(db, userId, input);
  const counts: Record<ItemKind, number> = { concept: 0, example: 0, chapter: 0, exam: 0 };
  const days = new Map<string, number>();
  for (const i of items) {
    counts[i.kind]++;
    days.set(i.date, (days.get(i.date) ?? 0) + i.units);
  }
  return {
    ...unit,
    totalUnits: items.reduce((s, i) => s + i.units, 0),
    counts,
    days: [...days].map(([date, units]) => ({ date, units })),
    endDate: items.at(-1)?.date ?? null,
    shortages,
  };
}

export async function createPlan(pool: Pool, userId: string, input: PlanInput): Promise<number> {
  return userTx(pool, userId, async (c) => {
    const { unit, options, items } = await buildPlan(c, userId, input);
    if (items.length === 0) throw new PlannerError(409, "고른 범위에는 배정할 개념이나 문제가 없습니다.");
    const planId = Number(
      (
        await c.query<{ id: string }>(
          `INSERT INTO planner.plan (user_id, unit_id, unit_name, subject_name, start_date, options, weekday_limits)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [userId, input.unitId, unit.unitName, unit.subjectName, input.startDate, JSON.stringify(options), input.weekdayLimits]
        )
      ).rows[0].id
    );
    await c.query(
      `INSERT INTO planner.plan_item (plan_id, study_date, position, kind, concept_id, problem_id, label, units)
       SELECT $1, r.date, r.position, r.kind, r."conceptId", r."problemId", r.label, r.units
         FROM jsonb_to_recordset($2::jsonb)
           AS r(date date, position int, kind text, "conceptId" bigint, "problemId" bigint, label text, units int)`,
      [planId, JSON.stringify(items.map((i, position) => ({ ...i, position })))]
    );
    return planId;
  });
}

export async function getPlannerState(db: Pool, userId: string, today = seoulToday()): Promise<PlannerState> {
  const plans = (
    await db.query<{
      id: number; unit_id: string; unit_name: string; subject_name: string; start_date: string; options: PlanOptions; weekday_limits: number[];
    }>(
      `SELECT id::int AS id, unit_id, unit_name, subject_name, start_date::text AS start_date, options, weekday_limits
         FROM planner.plan WHERE user_id = $1 AND deleted_at IS NULL ORDER BY start_date, id`,
      [userId]
    )
  ).rows;
  const items = (
    await db.query<{
      id: number; plan_id: number; date: string; kind: ItemKind; label: string; units: number;
      result: ItemResult | null; is_review: boolean;
    }>(
      `SELECT id::int AS id, plan_id::int AS plan_id, study_date::text AS date, kind, label, units, result,
              review_of IS NOT NULL AS is_review
         FROM planner.plan_item WHERE plan_id = ANY($1::bigint[]) ORDER BY study_date, position, id`,
      [plans.map((p) => p.id)]
    )
  ).rows;
  return {
    today,
    plans: plans.map((p) => ({
      id: p.id,
      unitId: p.unit_id,
      unitName: p.unit_name,
      subjectName: p.subject_name,
      startDate: p.start_date,
      options: p.options,
      weekdayLimits: p.weekday_limits,
      items: items
        .filter((i) => i.plan_id === p.id)
        .map((i) => ({
          id: i.id, date: i.date, kind: i.kind, label: i.label, units: i.units, result: i.result, isReview: i.is_review,
        })),
    })),
  };
}

export async function deletePlan(pool: Pool, userId: string, planId: number): Promise<void> {
  const r = await pool.query(
    "UPDATE planner.plan SET deleted_at = now() WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL",
    [planId, userId]
  );
  if (r.rowCount === 0) throw new PlannerError(404, "플래너를 찾지 못했습니다.");
}

type ItemRow = {
  id: number; plan_id: number; date: string; kind: ItemKind; concept_id: number | null; problem_id: number | null;
  label: string; units: number; result: ItemResult | null; review_of: number | null; unit_id: string; weekday_limits: number[];
};

async function loadItem(db: Db, userId: string, itemId: number): Promise<ItemRow> {
  const row = (
    await db.query<ItemRow>(
      `SELECT i.id::int AS id, i.plan_id::int AS plan_id, i.study_date::text AS date, i.kind, i.concept_id::int AS concept_id,
              i.problem_id::int AS problem_id, i.label, i.units, i.result, i.review_of::int AS review_of, p.unit_id, p.weekday_limits
         FROM planner.plan_item i JOIN planner.plan p ON p.id = i.plan_id
        WHERE i.id = $1 AND p.user_id = $2 AND p.deleted_at IS NULL`,
      [itemId, userId]
    )
  ).rows[0];
  if (!row) throw new PlannerError(404, "항목을 찾지 못했습니다.");
  return row;
}

// 오답이면 다음 학습일부터 자리가 있는 첫 날에 복습을 한 번 넣는다. 오답을 풀면 아직 안 한 복습을 뺀다.
export async function setItemResult(
  pool: Pool,
  userId: string,
  itemId: number,
  result: ItemResult | null,
  today = seoulToday()
): Promise<void> {
  await userTx(pool, userId, async (c) => {
    const item = await loadItem(c, userId, itemId);
    if (result === "wrong" && item.kind === "concept") throw new PlannerError(400, "개념은 오답으로 표시할 수 없습니다.");
    if (item.result === result) return;
    await c.query(
      "UPDATE planner.plan_item SET result = $2::text, completed_at = CASE WHEN $2::text IS NULL THEN NULL ELSE now() END WHERE id = $1",
      [itemId, result]
    );
    if (result !== "wrong") {
      await c.query("DELETE FROM planner.plan_item WHERE review_of = $1 AND result IS NULL", [itemId]);
      return;
    }
    const date = firstDayWithRoom(item.units, {
      from: addDays(today, 1),
      limits: item.weekday_limits,
      occupied: await usedByDate(c, userId),
    });
    await c.query(
      `INSERT INTO planner.plan_item (plan_id, study_date, position, kind, concept_id, problem_id, label, units, review_of)
       SELECT plan_id, $2, (SELECT max(position) + 1 FROM planner.plan_item WHERE plan_id = i.plan_id),
              kind, concept_id, problem_id, label, units, id
         FROM planner.plan_item i WHERE id = $1
       ON CONFLICT (review_of) WHERE review_of IS NOT NULL DO NOTHING`,
      [itemId, date]
    );
  });
}

export async function moveItem(
  pool: Pool,
  userId: string,
  itemId: number,
  date: string,
  today = seoulToday()
): Promise<void> {
  await userTx(pool, userId, async (c) => {
    const item = await loadItem(c, userId, itemId);
    if (item.result) throw new PlannerError(409, "끝낸 항목은 옮길 수 없습니다.");
    if (date < today) throw new PlannerError(400, "지난 날짜로는 옮길 수 없습니다.");
    const limit = item.weekday_limits[weekdayOf(date)];
    const used = (await usedByDate(c, userId, { itemId })).get(date) ?? 0;
    if (used + item.units > limit)
      throw new PlannerError(409, `그날은 이미 ${used}유닛이라 ${item.units}유닛을 더하면 한도 ${limit}유닛을 넘습니다.`);
    await c.query("UPDATE planner.plan_item SET study_date = $2 WHERE id = $1", [itemId, date]);
  });
}

export async function reflowPlan(pool: Pool, userId: string, planId: number, today = seoulToday()): Promise<number> {
  return userTx(pool, userId, async (c) => {
    const plan = (
      await c.query<{ weekday_limits: number[] }>(
        "SELECT weekday_limits FROM planner.plan WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL",
        [planId, userId]
      )
    ).rows[0];
    if (!plan) throw new PlannerError(404, "플래너를 찾지 못했습니다.");
    const pending = (
      await c.query<{ id: number; units: number; date: string }>(
        `SELECT id::int AS id, units, study_date::text AS date FROM planner.plan_item
          WHERE plan_id = $1 AND result IS NULL ORDER BY study_date, position, id`,
        [planId]
      )
    ).rows;
    const moved = reflowOverdue(pending, {
      today,
      limits: plan.weekday_limits,
      fixed: await usedByDate(c, userId, { pendingOfPlan: planId }),
    });
    await c.query(
      `UPDATE planner.plan_item i SET study_date = m.date
         FROM jsonb_to_recordset($1::jsonb) AS m(id bigint, date date) WHERE i.id = m.id`,
      [JSON.stringify([...moved].map(([id, date]) => ({ id, date })))]
    );
    return moved.size;
  });
}

export type PlannerItemContent = { concept: OntologyConceptDTO | null; problem: OntologyProblemDTO | null };

// 항목을 눌렀을 때 보여 줄 본문. 그래프에서 지워졌으면 둘 다 null.
export async function getItemContent(db: Pool, userId: string, itemId: number): Promise<PlannerItemContent> {
  const item = await loadItem(db, userId, itemId);
  if (item.kind === "concept") {
    const row = (
      await db.query<RawConceptRow>(
        `SELECT id::int AS id, source_id, title, statement, html_statement, img_path, concept_type, school_type, 0 AS example_count
           FROM kg.math_concepts WHERE id = $1`,
        [item.concept_id]
      )
    ).rows[0];
    return { concept: row ? normalizeConceptRow(row, item.unit_id) : null, problem: null };
  }
  const row = (
    await db.query<RawProblemRow>(
      `SELECT id::int AS id, external_id, legacy_question_unit_id::int AS legacy_question_unit_id, source_book, section_type,
              section_label, question_format, grade, high_school_link, exam_tag, problem_num,
              'planner' AS relation_kind, true AS is_primary, 0 AS display_order,
              COALESCE(NULLIF(problem_html, ''), problem_md) AS problem_html,
              COALESCE(NULLIF(key_point_html, ''), key_point) AS key_point_html,
              COALESCE(NULLIF(hint_html, ''), hint) AS hint_html,
              COALESCE(NULLIF(answer_html, ''), answer_md) AS answer_html,
              COALESCE(NULLIF(solution_html, ''), solution_md) AS solution_html
         FROM kg.problems WHERE id = $1`,
      [item.problem_id]
    )
  ).rows[0];
  return { concept: null, problem: row ? normalizeProblemRow(row) : null };
}
