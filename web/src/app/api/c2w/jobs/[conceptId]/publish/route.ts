import { requireSession } from "@/lib/server/auth";
import { publishNow } from "@/lib/server/c2wImageService";
import { conceptIdParam, errorResponse } from "../../../respond";

// POST /api/c2w/jobs/[conceptId]/publish → 게시 승인(approved)된 개념을 게시(활성 웹툰으로). 모킹 결과는 거절
export async function POST(_request: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]/publish">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await publishNow(id, s.user.email || s.user.name));
  } catch (e) {
    return errorResponse(e);
  }
}
