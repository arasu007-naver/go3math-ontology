import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { syncConceptFromLegacy } from "@/lib/c2w/server/legacySync";
import {
  syncConceptProblemsFromLegacy,
  syncProblemByLegacyUnitId,
  syncProblemsFromLegacy,
} from "@/lib/server/problemLegacySync";
import { invalidateKgCache } from "@/lib/server/kgCache";
import {
  propagateConceptSyncToCache,
  type ConceptSyncCacheResult,
} from "@/lib/server/kgCacheWarm";

const Body = z.object({
  conceptId: z.number().int().positive().optional(),
  problemId: z.number().int().positive().optional(),
  legacyQuestionUnitId: z.number().int().positive().optional(),
  conceptOnly: z.boolean().optional(),
});

// POST /api/graph/sync-legacy
// https://coo.qoolla.com (office-manager / admin-web) 에서 수정된 MariaDB 원본(math_concepts / question_units)을
// PostgreSQL Knowledge Graph DB (kg.math_concepts / kg.problems) 에 즉시 반영하고 Redis 캐시에 전파한다.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 conceptId, problemId, 또는 legacyQuestionUnitId 가 필요합니다." },
      { status: 400 }
    );
  }

  const { conceptId, problemId, legacyQuestionUnitId, conceptOnly } = parsed.data;
  if (!conceptId && !problemId && !legacyQuestionUnitId) {
    return Response.json(
      { error: "동기화 대상을 1개 이상 지정해야 합니다." },
      { status: 400 }
    );
  }

  const conceptSync = conceptId
    ? await syncConceptFromLegacy(pool, conceptId, undefined, {
        skipCacheInvalidate: true,
        allowTextbookOverwrite: true,
      })
    : null;
  let problemSync: { updatedIds: number[]; checkedCount: number; error?: string } | null = null;

  if (problemId) {
    problemSync = await syncProblemsFromLegacy(pool, [problemId]);
  } else if (legacyQuestionUnitId) {
    const one = await syncProblemByLegacyUnitId(pool, legacyQuestionUnitId);
    problemSync = {
      updatedIds: one.updated && one.problemId != null ? [one.problemId] : [],
      checkedCount: one.problemId != null ? 1 : 0,
      error: one.error,
    };
  } else if (conceptId && !conceptOnly) {
    problemSync = await syncConceptProblemsFromLegacy(pool, conceptId);
  }

  const errors = [conceptSync?.error, problemSync?.error].filter(
    (msg): msg is string => Boolean(msg)
  );
  const ok = errors.length === 0;

  let cacheResult: ConceptSyncCacheResult | null = null;
  if (conceptId && ok) {
    // PG가 이미 최신이었더라도 Redis 캐시가 구버전일 수 있으므로 해당 개념의 단원 캐시를 항상 Redis에 전파한다.
    cacheResult = await propagateConceptSyncToCache({
      conceptId,
      includeProblems: !conceptOnly,
    });
  } else if (conceptSync?.updated || (problemSync?.updatedIds.length ?? 0) > 0) {
    await invalidateKgCache();
  }

  return Response.json(
    {
      ok,
      conceptUpdated: conceptSync?.updated ?? false,
      problemsUpdatedCount: problemSync?.updatedIds.length ?? 0,
      updatedProblemIds: problemSync?.updatedIds ?? [],
      concept: cacheResult?.concept ?? null,
      cache: cacheResult
        ? {
            mode: cacheResult.mode,
            backend: cacheResult.backend,
            version: cacheResult.version,
            updatedKeys: cacheResult.updatedKeys,
            clearedSearchKeys: cacheResult.clearedSearchKeys,
            affectedChapters: cacheResult.affectedChapters,
          }
        : null,
      ...(errors[0] ? { error: errors[0] } : {}),
      errors,
    },
    { status: ok ? 200 : 502 }
  );
}
