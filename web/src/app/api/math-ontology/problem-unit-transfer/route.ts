import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import { ProblemUnitTransferError, transferProblemUnit } from "@/lib/server/problemUnitTransfer";
import { invalidateKgCache } from "@/lib/server/kgCache";

const Body = z.object({
  problemId: z.number().int().positive(),
  fromUnitId: z.string().trim().min(1),
  toUnitId: z.string().trim().min(1),
  reason: z.string().trim().max(500).optional(),
});

// POST /api/math-ontology/problem-unit-transfer
// 단원 문제를 다른 단원으로 전이한다(kg.problem_unit_edges soft-supersede).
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

  const { problemId, fromUnitId, toUnitId, reason } = parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await transferProblemUnit(
      {
        problemId,
        fromUnitId,
        toUnitId,
        reason: reason || null,
        actor,
      },
      { writeLog: writeWorkLog }
    );
    await invalidateKgCache();
    return Response.json(result);
  } catch (e) {
    if (e instanceof ProblemUnitTransferError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `단원 문제 전이 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
