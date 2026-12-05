import type { IndexResult } from "./types.ts";

// §11.2 apply: kg.book_index_concept_edges 반영. 기존 활성 엣지는 지우지 않고 비활성화(이력 보존)한 뒤 새로 만든다.
// unbound 항목은 활성 엣지를 모두 비활성화하기만 한다. 기본은 dry-run(엣지를 만들지 않음).
export const APPLY_STATUSES = ["auto_confirmed", "reviewed", "overridden"] as const; // D7: auto_confirmed 는 확인 없이 반영 대상

export type Edge = { id: number; indexId: number; conceptId: string; isPrimary: boolean };
export type NewEdge = { indexId: number; conceptId: string; isPrimary: boolean; decisionSource: "agreement" | "jev" | "manual" };

export interface EdgeBackend {
  targets(): Promise<IndexResult[]>; // APPLY_STATUSES 행
  activeEdges(indexId: number): Promise<Edge[]>;
  deactivate(edgeIds: number[]): Promise<void>; // is_active=false, superseded_at=now()
  insertEdge(e: NewEdge): Promise<number>;
  supersede(oldIds: number[], newId: number): Promise<void>; // superseded_by
  markApplied(indexId: number): Promise<void>; // index_result.status='applied'
  workLog(summary: string, count: number, detail: Record<string, unknown>): Promise<void>; // category='book_index', action='update'
  transaction<T>(fn: () => Promise<T>): Promise<T>;
}

export type ApplySummary = { dryRun: boolean; targets: number; unchanged: number; unbound: number; deactivated: number; inserted: number; applied: number };

const key = (e: { conceptId: string; isPrimary: boolean }) => `${e.isPrimary ? "P" : "S"}:${e.conceptId}`;

export function desiredEdges(r: IndexResult): NewEdge[] {
  if (!r.primaryConceptId || !r.decisionSource) return [];
  const src = r.decisionSource;
  return [
    { indexId: r.indexId, conceptId: r.primaryConceptId, isPrimary: true, decisionSource: src },
    ...r.secondaryConceptIds.filter((c) => c !== r.primaryConceptId).slice(0, 2).map((c) => ({ indexId: r.indexId, conceptId: c, isPrimary: false, decisionSource: src })),
  ];
}

export async function runApply(be: EdgeBackend, opts: { write: boolean }): Promise<ApplySummary> {
  const rows = await be.targets();
  const sum: ApplySummary = { dryRun: !opts.write, targets: rows.length, unchanged: 0, unbound: 0, deactivated: 0, inserted: 0, applied: 0 };
  const plan: { r: IndexResult; old: Edge[]; want: NewEdge[]; same: boolean }[] = [];
  for (const r of rows) {
    const old = await be.activeEdges(r.indexId);
    const want = desiredEdges(r);
    const same = old.length === want.length && new Set(old.map(key)).size === want.length && want.every((w) => old.some((o) => key(o) === key(w)));
    plan.push({ r, old, want, same });
    if (!want.length) sum.unbound++;
    if (same) sum.unchanged++;
    else {
      sum.deactivated += old.length;
      sum.inserted += want.length;
    }
  }
  if (!opts.write) return sum;
  await be.transaction(async () => {
    for (const { r, old, want, same } of plan) {
      if (!same) {
        if (old.length) await be.deactivate(old.map((e) => e.id));
        let primaryId: number | null = null;
        for (const w of want) {
          const id = await be.insertEdge(w);
          if (w.isPrimary) primaryId = id;
        }
        if (old.length && primaryId != null) await be.supersede(old.map((e) => e.id), primaryId);
      }
      await be.markApplied(r.indexId);
      sum.applied++;
    }
    if (sum.applied) await be.workLog(`색인→개념 바인딩 반영 ${sum.applied}건(엣지 ${sum.inserted}개 추가, ${sum.deactivated}개 비활성화, 바인딩 없음 ${sum.unbound}건)`, sum.applied, { ...sum });
  });
  return sum;
}
