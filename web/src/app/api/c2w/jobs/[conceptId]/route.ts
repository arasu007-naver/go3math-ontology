import { requireSession } from "@/lib/server/auth";
import { getJobView } from "@/lib/server/c2wService";
import { conceptIdParam, errorResponse } from "../../respond";

// GET /api/c2w/jobs/[conceptId] → 진행 상태(카툰 버튼이 폴링)
export async function GET(_req: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 conceptId" }, { status: 400 });
  try {
    const v = await getJobView(id);
    return v ? Response.json(v) : Response.json({ error: "개념이 없습니다." }, { status: 404 });
  } catch (e) {
    return errorResponse(e);
  }
}
