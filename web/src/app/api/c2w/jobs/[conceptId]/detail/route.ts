import { requireSession } from "@/lib/server/auth";
import { getDetail } from "@/lib/server/c2wService";
import { conceptIdParam, errorResponse } from "../../../respond";

// GET /api/c2w/jobs/[conceptId]/detail → 검토 화면 상세(묶음·개요·스크립트·검증·버전·검토 이력)
export async function GET(req: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]/detail">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 conceptId" }, { status: 400 });
  const raw = new URL(req.url).searchParams.get("scriptId");
  let scriptId: number | undefined;
  if (raw !== null) {
    const n = Number(raw);
    if (!raw.trim() || !Number.isInteger(n) || n <= 0) return Response.json({ error: "잘못된 scriptId" }, { status: 400 });
    scriptId = n;
  }
  try {
    const d = await getDetail(id, scriptId);
    if (!d) return Response.json({ error: "개념이 없습니다." }, { status: 404 });
    if (scriptId !== undefined && !d.script) return Response.json({ error: "스크립트가 없습니다." }, { status: 404 });
    return Response.json(d);
  } catch (e) {
    return errorResponse(e);
  }
}
