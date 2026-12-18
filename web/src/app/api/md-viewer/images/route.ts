import { randomUUID } from "node:crypto";
import { requireSession } from "@/lib/server/auth";
import { putBytes } from "@/lib/server/s3";
import { imageUrlOf, insertImage, listImages } from "@/lib/server/imageSource";

const MAX_BYTES = 10 * 1024 * 1024;
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" };

export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Math.floor(Number(sp.get("page"))) || 1);
  const pageSize = Math.min(50, Math.max(1, Math.floor(Number(sp.get("page_size"))) || 12));
  try {
    return Response.json(await listImages(page, pageSize));
  } catch (e) {
    console.error("[API GET /api/md-viewer/images]", e);
    return Response.json({ error: e instanceof Error ? e.message : "이미지 목록 조회 실패" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  let file: FormDataEntryValue | null = null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    /* 아래에서 400 */
  }
  if (!file || typeof file === "string") return Response.json({ error: "file 이 필요합니다." }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return Response.json({ error: "허용되지 않는 이미지 형식입니다." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "이미지는 10MB 이하만 올릴 수 있습니다." }, { status: 413 });
  try {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const key = `image-source/${d}/${randomUUID()}.${ext}`;
    await putBytes(key, new Uint8Array(await file.arrayBuffer()), file.type);
    const entry = await insertImage({
      s3_key: key,
      url: imageUrlOf(key),
      file_name: file.name,
      content_type: file.type,
      size_bytes: file.size,
      created_by: s.user.email ?? null,
    });
    return Response.json({ entry }, { status: 201 });
  } catch (e) {
    console.error("[API POST /api/md-viewer/images]", e);
    return Response.json({ error: e instanceof Error ? e.message : "이미지 저장 실패" }, { status: 500 });
  }
}
