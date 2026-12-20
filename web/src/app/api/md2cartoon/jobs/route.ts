import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { startM2cJob } from "@/lib/server/md2cartoonService";
import { errorResponse } from "../../c2w/respond";

const Body = z.object({ title: z.string().min(1).max(200), md: z.string().min(1).max(200000), script: z.string().min(1).max(200000) });

// POST /api/md2cartoon/jobs { title, md, script } → 개념 없는 웹툰 작업 시작(스토리보드 단계, 백그라운드)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "title, md, script(각 1~200000자)가 필요합니다." }, { status: 400 });
  try {
    return Response.json({ job: await startM2cJob(body.data, s.user.email || s.user.name) }, { status: 202 });
  } catch (e) {
    return errorResponse(e);
  }
}
