import { requireSession } from "@/lib/server/auth";
import { getBytes } from "@/lib/server/s3";
import { contentTypeOfKey, fileNameOf, isValidDownloadKey } from "@/lib/imageSource";

export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const key = new URL(req.url).searchParams.get("key");
  if (!isValidDownloadKey(key)) return Response.json({ error: "유효하지 않은 key 입니다." }, { status: 400 });
  try {
    const bytes = await getBytes(key);
    if (!bytes) return Response.json({ error: "이미지를 찾을 수 없습니다." }, { status: 404 });
    const name = fileNameOf(key);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentTypeOfKey(key),
        "Content-Disposition": `attachment; filename="${name.replace(/["\\\r\n]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("[API GET /api/md-viewer/images/download]", e);
    return Response.json({ error: e instanceof Error ? e.message : "이미지 다운로드 실패" }, { status: 500 });
  }
}
