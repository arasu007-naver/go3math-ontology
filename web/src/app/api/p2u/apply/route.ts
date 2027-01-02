import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { executeApprovedApply } from "@/lib/p2u/server/applyExec";

const ApplyBodySchema = z.object({
  subjectPrefix: z.string().trim().optional(),
  problemIds: z.array(z.number().int().positive()).max(500).optional(),
  dryRun: z.boolean().optional(),
  includePending: z.boolean().optional(),
  force: z.boolean().optional(),
});

export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const raw = await request.json().catch(() => ({}));
  const parsed = ApplyBodySchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "요청 본문이 올바르지 않습니다.", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.includePending === true && parsed.data.subjectPrefix !== "OUT_OF_CURRICULUM") {
    return Response.json(
      { error: "includePending은 과정 외(OUT_OF_CURRICULUM)에서만 사용할 수 있습니다." },
      { status: 400 }
    );
  }

  if (parsed.data.force === true && parsed.data.includePending === true) {
    return Response.json({ error: "force와 includePending은 함께 사용할 수 없습니다." }, { status: 400 });
  }

  const actor = s.user?.email || s.user?.name || s.user?.id || "unknown";
  try {
    const summary = await executeApprovedApply(pool, {
      subjectPrefix: parsed.data.subjectPrefix,
      problemIds: parsed.data.problemIds,
      dryRun: parsed.data.dryRun,
      includePending: parsed.data.includePending,
      force: parsed.data.force,
      actor,
    });
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    return Response.json({ error: `단원 재할당 반영 실패: ${(err as Error).message}` }, { status: 500 });
  }
}
