import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { cartoonDetail } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/cartoons/[id] → 활성 버전 상세(episodes·segments)
export async function GET(_req: Request, ctx: RouteContext<"/api/md2cartoon/cartoons/[id]">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const d = await cartoonDetail(id);
    return d ? NextResponse.json(d) : NextResponse.json({ error: "게시된 카툰이 없습니다." }, { status: 404 });
  } catch (e) {
    return errorResponse(e);
  }
}
