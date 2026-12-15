import { requireSession } from "@/lib/server/auth";
import { draftPanelFormulas } from "@/lib/server/c2wEditService";
import { conceptIdParam, errorResponse } from "../../../../respond";

// GET ?id=패널 → 패널 편집기에 올릴 수식 상자 그림(서버 합성과 같은 모양·자리)
export async function GET(request: Request, ctx: RouteContext<"/api/c2w/webtoons/[conceptId]/draft/formulas">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  const panelId = new URL(request.url).searchParams.get("id") ?? "";
  if (!id || !/^[A-Za-z0-9_-]{1,40}$/.test(panelId)) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await draftPanelFormulas(id, panelId));
  } catch (e) {
    return errorResponse(e);
  }
}
