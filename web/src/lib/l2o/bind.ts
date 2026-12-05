// 선택한 개념 → 묶음별 연결 계획 (specs/chapter-decision-dialog.md). whole=false 면 체크한 멤버만 새 묶음으로 떼어 낸다.
export type BindPlan = { groupId: number | null; legacyIds: number[]; whole: boolean };

export function planBind(legacyIds: number[], groups: Map<number, number[]>): BindPlan[] {
  const groupOf = new Map<number, number>();
  for (const [gid, members] of groups) for (const id of members) groupOf.set(id, gid);
  const out = new Map<string, BindPlan>();
  for (const id of new Set(legacyIds)) {
    const gid = groupOf.get(id) ?? null;
    const key = gid == null ? `none:${id}` : String(gid);
    const p = out.get(key) ?? { groupId: gid, legacyIds: [], whole: false };
    p.legacyIds.push(id);
    out.set(key, p);
  }
  for (const p of out.values()) p.whole = p.groupId != null && p.legacyIds.length === groups.get(p.groupId)!.length;
  return [...out.values()];
}
