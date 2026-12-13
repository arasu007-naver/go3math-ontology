import type pg from "pg";
import type { RawProblem } from "../../e2c/preprocess.ts";
import { getRawProblems } from "../../p2c/server/legacy.ts";
import type { RawConceptData } from "../bundle.ts";
import { KG, KG_C2W, P2C_DONE, P2C_RESULT } from "../schema-names.ts";

// 단계 1 원본 읽기(SELECT 만). 개념·단원·선수·색인 묶음은 KG, 문제 본문은 MariaDB(읽기 전용).

// legacy math_concepts.id(l2o 화면의 #id) → kg.math_concepts.id. 병합된 원본이면 대표 노드로.
export async function resolveLegacyId(db: pg.Pool, legacyId: number): Promise<number | null> {
  const r = await db.query(`SELECT id FROM ${KG.concepts} WHERE source_id = $1 OR $1 = ANY (merged_source_ids) ORDER BY (source_id = $1) DESC LIMIT 1`, [legacyId]);
  return r.rows[0] ? Number(r.rows[0].id) : null;
}

export async function legacyIdsToConcepts(db: pg.Pool, legacyIds: number[]): Promise<Map<number, number>> {
  if (!legacyIds.length) return new Map();
  const r = await db.query(
    `SELECT l AS legacy_id, c.id FROM unnest($1::int[]) AS l JOIN ${KG.concepts} c ON c.source_id = l OR l = ANY (c.merged_source_ids)`,
    [legacyIds]
  );
  return new Map(r.rows.map((x) => [Number(x.legacy_id), Number(x.id)]));
}

// 대상 개념(D14 기본: 고등 L4-H*)
export async function listConceptIds(db: pg.Pool, f: { unit?: string; highOnly?: boolean } = { highOnly: true }): Promise<number[]> {
  const args: unknown[] = [];
  let where = "e.is_active AND e.is_primary";
  if (f.unit) {
    args.push(f.unit);
    where += ` AND e.unit_id = $${args.length}`;
  } else if (f.highOnly !== false) where += ` AND e.unit_id LIKE '${KG.unitPrefix}%'`;
  const r = await db.query(`SELECT c.id FROM ${KG.concepts} c JOIN ${KG.conceptUnit} e ON e.concept_id = c.id WHERE ${where} ORDER BY c.id`, args);
  return r.rows.map((x) => Number(x.id));
}

// D6 대표 문제: p2c 주 개념 일치 문제 중 배점이 낮고 풀이가 짧은 것. 없으면 보조 개념 문제.
export function pickProblem(raws: RawProblem[]): RawProblem | null {
  const scored = raws
    .filter((r) => (r.statement ?? "").trim() && (r.note ?? "").trim())
    .map((r) => ({ r, k: [r.points ?? 99, (r.note ?? "").length, r.id] as number[] }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2]);
  return scored[0]?.r ?? null;
}

async function representativeProblem(db: pg.Pool, conceptId: number): Promise<RawConceptData["problem"]> {
  const done = P2C_DONE.map((s) => `'${s}'`).join(",");
  for (const role of ["primary", "secondary"] as const) {
    const cond = role === "primary" ? "primary_concept_id = $1" : "$1 = ANY (secondary_concept_ids)";
    const r = await db.query(`SELECT problem_id FROM ${P2C_RESULT} WHERE ${cond} AND status IN (${done}) ORDER BY problem_id LIMIT 30`, [String(conceptId)]);
    if (!r.rows.length) continue;
    try {
      const pick = pickProblem(await getRawProblems(r.rows.map((x) => Number(x.problem_id))));
      if (pick) return { role, raw: pick };
    } catch {
      return null; // MariaDB 미설정·접속 실패: 대표 문제 없이 진행(딕셔너리 예시)
    }
  }
  return null;
}

export async function loadRawConcept(db: pg.Pool, conceptId: number, opts: { withProblem?: boolean } = {}): Promise<RawConceptData | null> {
  const c = await db.query(`SELECT id, title, statement, html_statement, concept_type, math_field, difficulty_level FROM ${KG.concepts} WHERE id = $1`, [conceptId]);
  if (!c.rows[0]) return null;
  const [unit, ach, pre, next, edges] = await Promise.all([
    db.query(
      `SELECT e.unit_id, u.props->>'name' AS unit_name, (u.props->>'order')::int AS unit_order, s.props->>'name' AS subject_name, (s.props->>'order')::int AS subject_order
         FROM ${KG.conceptUnit} e JOIN ${KG.nodes} u ON u.id = e.unit_id
         LEFT JOIN ${KG.edges} pe ON pe.dst = u.id AND pe.type = 'HAS_CHILD' AND pe.src LIKE '${KG.subjectPrefix}%'
         LEFT JOIN ${KG.nodes} s ON s.id = pe.src
        WHERE e.concept_id = $1 AND e.is_active AND e.is_primary LIMIT 1`,
      [conceptId]
    ),
    db.query(`SELECT achievement_code FROM ${KG_C2W.conceptAchievements} WHERE concept_id = $1 ORDER BY 1`, [conceptId]),
    db.query(`SELECT c.id, c.title, c.statement FROM ${KG.conceptPrereq} p JOIN ${KG.concepts} c ON c.id = p.src_concept_id WHERE p.dst_concept_id = $1 ORDER BY c.id LIMIT 3`, [conceptId]),
    db.query(`SELECT c.id, c.title FROM ${KG.conceptPrereq} p JOIN ${KG.concepts} c ON c.id = p.dst_concept_id WHERE p.src_concept_id = $1 ORDER BY c.id LIMIT 2`, [conceptId]),
    db
      .query(`SELECT index_id, is_primary FROM ${KG_C2W.indexConcept} WHERE concept_id = $1 AND is_active ORDER BY is_primary DESC, index_id LIMIT 5`, [conceptId])
      .catch(() => ({ rows: [] as { index_id: string; is_primary: boolean }[] })), // i2c 반영 전(D15)
  ]);
  const ids = edges.rows.map((e) => Number(e.index_id));
  const indexBundles: RawConceptData["indexBundles"] = [];
  if (ids.length) {
    const [ix, dict, fc, qz] = await Promise.all([
      db.query(`SELECT id, book_stem, book_title, chapter_title, term, category, definition, formula, pages FROM ${KG_C2W.bookIndex} WHERE id = ANY ($1)`, [ids]),
      db.query(`SELECT DISTINCT ON (book_index_id) * FROM ${KG_C2W.dictionary} WHERE book_index_id = ANY ($1) ORDER BY book_index_id, id`, [ids]),
      db.query(`SELECT id, book_index_id, front, back, hint, formula FROM ${KG_C2W.flashcards} WHERE book_index_id = ANY ($1) ORDER BY id`, [ids]),
      db.query(`SELECT id, book_index_id, question, options, correct_option_id, explanation, socratic_hints FROM ${KG_C2W.quizzes} WHERE book_index_id = ANY ($1) ORDER BY id`, [ids]),
    ]);
    for (const e of edges.rows) {
      const id = Number(e.index_id);
      const index = ix.rows.find((r) => Number(r.id) === id);
      if (!index) continue;
      indexBundles.push({
        isPrimary: !!e.is_primary,
        index,
        dictionary: dict.rows.find((r) => Number(r.book_index_id) === id) ?? null,
        flashcards: fc.rows.filter((r) => Number(r.book_index_id) === id),
        quizzes: qz.rows.filter((r) => Number(r.book_index_id) === id),
      });
    }
  }
  return {
    concept: c.rows[0],
    unit: unit.rows[0] ?? null,
    achievements: ach.rows.map((r) => r.achievement_code),
    prerequisites: pre.rows,
    next: next.rows,
    indexBundles,
    problem: opts.withProblem === false ? null : await representativeProblem(db, conceptId),
  };
}
