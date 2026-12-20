import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { errorResponse } from "@/app/api/c2w/respond";
import { listCartoons } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/cartoons?page=N&page_size=M → 게시된 카툰 목록(활성 버전 게시일 내림차순)
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const sp = new URL(request.url).searchParams;
  try {
    return NextResponse.json(await listCartoons(Number(sp.get("page") ?? 1), Number(sp.get("page_size") ?? 10)));
  } catch (e) {
    return errorResponse(e);
  }
}
