import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { readM2cAsset } from "@/lib/server/md2cartoonService";

// GET /api/md2cartoon/jobs/[jobId]/asset?key=… → 그 작업 manifest 의 이미지 바이트
export async function GET(request: Request, ctx: RouteContext<"/api/md2cartoon/jobs/[jobId]/asset">) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const key = new URL(request.url).searchParams.get("key") ?? "";
  const r = await readM2cAsset((await ctx.params).jobId, key);
  if (r.status !== 200) return NextResponse.json(r.body, { status: r.status });
  const { bytes, contentType } = r.body as { bytes: Uint8Array; contentType: string };
  return new Response(bytes as BodyInit, { headers: { "Content-Type": contentType, "Cache-Control": "private, max-age=300" } });
}
