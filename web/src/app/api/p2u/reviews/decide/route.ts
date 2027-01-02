import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { bulkApproveAutoReady, decideReview } from "@/lib/p2u/server/store";

const SingleSchema = z.object({
  mode: z.literal("single"),
  problemId: z.number().int().positive(),
  status: z.enum(["approved", "rejected", "pending", "on_hold"]),
  overrideUnitId: z.string().trim().min(1).max(64).nullable().optional(),
});

const BulkSchema = z.object({
  mode: z.literal("bulk_auto_ready"),
  subjectPrefix: z.string().trim().optional(),
});

const BodySchema = z.discriminatedUnion("mode", [SingleSchema, BulkSchema]);

export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const raw = await request.json().catch(() => null);
  const parsed = BodySchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "요청 본문이 올바르지 않습니다.", issues: parsed.error.issues }, { status: 400 });
  }

  const actor = s.user?.email || s.user?.name || s.user?.id || "unknown";
  try {
    if (parsed.data.mode === "bulk_auto_ready") {
      const res = await bulkApproveAutoReady(pool, {
        subjectPrefix: parsed.data.subjectPrefix,
        actor,
      });
      return Response.json({ ok: true, ...res });
    }
    await decideReview(pool, {
      problemId: parsed.data.problemId,
      status: parsed.data.status,
      overrideUnitId: parsed.data.overrideUnitId,
      actor,
    });
    return Response.json({ ok: true, problemId: parsed.data.problemId, status: parsed.data.status });
  } catch (err) {
    return Response.json({ error: `검토 결정 저장 실패: ${(err as Error).message}` }, { status: 500 });
  }
}
