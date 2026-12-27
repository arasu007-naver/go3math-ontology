import { pool } from "@/lib/server/l2oPool";
import { PlanBody, plannerRoute, readBody } from "@/lib/server/plannerApi";
import { createPlan, getPlannerState } from "@/lib/server/plannerService";

// GET /api/planner/plans — 내 플래너 전체와 항목
export async function GET() {
  return plannerRoute((userId) => getPlannerState(pool, userId));
}

// POST /api/planner/plans — 단원 하나의 플래너를 만들어 저장
export async function POST(request: Request) {
  return plannerRoute(async (userId) => {
    const planId = await createPlan(pool, userId, PlanBody.parse(await readBody(request)));
    return { planId, state: await getPlannerState(pool, userId) };
  });
}
