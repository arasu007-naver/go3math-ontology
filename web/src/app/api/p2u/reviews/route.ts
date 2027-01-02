import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { listReviews } from "@/lib/p2u/server/store";

const QuerySchema = z.object({
  subject: z.string().trim().optional(),
  bucket: z.enum(["auto_ready", "needs_review"]).optional(),
  status: z.enum(["pending", "approved", "rejected", "applied", "on_hold"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const url = new URL(request.url);
  const parsed = QuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return Response.json({ error: "요청 파라미터가 올바르지 않습니다.", issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const data = await listReviews(pool, {
      subjectPrefix: parsed.data.subject,
      bucket: parsed.data.bucket,
      status: parsed.data.status,
      limit: parsed.data.limit,
      offset: parsed.data.offset,
    });
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: `검토 목록 조회 실패: ${(err as Error).message}` }, { status: 500 });
  }
}
