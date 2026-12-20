import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeCartoonScript } from "@/lib/server/md2cartoonService";
import { errorResponse } from "../../c2w/respond";

const Body = z.object({ kind: z.enum(["story", "concept"]), fileName: z.string().min(1).max(200), md: z.string().min(1).max(200000) });

// POST /api/md2cartoon/script { kind, fileName, md } → 카툰 스크립트(콘티) 텍스트
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "kind, fileName(1~200자), md(1~200000자)가 필요합니다." }, { status: 400 });
  try {
    return Response.json(await writeCartoonScript(body.data));
  } catch (e) {
    return errorResponse(e);
  }
}
