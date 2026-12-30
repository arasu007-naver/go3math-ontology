import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { ConceptOrderError, swapConceptWithUpper } from "@/lib/server/conceptUnitOrder";

const Body = z.object({
  unitId: z.string().trim().min(1).max(64),
  track: z.enum(["basic", "high"]),
  conceptId: z.number().int().positive(),
  upperId: z.number().int().positive(),
});

// POST /api/math-ontology/concept-swap {unitId, track, conceptId, upperId}
// 단원 안에서 개념을 위에 있는 개념과 바꾼다 → {conceptIds: 바뀐 전체 순서}
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  try {
    const actor = s.user.email || s.user.name || s.user.id;
    return Response.json({ conceptIds: await swapConceptWithUpper({ ...parsed.data, actor }) });
  } catch (e) {
    if (e instanceof ConceptOrderError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `순서 저장 실패: ${e instanceof Error ? e.message : String(e)}` }, { status: 500 });
  }
}
