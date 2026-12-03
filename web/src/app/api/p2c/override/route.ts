import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { OverrideError, saveOverride, saveSecondary } from "@/lib/server/p2cQueries";

const Body = z.object({
  problemId: z.number().int().positive(),
  conceptIds: z.array(z.string()).max(3),
  mode: z.enum(["rank", "secondary"]).optional(),
  reason: z.string().max(500),
  allowOutside: z.boolean(),
});

// POST /api/p2c/override → overridden 결과
// mode 생략/"rank": 개념 1~3개, 주/보조는 교육과정 순서로 다시 계산. mode "secondary": 보조 개념 0~2개만 덮어쓰고 주 개념은 유지.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = body.data;
    const actor = s.user.email || s.user.name;
    if (b.mode === "secondary") {
      if (b.conceptIds.length > 2) return Response.json({ error: "보조 개념은 2개까지입니다." }, { status: 400 });
      return Response.json(await saveSecondary(b.problemId, b.conceptIds, b.reason, b.allowOutside, actor));
    }
    if (b.conceptIds.length < 1) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
    return Response.json(await saveOverride(b.problemId, b.conceptIds, b.reason, b.allowOutside, actor));
  } catch (e) {
    if (e instanceof OverrideError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
