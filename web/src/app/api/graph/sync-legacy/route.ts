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

const Body = z.object({
  conceptId: z.number().int().positive().optional(),
  problemId: z.number().int().positive().optional(),
  legacyQuestionUnitId: z.number().int().positive().optional(),
});

// POST /api/graph/sync-legacy
// https://coo.qoolla.com (office-manager) 에서 수정된 MariaDB 원본(math_concepts / question_units)을
// PostgreSQL Knowledge Graph DB (kg.math_concepts / kg.problems) 에 즉시 전파한다.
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

  const { conceptId, problemId, legacyQuestionUnitId } = parsed.data;
  if (!conceptId && !problemId && !legacyQuestionUnitId) {
    return Response.json(
      { error: "동기화 대상을 1개 이상 지정해야 합니다." },
      { status: 400 }
    );
  }

  const conceptSync = conceptId ? await syncConceptFromLegacy(pool, conceptId) : null;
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
  } else if (conceptId) {
    problemSync = await syncConceptProblemsFromLegacy(pool, conceptId);
  }

  if (conceptSync?.updated || (problemSync?.updatedIds.length ?? 0) > 0) {
    await invalidateKgCache();
  }

  return Response.json({
    ok: !conceptSync?.error && !problemSync?.error,
    conceptUpdated: conceptSync?.updated ?? false,
    problemsUpdatedCount: problemSync?.updatedIds.length ?? 0,
    updatedProblemIds: problemSync?.updatedIds ?? [],
    errors: [conceptSync?.error, problemSync?.error].filter(Boolean),
  });
}
