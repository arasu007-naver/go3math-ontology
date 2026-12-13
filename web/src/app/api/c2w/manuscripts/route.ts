import { requireSession } from "@/lib/server/auth";
import { listManuscripts } from "@/lib/server/c2wService";
import { errorResponse } from "../respond";

// GET /api/c2w/manuscripts?page&pageSize → 원고로 만든 스크립트(원고 + 생성된 스크립트 쌍) 최신순 목록
export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const q = new URL(req.url).searchParams;
  const num = (k: string, def: number) => {
    const v = q.get(k);
    return v === null ? def : v.trim() && /^\d+$/.test(v.trim()) ? Number(v) : NaN;
  };
  const page = num("page", 1);
  const pageSize = num("pageSize", 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) return Response.json({ error: "page/pageSize 가 잘못되었습니다." }, { status: 400 });
  try {
    return Response.json(await listManuscripts({ page, pageSize }));
  } catch (e) {
    return errorResponse(e);
  }
}
