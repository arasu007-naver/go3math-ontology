import { invalidateKgCache } from "../../server/kgCache.ts";
import { writeWorkLog, type WorkLogEntry } from "../../server/workLog.ts";
import { planApply } from "../apply.ts";
import {
  OUT_OF_CURRICULUM,
  P2U_SOURCE,
  type ApplySkipReason,
  type ApplySummary,
  type ApprovedReviewRow,
  type CurrentConceptEdge,
  type CurrentProblemEdges,
  type CurrentUnitEdge,
  type CurriculumFit,
  type JudgedBy,
} from "../types.ts";

export interface TxClient {
  query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount?: number | null }>;
  release(): void;
}

export interface TransactionalPool {
  connect(): Promise<TxClient>;
}

export interface ExecuteApplyOptions {
  subjectPrefix?: string;
  problemIds?: number[];
  dryRun?: boolean;
  includePending?: boolean;
  force?: boolean;
  actor: string;
  invalidateCache?: () => Promise<void>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

export async function executeApprovedApply(
  db: TransactionalPool,
  opts: ExecuteApplyOptions
): Promise<ApplySummary> {
  const dryRun = !!opts.dryRun;
  const summary: ApplySummary = {
    dryRun,
    targets: 0,
    moved: 0,
    merged: 0,
    outOfCurriculum: 0,
    skipped: {},
  };
  const pushSkip = (reason: ApplySkipReason, id: number) => {
    if (!summary.skipped[reason]) summary.skipped[reason] = [];
    summary.skipped[reason]!.push(id);
  };

  const client = await db.connect();
  try {
    await client.query("BEGIN");

    const params: unknown[] = [];
    const pendingOk = opts.includePending === true && opts.subjectPrefix === OUT_OF_CURRICULUM;
    const where: string[] = [pendingOk ? "status IN ('approved','pending')" : "status = 'approved'"];
    if (opts.subjectPrefix && opts.subjectPrefix !== "ALL") {
      if (opts.subjectPrefix === OUT_OF_CURRICULUM) {
        where.push(`COALESCE(override_unit_id, proposed_unit_id) = '${OUT_OF_CURRICULUM}'`);
      } else {
        params.push(`${opts.subjectPrefix}%`);
        where.push(`COALESCE(override_unit_id, proposed_unit_id) LIKE $${params.length}`);
      }
    }
    if (opts.problemIds?.length) {
      params.push(opts.problemIds);
      where.push(`problem_id = ANY($${params.length}::bigint[])`);
    }

    const revRes = await client.query(
      `SELECT problem_id, proposed_unit_id, override_unit_id, curriculum_fit, judged_by, reason
         FROM kg.unit_routing_reviews
        WHERE ${where.join(" AND ")}
        ORDER BY problem_id
        FOR UPDATE`,
      params
    );
    const approved: ApprovedReviewRow[] = revRes.rows.map((r) => ({
      problemId: Number(r.problem_id),
      proposedUnitId: String(r.proposed_unit_id),
      overrideUnitId: r.override_unit_id ? String(r.override_unit_id) : null,
      curriculumFit: r.curriculum_fit as CurriculumFit,
      judgedBy: r.judged_by as JudgedBy,
      reason: String(r.reason ?? ""),
    }));
    summary.targets = approved.length;

    if (approved.length === 0) {
      await client.query(dryRun ? "ROLLBACK" : "COMMIT");
      return summary;
    }

    const unitRes = await client.query(
      `SELECT id FROM kg.nodes WHERE type = 'level' AND (id LIKE 'L4-H%' OR id LIKE 'L3-MID%')`
    );
    const validUnits = new Set(unitRes.rows.map((r) => String(r.id)));

    const ids = approved.map((a) => a.problemId);
    const probRes = await client.query(
      `SELECT id, is_active, meta FROM kg.problems WHERE id = ANY($1::bigint[]) FOR UPDATE`,
      [ids]
    );
    const probMap = new Map(
      probRes.rows.map((r) => [
        Number(r.id),
        {
          isActive: Boolean(r.is_active),
          handEdited: Boolean((r.meta as Record<string, unknown> | null)?.handEdited),
        },
      ])
    );

    const ueRes = await client.query(
      `SELECT id, problem_id, unit_id, COALESCE(source, '') AS source
         FROM kg.problem_unit_edges
        WHERE problem_id = ANY($1::bigint[]) AND is_active = true
        FOR UPDATE`,
      [ids]
    );
    const ueByProb = new Map<number, CurrentUnitEdge[]>();
    for (const r of ueRes.rows) {
      const pid = Number(r.problem_id);
      if (!ueByProb.has(pid)) ueByProb.set(pid, []);
      ueByProb.get(pid)!.push({ id: Number(r.id), unitId: String(r.unit_id), source: String(r.source) });
    }

    const ceRes = await client.query(
      `SELECT pce.id, pce.problem_id, pce.concept_id, cue.unit_id, COALESCE(pce.source, '') AS source
         FROM kg.problem_concept_edges pce
         LEFT JOIN kg.concept_unit_edges cue
           ON cue.concept_id = pce.concept_id AND cue.is_active = true AND cue.is_primary = true
        WHERE pce.problem_id = ANY($1::bigint[]) AND pce.is_active = true
        FOR UPDATE OF pce`,
      [ids]
    );
    const ceByProb = new Map<number, CurrentConceptEdge[]>();
    for (const r of ceRes.rows) {
      const pid = Number(r.problem_id);
      if (!ceByProb.has(pid)) ceByProb.set(pid, []);
      ceByProb.get(pid)!.push({
        id: Number(r.id),
        conceptId: Number(r.concept_id),
        unitId: r.unit_id ? String(r.unit_id) : null,
        source: String(r.source),
      });
    }

    const appliedIds: number[] = [];

    for (const row of approved) {
      const pm = probMap.get(row.problemId);
      if (!pm) {
        pushSkip("inactive", row.problemId);
        continue;
      }
      const current: CurrentProblemEdges = {
        problemId: row.problemId,
        isActive: pm?.isActive ?? false,
        handEdited: pm?.handEdited ?? false,
        unitEdges: ueByProb.get(row.problemId) ?? [],
        conceptEdges: ceByProb.get(row.problemId) ?? [],
      };
      const plan = planApply(row, current, validUnits, {
        ignoreProtection: opts.force === true,
        ignoreInactive: opts.force === true,
      });
      if ("skip" in plan) {
        pushSkip(plan.skip, row.problemId);
        continue;
      }

      // 1. 기존 단원 엣지 비활성화 (INSERT 전에 실행해 unique 충돌 방지)
      if (plan.retireUnitEdgeIds.length > 0) {
        await client.query(
          `UPDATE kg.problem_unit_edges
              SET is_active = false, superseded_at = now(), updated_at = now()
            WHERE id = ANY($1::bigint[])`,
          [plan.retireUnitEdgeIds]
        );
      }

      // 2. 타 단원(또는 과정 외) suhak-dokbon-v1 개념 엣지 비활성화
      if (plan.retireConceptEdgeIds.length > 0) {
        await client.query(
          `UPDATE kg.problem_concept_edges
              SET is_active = false, superseded_at = now(), updated_at = now()
            WHERE id = ANY($1::bigint[])`,
          [plan.retireConceptEdgeIds]
        );
      }

      // 3. 새 단원 엣지 INSERT 또는 기존 엣지 유지(merged)
      let newEdgeId = plan.keepUnitEdgeId;
      if (plan.insertUnitId) {
        const ins = await client.query(
          `INSERT INTO kg.problem_unit_edges
             (problem_id, unit_id, relation_kind, display_order, source, judged_by, rationale, is_active)
           VALUES (
             $1, $2, 'chapter_problem',
             COALESCE((SELECT MAX(display_order) + 1 FROM kg.problem_unit_edges WHERE unit_id = $2 AND is_active), 1),
             $3, $4, $5, true
           )
           RETURNING id`,
          [row.problemId, plan.insertUnitId, P2U_SOURCE, `p2u:${opts.actor}`, row.reason.slice(0, 300)]
        );
        newEdgeId = Number(ins.rows[0]?.id ?? null);
      }

      if (newEdgeId && plan.retireUnitEdgeIds.length > 0) {
        await client.query(
          `UPDATE kg.problem_unit_edges SET superseded_by = $1 WHERE id = ANY($2::bigint[])`,
          [newEdgeId, plan.retireUnitEdgeIds]
        );
      }

      if (plan.edgeAction === "moved") summary.moved++;
      else if (plan.edgeAction === "merged") summary.merged++;
      else summary.outOfCurriculum++;

      appliedIds.push(row.problemId);
    }

    if (appliedIds.length > 0) {
      await client.query(
        `UPDATE kg.unit_routing_reviews
            SET status = 'applied', applied_at = now(), updated_at = now(),
                reviewed_by = COALESCE(reviewed_by, $2),
                reviewed_at = COALESCE(reviewed_at, now())
          WHERE problem_id = ANY($1::bigint[])`,
        [appliedIds, opts.actor]
      );
    }

    if (dryRun) {
      await client.query("ROLLBACK");
      return summary;
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  const totalApplied = summary.moved + summary.merged + summary.outOfCurriculum;
  if (totalApplied > 0) {
    const invalidate = opts.invalidateCache ?? invalidateKgCache;
    await invalidate().catch(() => {});
    const logFn = opts.writeLog ?? writeWorkLog;
    await logFn({
      category: "problem",
      action: "migrate",
      summary: `5권 교재 단원 재할당 반영: 이동 ${summary.moved}, 병합 ${summary.merged}, 과정외 ${summary.outOfCurriculum}`,
      detail: { ...summary },
      actor: opts.actor,
    }).catch(() => {});
  }

  return summary;
}
