import { requireSession } from "@/lib/server/auth";
import { getM2cView } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/jobs/[jobId] → 작업 상태(폴링)
export async function GET(_request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const job = getM2cView((await ctx.params).jobId);
  if (!job) return Response.json({ error: "작업이 없습니다." }, { status: 404 });
  return Response.json({ job });
}
