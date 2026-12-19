import { requireSession } from "@/lib/server/auth";
import { getText } from "@/lib/server/s3";
import { DIRECT_MD_PREFIX, isAllowedMdKey } from "@/lib/mdViewer";

const PREFIX = `${process.env.S3_MD_PREFIX || "mathpix"}/`;

export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const key = new URL(req.url).searchParams.get("key");
  if (!key || !(isAllowedMdKey(key, PREFIX) || isAllowedMdKey(key, DIRECT_MD_PREFIX))) {
    return Response.json({ error: "허용되지 않는 key 입니다." }, { status: 400 });
  }
  try {
    const text = await getText(key);
    if (text === null) return Response.json({ error: "파일을 찾을 수 없습니다." }, { status: 404 });
    return new Response(text, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error("[API /api/md-viewer/file]", e);
    return Response.json({ error: "MD 파일 조회 실패" }, { status: 500 });
  }
}
