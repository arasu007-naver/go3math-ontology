import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { getOntologyConceptLocation } from "@/lib/server/mathOntologyQueries";

const Query = z.object({
  conceptId: z.coerce.number().int().positive(),
});

// GET /api/math-ontology/concept-location?conceptId=63
// 개념 ID 로 온톨로지 트리상의 위치(trackId, subjectId, chapterUnitId)와 개념 DTO 를 조회한다.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 양의 정수 conceptId 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const location = await getOntologyConceptLocation(parsed.data.conceptId);
    if (!location) {
      return Response.json(
        { error: `개념 #${parsed.data.conceptId}을(를) 온톨로지 트리에서 찾을 수 없습니다.` },
        { status: 404 }
      );
    }
    return Response.json(location);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
