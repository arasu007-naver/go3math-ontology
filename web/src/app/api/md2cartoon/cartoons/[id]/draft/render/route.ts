import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { renderDraftObjects } from "@/lib/server/mdCartoonEditService";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { Bubble, readBody } from "@/app/api/c2w/webtoons/edit-body";

const Body = z.object({
  width: z.number().int().min(100).max(2000),
  height: z.number().int().min(100).max(2000),
  bubbles: z.array(Bubble).max(30),
  formulas: z.array(z.object({ latex: z.string().max(500), x: z.number().finite(), y: z.number().finite() })).max(20),
});

// POST { width, height, bubbles, formulas } → 패널 편집기에 올릴 말풍선·내레이션·수식 상자 그림(서버 합성과 같은 모양)
export async function POST(request: Request, ctx: RouteContext<"/api/md2cartoon/cartoons/[id]/draft/render">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const b = Body.parse(await readBody(request));
    return Response.json(await renderDraftObjects(b));
  } catch (e) {
    if (e instanceof z.ZodError) return Response.json({ error: `잘못된 요청입니다: ${e.issues[0]?.path.join(".") || "본문"} — ${e.issues[0]?.message ?? ""}` }, { status: 400 });
    return errorResponse(e);
  }
}
