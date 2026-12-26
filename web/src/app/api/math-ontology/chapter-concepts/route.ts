import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { getChapterConcepts } from "@/lib/server/mathOntologyQueries";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

const Query = z.object({
  unitId: z.string().trim().min(1),
  track: z.enum(["basic", "high"]),
});

// GET /api/math-ontology/chapter-concepts?unitId=...&track=basic|high
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const searchParams = new URL(request.url).searchParams;
  const bypassCache = searchParams.get("refresh") === "1";
  const parsed = Query.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 unitId 와 track(basic|high) 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const { unitId, track } = parsed.data;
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
    return Response.json(cached.data, { headers: kgCacheHeaders(cached) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
