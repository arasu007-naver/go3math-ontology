import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { getConceptProblems } from "@/lib/server/kgGraphQueries";
import { syncConceptProblemsFromLegacy } from "@/lib/server/problemLegacySync";
import { normalizeProblemDto } from "@/lib/server/mathOntologyQueries";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

const Query = z.object({
  conceptId: z.coerce.number().int().positive(),
});

// GET /api/math-ontology/concept-problems?conceptId=...(&refresh=1) — 특정 개념의 예제·개념연관문제 목록
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const searchParams = new URL(request.url).searchParams;
  const bypassCache = searchParams.get("refresh") === "1";
  const parsed = Query.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return Response.json({ error: "유효한 conceptId 가 필요합니다." }, { status: 400 });
  }

  try {
    const { conceptId } = parsed.data;
    const cached = await kgCached(
      kgCacheKeys.conceptProblems(conceptId),
      async () => {
        let syncedCount = 0;
        try {
          const sync = await syncConceptProblemsFromLegacy(pool, conceptId);
          syncedCount = sync.updatedIds.length;
        } catch {
          syncedCount = 0;
        }
        const rawProblems = await getConceptProblems(conceptId);
        const problems = rawProblems.map(normalizeProblemDto);
        return {
          conceptId,
          total: problems.length,
          syncedCount,
          problems,
        };
      },
      { ttlSec: 600, bypassCache }
    );

    return Response.json(cached.data, { headers: kgCacheHeaders(cached) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
