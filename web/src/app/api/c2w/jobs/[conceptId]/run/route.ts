import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { planStep, startStep } from "@/lib/server/c2wImageService";
import { conceptIdParam, errorResponse } from "../../../respond";

const Step = z.enum(["render", "compose"]);

// GET /api/c2w/jobs/[conceptId]/run?step=render|compose → 실행 가능 여부·막는 이유·패널 수·예상 비용·예산
export async function GET(request: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]/run">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  const step = Step.safeParse(new URL(request.url).searchParams.get("step"));
  if (!id || !step.success) return Response.json({ error: "conceptId 와 step(render|compose)이 필요합니다." }, { status: 400 });
  try {
    return Response.json(await planStep(id, step.data));
  } catch (e) {
    return errorResponse(e);
  }
}

const Body = z.object({ step: Step, confirmedUsd: z.number().nonnegative().optional() });

// POST /api/c2w/jobs/[conceptId]/run { step, confirmedUsd } → 렌더(script_approved 만, 유료 호출은 확인 필요)·합성(rendered 만) 시작
export async function POST(request: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]/run">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!id || !body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await startStep(id, body.data.step, { confirmedUsd: body.data.confirmedUsd }, s.user.email || s.user.name), { status: 202 });
  } catch (e) {
    return errorResponse(e);
  }
}
