import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { OverrideError, saveAssign } from "@/lib/server/i2cQueries";

const Body = z.object({ indexId: z.number().int().positive(), conceptId: z.string().min(1), role: z.enum(["primary", "secondary"]) });

// POST /api/i2c/assign → 개념 검색 독·"결정" 버튼에서 주/관련 개념을 직접 지정(overridden/manual)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = body.data;
    return Response.json(await saveAssign(b.indexId, b.conceptId, b.role, s.user.email || s.user.name));
  } catch (e) {
    if (e instanceof OverrideError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
