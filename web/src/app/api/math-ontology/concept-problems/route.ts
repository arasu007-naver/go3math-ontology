import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { getConceptProblems } from "@/lib/server/kgGraphQueries";
import { syncConceptProblemsFromLegacy } from "@/lib/server/problemLegacySync";
import { normalizeProblemDto } from "@/lib/server/mathOntologyQueries";

const Query = z.object({
  conceptId: z.coerce.number().int().positive(),
});

// GET /api/math-ontology/concept-problems?conceptId=... — 특정 개념의 예제·개념연관문제 목록
// 조회 전 MariaDB question_units 원본 수정이 있으면 자동 동기화하며, MariaDB 미연결 시에도 PG 조회는 정상 동작한다.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return Response.json({ error: "유효한 conceptId 가 필요합니다." }, { status: 400 });
  }

  try {
    let syncedCount = 0;
    try {
      const sync = await syncConceptProblemsFromLegacy(pool, parsed.data.conceptId);
      syncedCount = sync.updatedIds.length;
    } catch {
      syncedCount = 0;
    }

    const rawProblems = await getConceptProblems(parsed.data.conceptId);
    const problems = rawProblems.map(normalizeProblemDto);
    return Response.json({
      conceptId: parsed.data.conceptId,
      total: problems.length,
      syncedCount,
      problems,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
