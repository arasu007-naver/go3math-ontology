import { pool } from "@/lib/server/l2oPool";
import { IdParam, plannerRoute } from "@/lib/server/plannerApi";
import { deletePlan, getPlannerState } from "@/lib/server/plannerService";

// DELETE /api/planner/plans/:planId — 목록에서 뺀다(기록은 deleted_at 으로 남긴다)
export async function DELETE(_request: Request, { params }: { params: Promise<{ planId: string }> }) {
  return plannerRoute(async (userId) => {
    await deletePlan(pool, userId, IdParam.parse((await params).planId));
    return getPlannerState(pool, userId);
  });
}
