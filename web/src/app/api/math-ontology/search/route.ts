import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { searchOntologyConcepts } from "@/lib/server/mathOntologyQueries";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

const Query = z.object({
  q: z.string().trim().min(1),
  track: z.enum(["basic", "high", "all"]).optional().default("all"),
  limit: z.coerce.number().int().min(1).max(100).optional().default(30),
});

// GET /api/math-ontology/search?q=...&track=basic|high|all&limit=...
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const searchParams = new URL(request.url).searchParams;
  const bypassCache = searchParams.get("refresh") === "1";
  const rawParams = Object.fromEntries(searchParams);
  if (!rawParams.q || !rawParams.q.trim()) {
    const track = rawParams.track === "basic" || rawParams.track === "high" ? rawParams.track : "all";
    return Response.json({ q: "", track, total: 0, items: [] });
  }

  const parsed = Query.safeParse(rawParams);
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 검색 파라미터(q, track=basic|high|all, limit=1..100)가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const { q, track, limit } = parsed.data;
    const cached = await kgCached(
      kgCacheKeys.search(track, limit, q),
      async () => {
        const items = await searchOntologyConcepts(q, track, limit);
        return {
          q,
          track,
          total: items.length,
          items,
        };
      },
      { ttlSec: 300, bypassCache }
    );
    return Response.json(cached.data, { headers: kgCacheHeaders(cached) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
