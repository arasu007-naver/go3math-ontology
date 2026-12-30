import type pg from "pg";
import { APPLY_STATUSES, P2C_SOURCE, type ApplyBackend, type ApplySource, type KgProblem } from "../apply.ts";
import { KG } from "../schema-names.ts";
import { toResult } from "./store.ts";

// p2c apply 의 Postgres 구현. 한 연결(client)에서 묶음마다 트랜잭션을 연다. 원본 문항은 readSources(MariaDB, 읽기 전용)로 받는다.

// kg.problems 계열 테이블(db/problems-schema.sql)이 이 DB 에 있는지
export async function applySchemaReady(client: pg.PoolClient): Promise<boolean> {
  const r = await client.query(`SELECT bool_and(to_regclass(t) IS NOT NULL) AS ok FROM unnest($1::text[]) AS t`, [[KG.problems, KG.problemConcept, KG.problemUnit]]);
  return r.rows[0].ok;
}

export function pgApplyBackend(client: pg.PoolClient, readSources: (ids: number[]) => Promise<ApplySource[]>, actor: string): ApplyBackend {
  let inTransaction = false;
  const statuses = [...APPLY_STATUSES];
  return {
    async targetIds() {
      const r = await client.query(`SELECT problem_id FROM p2c.problem_result WHERE status = ANY($1::text[]) ORDER BY problem_id`, [statuses]);
      return r.rows.map((x) => Number(x.problem_id));
    },
    async transaction(fn) {
      await client.query("BEGIN");
      inTransaction = true;
      try {
        const v = await fn();
        await client.query("COMMIT");
        return v;
      } catch (e) {
        await client.query("ROLLBACK").catch(() => {});
        throw e;
      } finally {
        inTransaction = false;
      }
    },
    async load(ids) {
      const sources = new Map((await readSources(ids)).map((s) => [s.id, s]));
      // 쓰기 중에는 결과 행을 잠가 검토 화면의 수동 수정과 겹치지 않게 한다
      const results = (
        await client.query(
          `SELECT * FROM p2c.problem_result WHERE problem_id = ANY($1::bigint[]) AND status = ANY($2::text[]) ORDER BY problem_id ${inTransaction ? "FOR UPDATE" : ""}`,
          [ids, statuses]
        )
      ).rows.map(toResult);
      const p = await client.query(
        `SELECT p.id, p.legacy_question_unit_id AS legacy_id, p.external_id, p.is_active,
                EXISTS (SELECT 1 FROM ${KG.problemConcept} e WHERE e.problem_id = p.id AND e.judged_by LIKE 'human:%')
                OR EXISTS (SELECT 1 FROM ${KG.problemUnit} e WHERE e.problem_id = p.id AND e.source = 'concept-to-unit-transfer') AS hand_edited
           FROM ${KG.problems} p WHERE p.legacy_question_unit_id = ANY($1::bigint[])`,
        [ids]
      );
      const byId = new Map<number, KgProblem>();
      const problems = new Map<number, KgProblem>();
      for (const x of p.rows) {
        const row: KgProblem = { id: Number(x.id), externalId: x.external_id, isActive: x.is_active, conceptEdges: [], unitEdges: [], handEdited: x.hand_edited };
        byId.set(row.id, row);
        problems.set(Number(x.legacy_id), row);
      }
      const pids = [...byId.keys()];
      const ce = await client.query(`SELECT id, problem_id, concept_id::text AS concept_id, is_primary, source FROM ${KG.problemConcept} WHERE problem_id = ANY($1::bigint[]) AND is_active ORDER BY id`, [pids]);
      for (const x of ce.rows) byId.get(Number(x.problem_id))!.conceptEdges.push({ id: Number(x.id), conceptId: x.concept_id, isPrimary: x.is_primary, source: x.source });
      const ue = await client.query(`SELECT id, problem_id, unit_id, source FROM ${KG.problemUnit} WHERE problem_id = ANY($1::bigint[]) AND is_active AND relation_kind = 'exam_unit' ORDER BY id`, [pids]);
      for (const x of ue.rows) byId.get(Number(x.problem_id))!.unitEdges.push({ id: Number(x.id), unitId: x.unit_id, source: x.source });
      const conceptIds = [...new Set(results.flatMap((r) => [r.primaryConceptId, ...r.secondaryConceptIds]).filter((c) => c != null))];
      const unitIds = [...new Set(results.map((r) => r.finalUnitId).filter((u) => u != null))];
      const c = await client.query(`SELECT id::text AS id FROM ${KG.concepts} WHERE id::text = ANY($1::text[])`, [conceptIds]);
      const u = await client.query(`SELECT id FROM ${KG.nodes} WHERE id = ANY($1::text[])`, [unitIds]);
      return { results, sources, problems, concepts: new Set(c.rows.map((x) => x.id)), units: new Set(u.rows.map((x) => x.id)) };
    },
    async saveProblem(p) {
      const r = await client.query(
        `INSERT INTO ${KG.problems} (legacy_question_unit_id, external_id, school_level, source_book, section_type, section_label, question_format, exam_tag, problem_num,
           problem_md, answer_md, solution_md, problem_html, answer_html, solution_html, meta)
         VALUES ($1, $2, 'high', $3, 'exam', $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::jsonb)
         ON CONFLICT (legacy_question_unit_id) DO UPDATE SET
           source_book = EXCLUDED.source_book, section_label = EXCLUDED.section_label, question_format = EXCLUDED.question_format,
           exam_tag = EXCLUDED.exam_tag, problem_num = EXCLUDED.problem_num, problem_md = EXCLUDED.problem_md, answer_md = EXCLUDED.answer_md,
           solution_md = EXCLUDED.solution_md, problem_html = EXCLUDED.problem_html, answer_html = EXCLUDED.answer_html,
           solution_html = EXCLUDED.solution_html, meta = EXCLUDED.meta, updated_at = now()
         RETURNING id`,
        [p.legacyId, p.externalId, p.sourceBook, p.sectionLabel, p.questionFormat, p.examTag, p.problemNum, p.problemMd, p.answerMd, p.solutionMd,
          p.problemHtml, p.answerHtml, p.solutionHtml, JSON.stringify(p.meta)]
      );
      return Number(r.rows[0].id);
    },
    async replaceConceptEdges(problemId, old, want) {
      const oldIds = old.map((e) => e.id);
      // 활성 유니크 제약 때문에 비활성화가 먼저다
      if (oldIds.length) await client.query(`UPDATE ${KG.problemConcept} SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = ANY($1::bigint[])`, [oldIds]);
      let primaryId: number | null = null;
      for (const w of want) {
        const r = await client.query(
          `INSERT INTO ${KG.problemConcept} (problem_id, concept_id, is_primary, relation_kind, display_order, confidence, judged_by, source)
           VALUES ($1, $2::bigint, $3, $4, (SELECT COALESCE(max(display_order), 0) + 1 FROM ${KG.problemConcept} WHERE concept_id = $2::bigint AND is_active), $5, $6, $7) RETURNING id`,
          [problemId, w.conceptId, w.isPrimary, w.isPrimary ? "primary_concept" : "secondary_concept", w.confidence, w.judgedBy, P2C_SOURCE]
        );
        if (w.isPrimary) primaryId = Number(r.rows[0].id);
      }
      if (oldIds.length) await client.query(`UPDATE ${KG.problemConcept} SET superseded_by = $2 WHERE id = ANY($1::bigint[])`, [oldIds, primaryId]);
    },
    async replaceUnitEdge(problemId, old, unitId, judgedBy) {
      const oldIds = old.map((e) => e.id);
      if (oldIds.length) await client.query(`UPDATE ${KG.problemUnit} SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = ANY($1::bigint[])`, [oldIds]);
      if (unitId == null) return;
      const r = await client.query(
        `INSERT INTO ${KG.problemUnit} (problem_id, unit_id, relation_kind, display_order, judged_by, source)
         VALUES ($1, $2, 'exam_unit', (SELECT COALESCE(max(display_order), 0) + 1 FROM ${KG.problemUnit} WHERE unit_id = $2 AND relation_kind = 'exam_unit' AND is_active), $3, $4) RETURNING id`,
        [problemId, unitId, judgedBy, P2C_SOURCE]
      );
      if (oldIds.length) await client.query(`UPDATE ${KG.problemUnit} SET superseded_by = $2 WHERE id = ANY($1::bigint[])`, [oldIds, r.rows[0].id]);
    },
    async markApplied(ids) {
      await client.query(`UPDATE p2c.problem_result SET status = 'applied', updated_at = now() WHERE problem_id = ANY($1::bigint[])`, [ids]);
    },
    async workLog(summary, count, detail) {
      await client.query(`INSERT INTO ${KG.workLog} (category, action, summary, item_count, detail, actor) VALUES ('problem', 'create', $1, $2, $3, $4)`, [summary, count, JSON.stringify(detail), actor]);
    },
  };
}
