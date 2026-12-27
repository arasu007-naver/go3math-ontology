import { pool } from "@/lib/server/l2oPool";
import { IdParam, plannerRoute } from "@/lib/server/plannerApi";
import { getPlannerState, reflowPlan } from "@/lib/server/plannerService";

// POST /api/planner/plans/:planId/reflow — 밀린 항목을 다시 배정
export async function POST(_request: Request, { params }: { params: Promise<{ planId: string }> }) {
  return plannerRoute(async (userId) => {
    await reflowPlan(pool, userId, IdParam.parse((await params).planId));
    return getPlannerState(pool, userId);
  });
}
