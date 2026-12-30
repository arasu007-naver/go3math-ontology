import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { orderUnitConcepts } from "@/lib/server/conceptUnitOrder";
import { getChapterConcepts } from "@/lib/server/mathOntologyQueries";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

const Query = z.object({
  unitId: z.string().trim().min(1),
  track: z.enum(["basic", "high"]),
  order: z.enum(["learning"]).optional(),
});

// GET /api/math-ontology/chapter-concepts?unitId=...&track=basic|high[&order=learning]
// order=learning 이면 선수 개념을 먼저 놓고, 사람이 바꾼 순서가 있으면 그 순서를 쓴다. 없으면 주 단원 개념 먼저, 그다음 개념 id 순.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const searchParams = new URL(request.url).searchParams;
  const bypassCache = searchParams.get("refresh") === "1";
  const parsed = Query.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 unitId 와 track(basic|high) 파라미터가 필요합니다. order 는 learning 만 됩니다." },
      { status: 400 }
    );
  }

  try {
    const { unitId, track, order } = parsed.data;
    const cached = await kgCached(
      kgCacheKeys.chapterConcepts(track, unitId),
      async () => {
        const concepts = await getChapterConcepts(unitId, track);
        return {
          unitId,
          track,
          total: concepts.length,
          concepts,
        };
      },
      { bypassCache }
    );
    const data =
      order === "learning"
        ? { ...cached.data, concepts: await orderUnitConcepts(unitId, cached.data.concepts) }
        : cached.data;
    return Response.json(data, { headers: kgCacheHeaders(cached) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
