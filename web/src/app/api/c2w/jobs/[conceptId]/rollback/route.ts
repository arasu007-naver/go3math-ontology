import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { rollbackWebtoon } from "@/lib/server/c2wViewerService";
import { conceptIdParam, errorResponse } from "../../../respond";

const Body = z.object({ version: z.number().int().positive() });

// POST /api/c2w/jobs/[conceptId]/rollback { version } → 이전 게시 버전을 새 버전으로 다시 게시(현재 버전은 내려감)
export async function POST(request: Request, ctx: RouteContext<"/api/c2w/jobs/[conceptId]/rollback">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!id || !body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await rollbackWebtoon(id, body.data.version, s.user.email || s.user.name));
  } catch (e) {
    return errorResponse(e);
  }
}
