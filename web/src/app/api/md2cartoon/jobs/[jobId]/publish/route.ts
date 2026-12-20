import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { publishM2cJob } from "@/lib/server/md2cartoonService";

const Body = z.object({
  title: z.string().min(1).max(200),
  fileName: z.string().min(1).max(200),
  rangeTitle: z.string().min(1).max(300),
  range: z.object({ from: z.number().int().min(1), to: z.number().int().min(1) }).refine((r) => r.to >= r.from).optional(),
  kind: z.enum(["story", "concept"]),
  sourceMd: z.string().min(1).max(200000),
  script: z.string().min(1).max(200000),
});

// POST /api/md2cartoon/jobs/[jobId]/publish → 끝난 웹툰 작업을 영구 저장소·DB 에 게시(v1)
export async function POST(request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]/publish">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: `잘못된 요청입니다: ${body.error.issues[0]?.path.join(".") || "본문"}` }, { status: 400 });
  const r = await publishM2cJob((await ctx.params).jobId, { ...body.data, actor: s.user.email || s.user.name || "unknown" });
  return NextResponse.json(r.body, { status: r.status });
}
