import type { OrderKey, OrderMap } from "./types.ts";

// 교육과정 순서 키 만들기(docs/p2c-schema.md "교육과정 순서 키"). 모델을 부르지 않는 결정적 함수.
export const SCHOOL_MIDDLE = 2;
export const SCHOOL_HIGH = 3;

export type OrderSource = {
  concepts: { id: string; unitId: string | null }[];
  // grade 가 있으면 중등 단원(L3-MID*, 과목 = 영역): [중등, 학년, 0, 영역 순서, 단원 번호, 깊이]
  units: Record<string, { order: number | null; subjectId: string | null; grade?: number | null }>;
  subjects: Record<string, number | null>;
  prereqs: [string, string][]; // 개념 src → dst (src 가 앞)
};

// 같은 단원 안 선수관계 깊이: 선수 개념이 없으면 1, 있으면 가장 긴 선수 사슬 + 1. 순환은 끊고 센다.
export function depthInUnit(ids: string[], prereqs: [string, string][]): Map<string, number> {
  const inUnit = new Set(ids);
  const preds = new Map<string, string[]>();
  for (const [s, d] of prereqs) if (inUnit.has(s) && inUnit.has(d) && s !== d) (preds.get(d) ?? preds.set(d, []).get(d)!).push(s);
  const depth = new Map<string, number>();
  const visiting = new Set<string>();
  const walk = (id: string): number => {
    const hit = depth.get(id);
    if (hit != null) return hit;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let d = 1;
    for (const p of preds.get(id) ?? []) d = Math.max(d, walk(p) + 1);
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };
  for (const id of ids) walk(id);
  return depth;
}

export function buildOrderMap(src: OrderSource): { order: OrderMap; unitOf: Map<string, string>; missing: string[] } {
  const byUnit = new Map<string, string[]>();
  const unitOf = new Map<string, string>();
  for (const c of src.concepts) {
    if (!c.unitId) continue;
    unitOf.set(c.id, c.unitId);
    (byUnit.get(c.unitId) ?? byUnit.set(c.unitId, []).get(c.unitId)!).push(c.id);
  }
  const order: OrderMap = new Map();
  const missing: string[] = [];
  for (const c of src.concepts) {
    const unit = c.unitId ? src.units[c.unitId] : undefined;
    const subjectOrder = unit?.subjectId ? src.subjects[unit.subjectId] : null;
    if (!c.unitId || !unit || unit.order == null || subjectOrder == null) {
      missing.push(c.id);
      continue;
    }
    order.set(c.id, unit.grade != null ? [SCHOOL_MIDDLE, unit.grade, 0, subjectOrder, unit.order, 0] : [SCHOOL_HIGH, 0, 0, subjectOrder, unit.order, 0]);
  }
  for (const [, ids] of byUnit) {
    const depth = depthInUnit(ids, src.prereqs);
    for (const id of ids) {
      const k = order.get(id);
      if (k) k[5] = depth.get(id) ?? 1;
    }
  }
  return { order, unitOf, missing };
}

export function compareKeys(a: OrderKey, b: OrderKey): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

// conceptId 오름차순(숫자 id 는 숫자로 비교)
export function compareIds(a: string, b: string): number {
  if (/^\d+$/.test(a) && /^\d+$/.test(b)) return a.length - b.length || (a < b ? -1 : a > b ? 1 : 0);
  return a < b ? -1 : a > b ? 1 : 0;
}
