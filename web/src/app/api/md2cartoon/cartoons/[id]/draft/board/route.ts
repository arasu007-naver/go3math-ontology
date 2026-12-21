import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { previewDraftBoard } from "@/lib/server/mdCartoonEditService";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { readBody } from "@/app/api/c2w/webtoons/edit-body";

const Body = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/), lines: z.array(z.string().max(2000)).max(100) });

// POST { id, lines } → 글 판서 패널의 칠판 글을 서버 칠판 그림으로 미리 그린다(상태 없음) { url, width, height, overflow }
export async function POST(request: Request, ctx: RouteContext<"/api/md2cartoon/cartoons/[id]/draft/board">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = Body.parse(await readBody(request));
    return Response.json(await previewDraftBoard(id, b));
  } catch (e) {
    if (e instanceof z.ZodError) return Response.json({ error: `잘못된 요청입니다: ${e.issues[0]?.path.join(".") || "본문"} — ${e.issues[0]?.message ?? ""}` }, { status: 400 });
    return errorResponse(e);
  }
}
