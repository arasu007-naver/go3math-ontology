import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { syncProblemsFromLegacy } from "@/lib/server/problemLegacySync";
import {
  getChapterQuestionProblemIds,
  getChapterQuestions,
} from "@/lib/server/mathOntologyQueries";
import { candidateTransferredIds } from "@/lib/server/conceptExampleRegister";
import { kgCached, kgCacheHeaders, kgCacheKeys } from "@/lib/server/kgCache";

const Query = z.object({
  unitId: z.string().trim().min(1),
  candidates: z.literal("1").optional(),
});

// GET /api/math-ontology/chapter-questions?unitId=...(&refresh=1) — 단원별 단원문제 목록
// candidates=1 이면 개념 예제 화면의 후보 문제용으로, 개념으로 전이한 문제를 뺀다(캐시 밖에서 매번 거른다).
// 기본 조회는 Redis KG 캐시를 우선 사용하고, 캐시 미스 또는 refresh=1 시 MariaDB 원본 동기화 후 PG 조회·캐싱한다.
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const searchParams = new URL(request.url).searchParams;
  const bypassCache = searchParams.get("refresh") === "1";
  const parsed = Query.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return Response.json({ error: "유효한 unitId 파라미터가 필요합니다. candidates 는 1 만 됩니다." }, { status: 400 });
  }

  try {
    const { unitId } = parsed.data;
    const cached = await kgCached(
      kgCacheKeys.chapterQuestions(unitId),
      async () => {
        let syncedCount = 0;
        try {
          const problemIds = await getChapterQuestionProblemIds(unitId);
          if (problemIds.length > 0) {
            const sync = await syncProblemsFromLegacy(pool, problemIds);
            syncedCount = sync.updatedIds.length;
          }
        } catch {
          syncedCount = 0;
        }
        return getChapterQuestions(unitId, syncedCount);
      },
      { bypassCache }
    );

    if (!cached.data) {
      return Response.json(
        { error: `단원을 찾을 수 없습니다: ${unitId}` },
        { status: 404 }
      );
    }

    let data = cached.data;
    if (parsed.data.candidates) {
      const moved = await candidateTransferredIds(pool, data.problems.map((p) => p.id));
      const problems = data.problems.filter((p) => !moved.has(p.id));
      data = { ...data, problems, total: problems.length };
    }
    return Response.json(data, { headers: kgCacheHeaders(cached) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
