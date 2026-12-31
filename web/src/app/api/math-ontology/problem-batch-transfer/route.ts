import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import {
  BatchProblemTransferError,
  transferProblemsBatch,
} from "@/lib/server/problemBatchTransfer";
import { propagateProblemTransferToCache } from "@/lib/server/kgCacheWarm";
import { invalidateKgCache } from "@/lib/server/kgCache";

const TargetSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("concept"),
    conceptId: z.number().int().positive(),
  }),
  z.object({
    kind: z.literal("unit"),
    unitId: z.string().trim().min(1),
  }),
]);

const Body = z
  .object({
    exampleProblemIds: z.array(z.number().int().positive()).max(200).optional().default([]),
    candidateProblemIds: z.array(z.number().int().positive()).max(200).optional().default([]),
    fromConceptId: z.number().int().positive().nullable().optional(),
    fromUnitId: z.string().trim().min(1).nullable().optional(),
    target: TargetSchema,
    reason: z.string().trim().max(500).optional(),
  })
  .refine(
    (d) => {
      const total = new Set([...d.exampleProblemIds, ...d.candidateProblemIds]).size;
      return total >= 1 && total <= 200;
    },
    {
      message: "전이할 문제(exampleProblemIds 또는 candidateProblemIds)는 1개 이상 200개 이하이어야 합니다.",
    }
  );

// POST /api/math-ontology/problem-batch-transfer
// 선택한 여러 문제(개념의 기존 예제 + 후보 문제 포함)를 하나의 개념 또는 단원으로 일괄 전이한다.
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

  const { exampleProblemIds, candidateProblemIds, fromConceptId, fromUnitId, target, reason } =
    parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await transferProblemsBatch(
      {
        exampleProblemIds,
        candidateProblemIds,
        fromConceptId: fromConceptId ?? null,
        fromUnitId: fromUnitId ?? null,
        target,
        reason: reason || null,
        actor,
      },
      { writeLog: writeWorkLog }
    );

    try {
      if (target.kind === "concept") {
        await propagateProblemTransferToCache({
          fromConceptId: fromConceptId ?? target.conceptId,
          toConceptId: target.conceptId,
        });
      } else {
        await invalidateKgCache();
      }
    } catch (e) {
      console.error("[problem-batch-transfer] 캐시 갱신 실패", e);
    }

    return Response.json(result);
  } catch (e) {
    if (e instanceof BatchProblemTransferError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `일괄 개념 전이 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
