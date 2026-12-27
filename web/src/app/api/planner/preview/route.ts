import { pool } from "@/lib/server/l2oPool";
import { PlanBody, plannerRoute, readBody } from "@/lib/server/plannerApi";
import { previewPlan } from "@/lib/server/plannerService";

// POST /api/planner/preview — 저장하지 않고 총 유닛과 종료일만 계산
export async function POST(request: Request) {
  return plannerRoute(async (userId) => previewPlan(pool, userId, PlanBody.parse(await readBody(request))));
}
