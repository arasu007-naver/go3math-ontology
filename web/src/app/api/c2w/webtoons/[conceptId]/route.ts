import { requireSession } from "@/lib/server/auth";
import { publishedWebtoonView } from "@/lib/server/c2wViewerService";
import { conceptIdParam, errorResponse } from "../../respond";

// GET → 지금 게시 중인 웹툰(WebtoonView)
export async function GET(_req: Request, ctx: RouteContext<"/api/c2w/webtoons/[conceptId]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const view = await publishedWebtoonView(id, null);
    if (!view) return Response.json({ error: "게시된 웹툰이 없습니다." }, { status: 404 });
    return Response.json(view);
  } catch (e) {
    return errorResponse(e);
  }
}
