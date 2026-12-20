import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { getM2cJob } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/jobs/[jobId] → 작업 상태(폴링)
export async function GET(_request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const r = getM2cJob((await ctx.params).jobId);
  return NextResponse.json(r.body, { status: r.status });
}
