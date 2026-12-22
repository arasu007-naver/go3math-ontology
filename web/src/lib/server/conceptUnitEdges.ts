// 개념 주단원 직접 변경의 SQL 부분 (트랜잭션 안에서 호출). l2oKg 의 setPrimaryUnit 과 같은 순서:
// 기존 주 엣지를 먼저 비활성화한 뒤 새 엣지를 INSERT 해야 유니크 인덱스 concept_unit_primary_active 가 충돌하지 않는다.
export type Queryable = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> };

export type MoveDirectResult = { previousUnitId: string | null; edge: "added" | "replaced" | "kept" };

export async function moveDirect(client: Queryable, conceptId: number, unitId: string, reason: string | null, actor: string): Promise<MoveDirectResult> {
  const active = await client.query(`SELECT id, unit_id, is_primary FROM kg.concept_unit_edges WHERE concept_id = $1 AND is_active ORDER BY id`, [conceptId]);
  const olds = active.rows.filter((r) => r.is_primary && r.unit_id !== unitId);
  const previousUnitId = (olds[0]?.unit_id ?? active.rows.find((r) => r.is_primary)?.unit_id ?? null) as string | null;
  const same = active.rows.find((r) => r.unit_id === unitId);
  if (same?.is_primary && !olds.length) return { previousUnitId, edge: "kept" };

  const retire = olds.map((r) => Number(r.id));
  if (retire.length)
    await client.query(`UPDATE kg.concept_unit_edges SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = ANY($1::bigint[])`, [retire]);
  const judgedBy = `human:${actor}`;
  let newId: unknown;
  if (same) {
    await client.query(
      `UPDATE kg.concept_unit_edges SET is_primary = true, judged_by = $2, confidence = NULL, rationale = $3, source = 'graph-inspector', updated_at = now() WHERE id = $1`,
      [same.id, judgedBy, reason]
    );
    newId = same.id;
  } else {
    const ins = await client.query(
      `INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, confidence, judged_by, rationale, source)
       VALUES ($1, $2, true, NULL, $3, $4, 'graph-inspector') RETURNING id`,
      [conceptId, unitId, judgedBy, reason]
    );
    newId = ins.rows[0].id;
  }
  if (retire.length) await client.query(`UPDATE kg.concept_unit_edges SET superseded_by = $2 WHERE id = ANY($1::bigint[])`, [retire, newId]);
  return { previousUnitId, edge: retire.length ? "replaced" : "added" };
}
