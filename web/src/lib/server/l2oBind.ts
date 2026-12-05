import { planBind } from "@/lib/l2o/bind";
import { createSingleGroup, splitMembers } from "./l2oDedupe";
import { writeGroupToKg, type KgWriteResult } from "./l2oKg";
import { OverrideError, overrideUnit } from "./l2oOverride";
import { pool } from "./l2oPool";
import { listUnits } from "./l2oUnits";

// 체크한 개념들을 한 단원에 연결 (specs/chapter-decision-dialog.md).
// 묶음 전체를 체크했으면 그 묶음 그대로, 일부만 체크했으면 체크한 멤버를 새 묶음으로 떼어 낸 뒤 연결한다.
// 그룹이 없는 개념은 1인 그룹을 새로 만든다.
// 묶음마다 따로 처리하며 하나가 실패해도 나머지는 계속한다.

export type BindResult = { legacyIds: number[]; groupId: number | null; ok: boolean; splitFrom?: number; kg?: KgWriteResult; error?: string };

export async function bindConcepts(legacyIds: number[], unitId: string, reason: string | null, actor: string) {
  if (!(await listUnits()).some((u) => u.unitId === unitId)) throw new OverrideError(`없는 단원입니다: ${unitId}`);
  const m = await pool.query(
    `SELECT m2.group_id, m2.legacy_concept_id FROM l2o.dedupe_member m1 JOIN l2o.dedupe_member m2 ON m2.group_id = m1.group_id
      WHERE m1.legacy_concept_id = ANY($1::bigint[])`,
    [legacyIds]
  );
  const groups = new Map<number, number[]>();
  for (const r of m.rows) {
    const gid = Number(r.group_id);
    const list = groups.get(gid) ?? [];
    if (!list.includes(Number(r.legacy_concept_id))) list.push(Number(r.legacy_concept_id));
    groups.set(gid, list);
  }
  const plan = planBind(legacyIds, groups);

  const results: BindResult[] = [];
  for (const p of plan) {
    try {
      // 그룹이 없는 개념(중복제거 뒤 추가된 개념): 1인 그룹을 만들어 연결. 제외(is_on=0)면 이 항목만 실패
      if (p.groupId == null) {
        const { groupId } = await createSingleGroup(p.legacyIds[0], actor);
        const r = await overrideUnit(groupId, unitId, reason, actor);
        results.push({ legacyIds: p.legacyIds, groupId, ok: true, kg: r.kg });
        continue;
      }
      if (p.whole) {
        const r = await overrideUnit(p.groupId!, unitId, reason, actor);
        results.push({ legacyIds: p.legacyIds, groupId: p.groupId, ok: true, kg: r.kg });
        continue;
      }
      // 떼어 내기 전 옛 묶음의 결과: 분리하면 pending 으로 초기화되므로 먼저 읽어 둔다
      const prev = await pool.query(`SELECT status, final_unit_id FROM l2o.migration_result WHERE group_id = $1`, [p.groupId]);
      const { groupId, fromGroupId } = await splitMembers(p.legacyIds, actor);
      // 옛 묶음이 KG 에 기록돼 있었으면 남은 멤버 기준으로 먼저 다시 쓴다(새 묶음이 옛 노드를 가져가지 않게)
      if (prev.rows[0]?.status === "migrated" && prev.rows[0].final_unit_id)
        await writeGroupToKg({ groupId: fromGroupId, unitId: prev.rows[0].final_unit_id, judgedBy: `rebind-split:${actor}`, confidence: null, rationale: null, jobId: null });
      const r = await overrideUnit(groupId, unitId, reason, actor);
      results.push({ legacyIds: p.legacyIds, groupId, ok: true, splitFrom: fromGroupId, kg: r.kg });
    } catch (e) {
      results.push({ legacyIds: p.legacyIds, groupId: p.groupId, ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return { unitId, results };
}

