import { requireSession } from "@/lib/server/auth";
import { getText, putText } from "@/lib/server/s3";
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

// 편집한 본문으로 S3 원본 MD 를 덮어쓴다
export async function PUT(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = (await req.json().catch(() => null)) as { key?: unknown; content?: unknown } | null;
  const key = body?.key;
  if (typeof key !== "string" || !isAllowedMdKey(key, PREFIX)) {
    return Response.json({ error: "허용되지 않는 key 입니다." }, { status: 400 });
  }
  const content = body?.content;
  if (typeof content !== "string" || !content.trim()) {
    return Response.json({ error: "빈 내용은 저장할 수 없습니다." }, { status: 400 });
  }
  try {
    await putText(key, content);
    return Response.json({ key });
  } catch (e) {
    console.error("[API PUT /api/md-viewer/file]", e);
    return Response.json({ error: "MD 파일 저장 실패" }, { status: 500 });
  }
}
