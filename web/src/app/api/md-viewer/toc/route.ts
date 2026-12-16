import { requireSession } from "@/lib/server/auth";
import { getText, putText } from "@/lib/server/s3";
import { isAllowedMdKey, tocKeyOf } from "@/lib/mdViewer";

const PREFIX = `${process.env.S3_MD_PREFIX || "mathpix"}/`;

// admin-web miner 와 같은 규칙(md_key 의 .md → .toc.json)으로 라인 TOC 를 읽고 쓴다
export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const key = new URL(req.url).searchParams.get("key");
  if (!key || !isAllowedMdKey(key, PREFIX)) {
    return Response.json({ error: "허용되지 않는 key 입니다." }, { status: 400 });
  }
  const tocKey = tocKeyOf(key);
  try {
    const text = await getText(tocKey);
    return Response.json({ toc: text ? JSON.parse(text) : null, tocKey, mdKey: key });
  } catch (e) {
    console.error("[API GET /api/md-viewer/toc]", e);
    return Response.json({ error: (e as Error).message || "라인 TOC 조회 실패" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  let body: { key?: unknown; toc?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  const key = body?.key;
  if (typeof key !== "string" || !isAllowedMdKey(key, PREFIX)) {
    return Response.json({ error: "허용되지 않는 key 입니다." }, { status: 400 });
  }
  const toc = body?.toc as { chapters?: unknown } | null | undefined;
  if (!toc || typeof toc !== "object" || !Array.isArray(toc.chapters)) {
    return Response.json({ error: "toc 형식이 올바르지 않습니다." }, { status: 400 });
  }
  const tocKey = tocKeyOf(key);
  try {
    await putText(tocKey, JSON.stringify(toc, null, 2), "application/json; charset=utf-8");
    return Response.json({ tocKey });
  } catch (e) {
    console.error("[API PUT /api/md-viewer/toc]", e);
    return Response.json({ error: (e as Error).message || "라인 TOC 저장 실패" }, { status: 500 });
  }
}
