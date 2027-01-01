import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { runP2uClassification } from "@/lib/p2u/server/runner";

const RunBodySchema = z.object({
  unitId: z.string().trim().min(1).max(64),
  onlyUnreviewed: z.boolean().optional(),
  limit: z.number().int().min(1).max(300).optional(),
});

export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const raw = await request.json().catch(() => null);
  const parsed = RunBodySchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "유효한 unitId가 필요합니다.", issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const summary = await runP2uClassification(pool, {
      unitIds: [parsed.data.unitId],
      onlyUnreviewed: parsed.data.onlyUnreviewed ?? true,
      limit: parsed.data.limit,
      concurrency: 5,
      dryRun: false,
    });
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    return Response.json({ error: `단원 AI 분류 실행 실패: ${(err as Error).message}` }, { status: 500 });
  }
}
