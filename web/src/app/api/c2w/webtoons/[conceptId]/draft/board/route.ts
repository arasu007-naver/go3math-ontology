import { z } from "zod";
import { BoardTextsSchema } from "@/lib/c2w/boardText";
import { requireSession } from "@/lib/server/auth";
import { renderDraftBoard } from "@/lib/server/c2wEditService";
import { conceptIdParam, errorResponse } from "../../../../respond";
import { readBody } from "../../../edit-body";

const Body = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/), items: BoardTextsSchema.optional() });

// POST { id, items? } → 칠판 글 텍스트 객체 그림(상태 없음) { items: [{ item, x, y, w, h, url }] }. items 가 없으면 지금 초안의 칠판 글
export async function POST(request: Request, ctx: RouteContext<"/api/c2w/webtoons/[conceptId]/draft/board">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = Body.parse(await readBody(request));
    return Response.json(await renderDraftBoard(id, b));
  } catch (e) {
    if (e instanceof z.ZodError) return Response.json({ error: `잘못된 요청입니다: ${e.issues[0]?.path.join(".") || "본문"} — ${e.issues[0]?.message ?? ""}` }, { status: 400 });
    return errorResponse(e);
  }
}
