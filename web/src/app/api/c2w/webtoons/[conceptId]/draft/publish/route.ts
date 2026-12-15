import { requireSession } from "@/lib/server/auth";
import { publishDraftNow } from "@/lib/server/c2wEditService";
import { conceptIdParam, errorResponse } from "../../../../respond";

// POST → 초안을 새 게시 버전으로(기준 버전이 낡았으면 409)
export async function POST(_req: Request, ctx: RouteContext<"/api/c2w/webtoons/[conceptId]/draft/publish">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await publishDraftNow(id, s.user.email || s.user.name || "unknown"));
  } catch (e) {
    return errorResponse(e);
  }
}
