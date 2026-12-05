import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { OverrideError, saveOverride } from "@/lib/server/i2cQueries";

const Body = z.object({
  indexId: z.number().int().positive(),
  primary: z.string().min(1).nullable(), // null = 개념 없음
  secondary: z.array(z.string().min(1)).max(2),
  reason: z.string().max(500),
  allowOutside: z.boolean(),
});

// POST /api/i2c/override → overridden 결과(수정 전·후는 i2c.manual_override 에 남는다). applied 행은 409.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = body.data;
    return Response.json(await saveOverride(b.indexId, b.primary, b.secondary, b.reason, b.allowOutside, s.user.email || s.user.name));
  } catch (e) {
    if (e instanceof OverrideError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
