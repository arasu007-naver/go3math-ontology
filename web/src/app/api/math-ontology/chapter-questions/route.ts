import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { syncProblemsFromLegacy } from "@/lib/server/problemLegacySync";
import {
  getChapterQuestionProblemIds,
  getChapterQuestions,
} from "@/lib/server/mathOntologyQueries";

const Query = z.object({
  unitId: z.string().trim().min(1),
});

// GET /api/math-ontology/chapter-questions?unitId=... — 단원별 단원문제 목록
// 조회 전 MariaDB question_units 원본 변경 사항을 동기화하며, MariaDB 미연결 시에도 정상 응답한다.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return Response.json({ error: "유효한 unitId 파라미터가 필요합니다." }, { status: 400 });
  }

  try {
    let syncedCount = 0;
    try {
      const problemIds = await getChapterQuestionProblemIds(parsed.data.unitId);
      if (problemIds.length > 0) {
        const sync = await syncProblemsFromLegacy(pool, problemIds);
        syncedCount = sync.updatedIds.length;
      }
    } catch {
      syncedCount = 0;
    }

    const result = await getChapterQuestions(parsed.data.unitId, syncedCount);
    if (!result) {
      return Response.json(
        { error: `단원을 찾을 수 없습니다: ${parsed.data.unitId}` },
        { status: 404 }
      );
    }

    return Response.json(result);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
