import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { startM2cRender } from "@/lib/server/md2cartoonService";

const Body = z.object({ confirmedUsd: z.number().nonnegative().optional() });

// POST /api/md2cartoon/jobs/[jobId]/render { confirmedUsd } → 렌더·합성 시작(백그라운드)
export async function POST(request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]/render">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse((await request.json().catch(() => ({}))) ?? {});
  if (!body.success) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  const r = await startM2cRender((await ctx.params).jobId, { confirmedUsd: body.data.confirmedUsd });
  return NextResponse.json(r.body, { status: r.status });
}
