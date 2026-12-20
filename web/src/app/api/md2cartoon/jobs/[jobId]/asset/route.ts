import { requireSession } from "@/lib/server/auth";
import { getM2cJob, readM2cAsset } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/jobs/[jobId]/asset?key=… → 그 작업 manifest 의 이미지 바이트
export async function GET(request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]/asset">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!key || key.includes("..")) return Response.json({ error: "잘못된 key 입니다." }, { status: 400 });
  const { jobId } = await ctx.params;
  if (!getM2cJob(jobId)) return Response.json({ error: "작업이 없습니다." }, { status: 404 });
  const a = await readM2cAsset(jobId, key);
  if (!a) return Response.json({ error: "파일이 없습니다." }, { status: 404 });
  return new Response(a.body as BodyInit, { headers: { "Content-Type": a.contentType, "Cache-Control": "private, max-age=300" } });
}
