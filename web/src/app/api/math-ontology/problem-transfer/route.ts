import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import { ProblemTransferError, transferProblemConcept } from "@/lib/server/problemConceptTransfer";
import { propagateProblemTransferToCache } from "@/lib/server/kgCacheWarm";

const Body = z.object({
  problemId: z.number().int().positive(),
  fromConceptId: z.number().int().positive(),
  toConceptId: z.number().int().positive(),
  reason: z.string().trim().max(500).optional(),
});

// POST /api/math-ontology/problem-transfer
// 오배정된 개념 예제를 다른 개념으로 전이한다(kg.problem_concept_edges soft-supersede).
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { problemId, fromConceptId, toConceptId, reason } = parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await transferProblemConcept(
      {
        problemId,
        fromConceptId,
        toConceptId,
        reason: reason || null,
        actor,
      },
      { writeLog: writeWorkLog }
    );
    await propagateProblemTransferToCache({
      fromConceptId,
      toConceptId,
    });
    return Response.json(result);
  } catch (e) {
    if (e instanceof ProblemTransferError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `예제 개념 전이 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
