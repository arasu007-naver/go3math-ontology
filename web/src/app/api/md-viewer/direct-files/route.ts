import { requireSession } from "@/lib/server/auth";
import { listObjects, putText } from "@/lib/server/s3";
import { migrateDirectMdImages } from "@/lib/server/directMdImages";
import { DIRECT_MD_PAGE_SIZE, DIRECT_MD_PREFIX, directMdKeyOf, paginateDirectMdObjects } from "@/lib/mdViewer";

const MAX_BYTES = 10 * 1024 * 1024;

export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const page = Number(new URL(req.url).searchParams.get("page") ?? "1");
  try {
    const r = paginateDirectMdObjects(await listObjects(DIRECT_MD_PREFIX), page, DIRECT_MD_PAGE_SIZE);
    return Response.json({ prefix: DIRECT_MD_PREFIX, ...r });
  } catch (e) {
    console.error("[API /api/md-viewer/direct-files]", e);
    return Response.json({ error: "직접 로드 MD 목록 조회 실패" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    let body: { fileName?: unknown; content?: unknown; sourceUrl?: unknown } | null = null;
    try {
      body = await req.json();
    } catch {
      body = null;
    }
    const fileName = body?.fileName;
    const content = body?.content;
    if (typeof fileName !== "string" || fileName.trim() === "" || typeof content !== "string") {
      return Response.json({ error: "fileName 과 content 가 필요합니다." }, { status: 400 });
    }
    const size = Buffer.byteLength(content, "utf-8");
    if (size > MAX_BYTES) {
      return Response.json({ error: "MD 파일은 10MB 이하만 저장할 수 있습니다." }, { status: 413 });
    }
    let sourceUrl: string | undefined;
    if (typeof body?.sourceUrl === "string") {
      try {
        const u = new URL(body.sourceUrl.trim());
        if (u.protocol === "http:" || u.protocol === "https:") sourceUrl = u.href;
      } catch {
        sourceUrl = undefined;
      }
    }
    const { content: saved, images } = await migrateDirectMdImages({ fileName, content, sourceUrl });
    const savedSize = Buffer.byteLength(saved, "utf-8");
    if (savedSize > MAX_BYTES) {
      return Response.json({ error: "MD 파일은 10MB 이하만 저장할 수 있습니다." }, { status: 413 });
    }
    const key = directMdKeyOf(fileName);
    await putText(key, saved);
    return Response.json({
      entry: { key, name: key.slice(DIRECT_MD_PREFIX.length), updated_at: new Date().toISOString(), size_bytes: savedSize },
      content: saved,
      images,
    });
  } catch (e) {
    console.error("[API /api/md-viewer/direct-files]", e);
    return Response.json({ error: e instanceof Error ? e.message : "직접 로드 MD 저장 실패" }, { status: 500 });
  }
}
