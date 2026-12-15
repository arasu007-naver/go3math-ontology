import { requireSession } from "@/lib/server/auth";
import { boardBackgroundPng } from "@/lib/c2w/editRaster";

// GET ?w=800&h=600 → 판서 편집기 바탕(작업 판서 패널과 같은 칠판) PNG
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const q = new URL(request.url).searchParams;
  const w = Number(q.get("w")), h = Number(q.get("h"));
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 200 || w > 1600 || h < 200 || h > 2000) return Response.json({ error: "잘못된 크기" }, { status: 400 });
  return new Response(Buffer.from(await boardBackgroundPng(w, h)), { headers: { "content-type": "image/png", "cache-control": "private, max-age=86400" } });
}
