import { requireSession } from "@/lib/server/auth";
import { listPublishedWebtoons } from "@/lib/server/c2wViewerService";
import { errorResponse } from "../respond";

// GET ?page=&page_size= → 활성 게시본 목록(최근 게시 먼저)
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const q = new URL(request.url).searchParams;
  try {
    return Response.json(await listPublishedWebtoons(Number(q.get("page") ?? 1), Number(q.get("page_size") ?? 10)));
  } catch (e) {
    return errorResponse(e);
  }
}
