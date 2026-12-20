import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { startM2cRender } from "@/lib/server/md2cartoonService";
import { errorResponse } from "../../../../c2w/respond";

const Body = z.object({ confirmedUsd: z.number().nonnegative().optional() });

// POST /api/md2cartoon/jobs/[jobId]/render { confirmedUsd } → 렌더·합성 시작(백그라운드)
export async function POST(request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]/render">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse((await request.json().catch(() => ({}))) ?? {});
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await startM2cRender((await ctx.params).jobId, { confirmedUsd: body.data.confirmedUsd }), { status: 202 });
  } catch (e) {
    return errorResponse(e);
  }
}
