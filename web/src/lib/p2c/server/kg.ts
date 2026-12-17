import type pg from "pg";
import { conceptOptionText } from "../../e2c/candidates.ts";
import { stripHtml } from "../../server/legacyDb.ts";
import { buildOrderMap } from "../order.ts";
import { KG } from "../schema-names.ts";
import type { ConceptRow } from "../candidates.ts";
import type { OrderMap } from "../types.ts";

// KG 개념 마스터 + 교육과정 순서(docs/p2c-schema.md). 읽기만 한다.
export type ConceptPool = {
  rows: ConceptRow[]; // 파이프라인 후보(고등만). 형식 "과목 > 단원 > 개념명 — 한 줄 정의"
  all: ConceptRow[]; // 개념 독·수동 지정에 쓰는 전체(고등 + 중등 + 수리논술)
  order: OrderMap;
  unitOf: Map<string, string>;
  missing: string[]; // 순서 필드 누락 개념
  text: Map<string, string>;
  meta: Map<string, ConceptMeta>; // 개념 검색 독용 원본 값
};
export type ConceptMeta = {
  title: string; statement: string | null; subjectId: string | null; subjectName: string | null; subjectOrder: number | null; unitName: string | null; unitOrder: number | null; unitGrade: number | null;
};

// 개념 + 단원 + 과목. 고등·수리논술 단원은 과목 노드(L3-HIGH-*, L3-ESSAY-*)가, 중등 단원은 영역 노드(L1-*, PREREQUISITE 경유)가 과목이다.
export function conceptSql(where: string | null): string {
  return `SELECT c.id::text AS id, c.title, c.statement, e.unit_id, u.props->>'name' AS unit_name, (u.props->>'order')::int AS unit_order,
            CASE WHEN u.id LIKE '${KG.basicUnitPrefix}%' THEN (u.props->>'grade')::int END AS unit_grade,
            COALESCE(s.id, a.id) AS subject_id, COALESCE(s.props->>'name', a.props->>'name') AS subject_name,
            COALESCE((s.props->>'order')::int, (a.props->>'order')::int) AS subject_order
       FROM ${KG.concepts} c
       JOIN ${KG.conceptUnit} e ON e.concept_id = c.id AND e.is_active AND e.is_primary
       JOIN ${KG.nodes} u ON u.id = e.unit_id
       LEFT JOIN ${KG.edges} pe ON pe.dst = u.id AND pe.type = 'HAS_CHILD' AND (pe.src LIKE '${KG.subjectPrefix}%' OR pe.src LIKE '${KG.essaySubjectPrefix}%')
       LEFT JOIN ${KG.nodes} s ON s.id = pe.src
       LEFT JOIN ${KG.edges} me ON u.id LIKE '${KG.basicUnitPrefix}%' AND me.dst = u.id AND me.type = 'HAS_CHILD' AND me.src LIKE '${KG.prePrefix}%'
       LEFT JOIN ${KG.edges} ae ON ae.dst = me.src AND ae.type = 'HAS_CHILD' AND ae.src LIKE '${KG.areaPrefix}%'
       LEFT JOIN ${KG.nodes} a ON a.id = ae.src
      ${where ? `WHERE ${where}` : ""}
      ORDER BY c.id`;
}

export async function loadConceptPool(db: pg.Pool): Promise<ConceptPool> {
  const c = await db.query(
    conceptSql(`e.unit_id LIKE '${KG.unitPrefix}%' OR e.unit_id LIKE '${KG.basicUnitPrefix}%' OR e.unit_id LIKE '${KG.essayUnitPrefix}%'`)
  );
  const p = await db.query(`SELECT src_concept_id::text AS src, dst_concept_id::text AS dst FROM ${KG.conceptPrereq}`);
  const units: Record<string, { order: number | null; subjectId: string | null; grade: number | null }> = {};
  const subjects: Record<string, number | null> = {};
  for (const r of c.rows) {
    units[r.unit_id] = { order: r.unit_order, subjectId: r.subject_id, grade: r.unit_grade ?? null };
    if (r.subject_id) subjects[r.subject_id] = r.subject_order;
  }
  const { order, unitOf, missing } = buildOrderMap({
    concepts: c.rows.map((r) => ({ id: r.id, unitId: r.unit_id })),
    units,
    subjects,
    prereqs: p.rows.map((r) => [r.src, r.dst] as [string, string]),
  });
  const all: ConceptRow[] = c.rows.map((r) => ({
    id: r.id,
    unitId: r.unit_id,
    text: `${r.subject_name ?? "?"} > ${r.unit_name ?? r.unit_id} > ${conceptOptionText(stripHtml(r.title), stripHtml(r.statement ?? ""))}`,
  }));
  const meta = new Map<string, ConceptMeta>(
    c.rows.map((r) => [
      r.id,
      {
        title: stripHtml(r.title),
        statement: r.statement == null ? null : stripHtml(r.statement),
        subjectId: r.subject_id ?? null,
        subjectName: r.subject_name ?? null,
        subjectOrder: r.subject_order ?? null,
        unitName: r.unit_name ?? null,
        unitOrder: r.unit_order ?? null,
        unitGrade: r.unit_grade ?? null,
      },
    ])
  );
  // 파이프라인 후보는 고등만(rows). 중등·수리논술 개념은 개념 독에서 직접 지정할 때만 쓴다(all).
  const rows = all.filter((r) => r.unitId?.startsWith(KG.unitPrefix));
  return { rows, all, order, unitOf, missing, text: new Map(all.map((r) => [r.id, r.text])), meta };
}

// 실행 시작 시 순서 스냅샷 저장(--write 일 때만)
export async function saveOrderSnapshot(db: pg.Pool, pool: ConceptPool): Promise<string> {
  const id = (await db.query(`SELECT gen_random_uuid() AS id`)).rows[0].id as string;
  const entries = [...pool.order.entries()];
  await db.query(
    `INSERT INTO p2c.concept_order (snapshot_id, concept_id, unit_id, order_key)
     SELECT $1, c, u, k::int[] FROM unnest($2::text[], $3::text[], $4::text[]) AS t(c, u, k)`,
    [id, entries.map(([c]) => c), entries.map(([c]) => pool.unitOf.get(c)!), entries.map(([, k]) => `{${k.join(",")}}`)]
  );
  return id;
}
