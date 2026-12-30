import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import {
  ProblemConceptToUnitTransferError,
  transferProblemConceptToUnit,
} from "@/lib/server/problemConceptToUnitTransfer";
import { invalidateKgCache } from "@/lib/server/kgCache";

const Body = z.object({
  problemId: z.number().int().positive(),
  fromConceptId: z.number().int().positive(),
  toUnitId: z.string().trim().min(1),
  reason: z.string().trim().max(500).optional(),
});

// POST /api/math-ontology/problem-concept-unit-transfer
// 개념 예제를 단원 문제로 옮긴다(개념 엣지 soft-supersede + 단원 엣지 이동/병합).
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

  const { problemId, fromConceptId, toUnitId, reason } = parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await transferProblemConceptToUnit(
      { problemId, fromConceptId, toUnitId, reason: reason || null, actor },
      { writeLog: writeWorkLog }
    );
    await invalidateKgCache();
    return Response.json(result);
  } catch (e) {
    if (e instanceof ProblemConceptToUnitTransferError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `예제 단원 전이 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
