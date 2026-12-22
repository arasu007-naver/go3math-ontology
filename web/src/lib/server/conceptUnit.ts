import { pool } from "./l2oPool";
import { listUnits } from "./l2oUnits";
import { OverrideError, overrideUnit } from "./l2oOverride";
import { moveDirect } from "./conceptUnitEdges";

// 개념 하나의 주단원을 사람이 바꾼다. l2o 그룹과 연결된 개념은 overrideUnit 에 위임(l2o 이력도 맞춤).
export async function moveConceptUnit(conceptId: number, unitId: string, reason: string | null, actor: string) {
  const units = await listUnits();
  if (!units.some((u) => u.unitId === unitId)) throw new OverrideError(`없는 단원입니다: ${unitId}`, 400);
  const c = await pool.query(`SELECT 1 FROM kg.math_concepts WHERE id = $1`, [conceptId]);
  if (!c.rows[0]) throw new OverrideError(`없는 개념입니다: ${conceptId}`, 404);

  const m = await pool.query(`SELECT group_id FROM l2o.migration_result WHERE kg_concept_id = $1 ORDER BY updated_at DESC LIMIT 1`, [conceptId]);
  if (m.rows[0]) {
    const r = await overrideUnit(Number(m.rows[0].group_id), unitId, reason, actor);
    const edge = r.kg.edge;
    return { conceptId, unitId, previousUnitId: r.previousUnitId, edge, via: "l2o" as const };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const r = await moveDirect(client, conceptId, unitId, reason, actor);
    await client.query("COMMIT");
    return { conceptId, unitId, ...r, via: "direct" as const };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
