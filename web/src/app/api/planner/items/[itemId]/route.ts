import { z } from "zod";
import { isIsoDate } from "@/lib/planner/plan";
import { pool } from "@/lib/server/l2oPool";
import { IdParam, plannerRoute, readBody } from "@/lib/server/plannerApi";
import { getItemContent, getPlannerState, moveItem, setItemResult } from "@/lib/server/plannerService";

type Ctx = { params: Promise<{ itemId: string }> };

const Patch = z.union([
  z.strictObject({ result: z.enum(["done", "wrong"]).nullable() }),
  z.strictObject({ date: z.string().refine(isIsoDate, "날짜는 YYYY-MM-DD 형식이어야 합니다.") }),
]);

// GET /api/planner/items/:itemId — 개념 또는 문제 본문
export async function GET(_request: Request, { params }: Ctx) {
  return plannerRoute(async (userId) => getItemContent(pool, userId, IdParam.parse((await params).itemId)));
}

// PATCH /api/planner/items/:itemId — {result} 완료·오답 표시, {date} 다른 날로 옮기기
export async function PATCH(request: Request, { params }: Ctx) {
  return plannerRoute(async (userId) => {
    const itemId = IdParam.parse((await params).itemId);
    const patch = Patch.parse(await readBody(request));
    if ("date" in patch) await moveItem(pool, userId, itemId, patch.date);
    else await setItemResult(pool, userId, itemId, patch.result);
    return getPlannerState(pool, userId);
  });
}
