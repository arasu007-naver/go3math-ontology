import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { getConceptProblems } from "@/lib/server/kgGraphQueries";
import { syncConceptProblemsFromLegacy } from "@/lib/server/problemLegacySync";

const Query = z.object({
  conceptId: z.coerce.number().int().positive(),
});

// GET /api/graph/concept-problems?conceptId=... — 특정 수학 개념에 연결된 예제·개념연관문제 목록
// 조회 전 MariaDB question_units 원본 수정(coo.qoolla.com)을 kg.problems 로 자동 전파한다.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return Response.json({ error: "유효한 conceptId 가 필요합니다." }, { status: 400 });
  }

  try {
    const sync = await syncConceptProblemsFromLegacy(pool, parsed.data.conceptId);
    const problems = await getConceptProblems(parsed.data.conceptId);
    return Response.json({
      conceptId: parsed.data.conceptId,
      total: problems.length,
      syncedCount: sync.updatedIds.length,
      problems,
    });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
