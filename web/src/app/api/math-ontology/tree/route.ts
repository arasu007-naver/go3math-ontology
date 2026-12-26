import { requireSession } from "@/lib/server/auth";
import { getMathOntologyTree } from "@/lib/server/mathOntologyQueries";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

// GET /api/math-ontology/tree — 학생용 Go3 Math 온톨로지 계층 트리 (기본 과정 6과목 / 고등학교 과정 7과목)
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const bypassCache = new URL(request.url).searchParams.get("refresh") === "1";

  try {
    const cached = await kgCached(
      kgCacheKeys.tree(),
      () => getMathOntologyTree(),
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
