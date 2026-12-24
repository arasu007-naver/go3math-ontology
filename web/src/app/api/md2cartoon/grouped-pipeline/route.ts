import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { waitIdle } from "@/lib/md2cartoon/jobRunner";
import {
  cancelGroupedPipeline,
  getGroupedPipeline,
  listGroupedPipelines,
  startGroupedPipeline,
  type GroupedPipelineDeps,
} from "@/lib/md2cartoon/groupedPipeline";
import {
  createM2cJob,
  getM2cJob,
  publishM2cJob,
  startM2cRender,
  writeCartoonScript,
} from "@/lib/server/md2cartoonService";

const StartBody = z.object({
  fileName: z.string().min(1).max(200),
  md: z.string().min(1).max(2_000_000),
  episodeIds: z.array(z.string().min(1).max(32)).optional(),
  autoPublish: z.boolean().optional(),
  kind: z.enum(["concept", "story"]).optional(),
});

function pipelineDeps(): GroupedPipelineDeps {
  return {
    writeScript: (input) => writeCartoonScript(input),
    createJob: (input) => createM2cJob(input),
    getJob: (jobId) => getM2cJob(jobId),
    waitJobIdle: (jobId) => waitIdle(jobId),
    startRender: (jobId, opts) => startM2cRender(jobId, opts),
    publishJob: (jobId, meta) => publishM2cJob(jobId, meta),
  };
}

// POST /api/md2cartoon/grouped-pipeline — grouped.md 자동 파이프라인 시작
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const parsed = StartBody.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "fileName 과 md 가 필요합니다." }, { status: 400 });
  }
  const actor = s.user.email || s.user.name || "user";
  const r = startGroupedPipeline(pipelineDeps(), { ...parsed.data, actor });
  return NextResponse.json(r.body, { status: r.status });
}

// GET /api/md2cartoon/grouped-pipeline?id=... — 진행 상태 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ pipelines: listGroupedPipelines() });
  const r = getGroupedPipeline(id);
  return NextResponse.json(r.body, { status: r.status });
}

// DELETE /api/md2cartoon/grouped-pipeline?id=... — 실행 중단 요청
export async function DELETE(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id 가 필요합니다." }, { status: 400 });
  const r = cancelGroupedPipeline(id);
  return NextResponse.json(r.body, { status: r.status });
}
