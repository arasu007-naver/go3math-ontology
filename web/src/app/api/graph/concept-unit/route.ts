import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { moveConceptUnit } from "@/lib/server/conceptUnit";
import { OverrideError } from "@/lib/server/l2oOverride";
import { invalidateKgCache } from "@/lib/server/kgCache";

const Body = z.object({
  conceptId: z.number().int().positive(),
  unitId: z.string().min(1).max(64),
  reason: z.string().trim().max(500).optional(),
});

// POST /api/graph/concept-unit {conceptId, unitId, reason?} → 개념의 주단원 변경
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: body.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: body.error.issues }, { status: 400 });
  try {
    const result = await moveConceptUnit(body.data.conceptId, body.data.unitId, body.data.reason || null, s.user.email || s.user.name);
    await invalidateKgCache();
    return Response.json(result);
  } catch (e) {
    if (e instanceof OverrideError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `단원 변경 실패: ${e instanceof Error ? e.message : String(e)}` }, { status: 500 });
  }
}
