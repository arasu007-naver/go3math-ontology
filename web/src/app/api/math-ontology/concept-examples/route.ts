import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import { ConceptExampleError, registerConceptExamples } from "@/lib/server/conceptExampleRegister";
import { propagateProblemTransferToCache } from "@/lib/server/kgCacheWarm";

const Body = z.object({
  conceptId: z.number().int().positive(),
  problemIds: z.array(z.number().int().positive()).min(1).max(200),
});

// POST /api/math-ontology/concept-examples
// 골라낸 문제를 개념의 예제로 등록한다(kg.problem_concept_edges 에 새 엣지 추가).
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

  const { conceptId, problemIds } = parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await registerConceptExamples({ conceptId, problemIds, actor }, { writeLog: writeWorkLog });
    try {
      await propagateProblemTransferToCache({ fromConceptId: conceptId, toConceptId: conceptId });
    } catch (e) {
      console.error("[concept-examples] 캐시 갱신 실패", e);
    }
    return Response.json(result);
  } catch (e) {
    if (e instanceof ConceptExampleError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `예제 등록 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
