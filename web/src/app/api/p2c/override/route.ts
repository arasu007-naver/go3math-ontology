import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { OverrideError, saveOverride } from "@/lib/server/p2cQueries";

const Body = z.object({
  problemId: z.number().int().positive(),
  conceptIds: z.array(z.string()).min(1).max(3),
  reason: z.string().max(500),
  allowOutside: z.boolean(),
});

// POST /api/p2c/override → overridden 결과(주/보조는 교육과정 순서로 다시 계산)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = body.data;
    return Response.json(await saveOverride(b.problemId, b.conceptIds, b.reason, b.allowOutside, s.user.email || s.user.name));
  } catch (e) {
    if (e instanceof OverrideError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
