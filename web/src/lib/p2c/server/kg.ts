import type pg from "pg";
import { conceptOptionText } from "../../e2c/candidates.ts";
import { stripHtml } from "../../server/legacyDb.ts";
import { buildOrderMap } from "../order.ts";
import { KG } from "../schema-names.ts";
import type { ConceptRow } from "../candidates.ts";
import type { OrderMap } from "../types.ts";

// KG 개념 마스터 + 교육과정 순서(docs/p2c-schema.md). 읽기만 한다.
export type ConceptPool = {
  rows: ConceptRow[]; // 후보 형식 "과목 > 단원 > 개념명 — 한 줄 정의"
  order: OrderMap;
  unitOf: Map<string, string>;
  missing: string[]; // 순서 필드 누락 개념
  text: Map<string, string>;
  meta: Map<string, ConceptMeta>; // 개념 검색 독용 원본 값
};
export type ConceptMeta = {
  title: string; statement: string | null; subjectId: string | null; subjectName: string | null; subjectOrder: number | null; unitName: string | null; unitOrder: number | null;
};

export async function loadConceptPool(db: pg.Pool): Promise<ConceptPool> {
  const c = await db.query(
    `SELECT c.id::text AS id, c.title, c.statement, e.unit_id, u.props->>'name' AS unit_name, (u.props->>'order')::int AS unit_order,
            s.id AS subject_id, s.props->>'name' AS subject_name, (s.props->>'order')::int AS subject_order
       FROM ${KG.concepts} c
       JOIN ${KG.conceptUnit} e ON e.concept_id = c.id AND e.is_active AND e.is_primary
       JOIN ${KG.nodes} u ON u.id = e.unit_id
       LEFT JOIN ${KG.edges} pe ON pe.dst = u.id AND pe.type = 'HAS_CHILD' AND pe.src LIKE '${KG.subjectPrefix}%'
       LEFT JOIN ${KG.nodes} s ON s.id = pe.src
      WHERE e.unit_id LIKE '${KG.unitPrefix}%'
      ORDER BY c.id`
  );
  const p = await db.query(`SELECT src_concept_id::text AS src, dst_concept_id::text AS dst FROM ${KG.conceptPrereq}`);
  const units: Record<string, { order: number | null; subjectId: string | null }> = {};
  const subjects: Record<string, number | null> = {};
  for (const r of c.rows) {
    units[r.unit_id] = { order: r.unit_order, subjectId: r.subject_id };
    if (r.subject_id) subjects[r.subject_id] = r.subject_order;
  }
  const { order, unitOf, missing } = buildOrderMap({
    concepts: c.rows.map((r) => ({ id: r.id, unitId: r.unit_id })),
    units,
    subjects,
    prereqs: p.rows.map((r) => [r.src, r.dst] as [string, string]),
  });
  const rows: ConceptRow[] = c.rows.map((r) => ({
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
      },
    ])
  );
  return { rows, order, unitOf, missing, text: new Map(rows.map((r) => [r.id, r.text])), meta };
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
