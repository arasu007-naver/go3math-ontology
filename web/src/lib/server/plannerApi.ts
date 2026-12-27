import { z } from "zod";
import { isIsoDate } from "@/lib/planner/plan";
import { requireSession } from "@/lib/server/auth";
import { PlannerError } from "@/lib/server/plannerService";

export const PlanBody = z.object({
  unitId: z.string().trim().min(1),
  startDate: z.string().refine(isIsoDate, "시작일은 YYYY-MM-DD 형식이어야 합니다."),
  options: z.object({
    conceptIds: z.array(z.number().int().positive()).min(1, "개념을 하나 이상 골라 주세요.").max(500).nullable(),
    includeConcepts: z.boolean(),
    examplesPerConcept: z.number().int().min(0).max(10),
    chapterProblems: z.number().int().min(0).max(100),
    exam3: z.number().int().min(0).max(100),
    exam4: z.number().int().min(0).max(100),
    includeProofs: z.boolean(),
  }),
  weekdayLimits: z.array(z.number().int()).length(7),
});

export const IdParam = z.coerce.number().int().positive();

// 세션 확인과 오류 응답을 한곳에서 처리한다
export async function plannerRoute(fn: (userId: string) => Promise<unknown>): Promise<Response> {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    return Response.json(await fn(s.user.id));
  } catch (e) {
    if (e instanceof PlannerError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof z.ZodError) return Response.json({ error: e.issues[0]?.message ?? "잘못된 요청입니다." }, { status: 400 });
    if ((e as { code?: string }).code === "42P01")
      return Response.json({ error: "플래너 테이블이 없습니다. npm run db:planner 를 먼저 실행해 주세요." }, { status: 503 });
    console.error("planner", e);
    return Response.json({ error: "플래너 요청을 처리하지 못했습니다." }, { status: 500 });
  }
}

export const readBody = (request: Request) => request.json().catch(() => null);
