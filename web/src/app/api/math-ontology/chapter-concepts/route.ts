import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { getChapterConcepts } from "@/lib/server/mathOntologyQueries";

const Query = z.object({
  unitId: z.string().trim().min(1),
  track: z.enum(["basic", "high"]),
});

// GET /api/math-ontology/chapter-concepts?unitId=...&track=basic|high
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 unitId 와 track(basic|high) 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const concepts = await getChapterConcepts(parsed.data.unitId, parsed.data.track);
    return Response.json({
      unitId: parsed.data.unitId,
      track: parsed.data.track,
      total: concepts.length,
      concepts,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
