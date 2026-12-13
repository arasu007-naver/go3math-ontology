import { requireSession } from "@/lib/server/auth";
import { activeWebtoon } from "@/lib/server/c2wService";
import { conceptIdParam, errorResponse } from "../../c2w/respond";

// GET /api/webtoons/[conceptId] → 활성 버전의 manifest 키·텍스트 레이어·alt text(앱 뷰어용, D12). 서명 URL 은 뷰어 작업 때 더한다.
export async function GET(_req: Request, ctx: RouteContext<"/api/webtoons/[conceptId]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 conceptId" }, { status: 400 });
  try {
    const w = await activeWebtoon(id);
    return w ? Response.json(w) : Response.json({ error: "게시된 웹툰이 없습니다." }, { status: 404 });
  } catch (e) {
    return errorResponse(e);
  }
}
