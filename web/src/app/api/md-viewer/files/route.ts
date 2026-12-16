import { requireSession } from "@/lib/server/auth";
import { listKeys } from "@/lib/server/s3";
import { paginateMdKeys } from "@/lib/mdViewer";

const PREFIX = `${process.env.S3_MD_PREFIX || "mathpix"}/`;

export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const page = Number(new URL(req.url).searchParams.get("page") ?? 1);
  try {
    const keys = await listKeys(PREFIX);
    return Response.json({ prefix: PREFIX, ...paginateMdKeys(keys, PREFIX, page) });
  } catch (e) {
    console.error("[API /api/md-viewer/files]", e);
    return Response.json({ error: "MD 목록 조회 실패" }, { status: 500 });
  }
}
