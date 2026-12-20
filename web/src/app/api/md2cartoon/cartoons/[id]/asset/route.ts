import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { readCartoonAssetBytes } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/cartoons/[id]/asset?key=… → 게시·편집 그림 바이트
export async function GET(request: Request, ctx: RouteContext<"/api/md2cartoon/cartoons/[id]/asset">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    const r = await readCartoonAssetBytes(id, new URL(request.url).searchParams.get("key") ?? "");
    if (r.status !== 200) return NextResponse.json(r.body, { status: r.status });
    const { bytes, contentType } = r.body as { bytes: Uint8Array; contentType: string };
    return new Response(bytes as BodyInit, { headers: { "Content-Type": contentType, "Cache-Control": "private, max-age=300" } });
  } catch (e) {
    return errorResponse(e);
  }
}
