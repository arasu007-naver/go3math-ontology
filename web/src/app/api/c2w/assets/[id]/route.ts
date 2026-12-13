import { requireSession } from "@/lib/server/auth";
import { assetImage } from "@/lib/server/c2wBibleService";
import { conceptIdParam, errorResponse } from "../../respond";

// GET /api/c2w/assets/[id] → c2w 이미지 자산(시트·패널) 미리보기. 로그인 필요, 비공개 버킷을 서버가 대신 읽는다.
export async function GET(_req: Request, ctx: RouteContext<"/api/c2w/assets/[id]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return Response.json({ error: "잘못된 id" }, { status: 400 });
  try {
    const a = await assetImage(id);
    if (!a) return Response.json({ error: "자산이 없습니다." }, { status: 404 });
    return new Response(Buffer.from(a.body), { headers: { "content-type": a.contentType, "cache-control": "private, max-age=3600" } });
  } catch (e) {
    return errorResponse(e);
  }
}
