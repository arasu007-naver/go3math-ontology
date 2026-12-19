import { requireSession } from "@/lib/server/auth";
import { getText, putText } from "@/lib/server/s3";
import { DIRECT_MD_PREFIX, isAllowedMdKey, normalizeDirectMdFileName } from "@/lib/mdViewer";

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

const MAX_CONTENT_BYTES = 5 * 1024 * 1024;

// 편집한 본문을 저장한다. key 가 있으면 저장소 원본 덮어쓰기, fileName 이면 direct-md-files 에 저장
export async function PUT(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = (await req.json().catch(() => null)) as
    | { key?: unknown; fileName?: unknown; content?: unknown }
    | null;
  const content = body?.content;
  if (typeof content !== "string") {
    return Response.json({ error: "content 가 필요합니다." }, { status: 400 });
  }
  if (Buffer.byteLength(content, "utf8") > MAX_CONTENT_BYTES) {
    return Response.json({ error: "내용이 너무 큽니다. (최대 5MB)" }, { status: 413 });
  }
  let saveKey: string;
  if (typeof body?.key === "string") {
    if (!isAllowedMdKey(body.key, PREFIX)) {
      return Response.json({ error: "허용되지 않는 key 입니다." }, { status: 400 });
    }
    saveKey = body.key;
  } else if (typeof body?.fileName === "string") {
    const name = normalizeDirectMdFileName(body.fileName);
    if (!name) return Response.json({ error: "허용되지 않는 fileName 입니다." }, { status: 400 });
    saveKey = DIRECT_MD_PREFIX + name;
  } else {
    return Response.json({ error: "key 또는 fileName 이 필요합니다." }, { status: 400 });
  }
  try {
    await putText(saveKey, content);
    return Response.json({ key: saveKey });
  } catch (e) {
    console.error("[API PUT /api/md-viewer/file]", e);
    return Response.json({ error: "MD 파일 저장 실패" }, { status: 500 });
  }
}
