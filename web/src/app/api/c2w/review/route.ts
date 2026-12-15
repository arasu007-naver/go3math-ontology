import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { review } from "@/lib/server/c2wService";
import { publishNow } from "@/lib/server/c2wImageService";
import { errorResult } from "@/lib/c2w/server/errorResult";
import { errorResponse } from "../respond";

const Body = z.object({
  conceptId: z.number().int().positive(),
  gate: z.enum(["script", "publish"]),
  decision: z.enum(["approve", "reject", "edit"]),
  reason: z.string().max(1000).optional(),
  storyboard: z.unknown().optional(),
});

// POST /api/c2w/review → 사람 게이트(스크립트 승인·반려·수정, 게시 승인·반려). 모든 동작은 c2w.review 에 기록
// 게시 승인이면 이어서 게시까지 한다. 게시를 못 하면(모킹·매니페스트 없음) 승인 상태로 두고 publishError 로 알린다
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  if (body.data.decision === "reject" && !body.data.reason?.trim()) return Response.json({ error: "반려 사유를 적어 주세요." }, { status: 400 });
  try {
    const { conceptId, ...action } = body.data;
    const actor = s.user.email || s.user.name;
    const r = await review(conceptId, action, actor);
    if (action.gate === "publish" && action.decision === "approve" && r.status === "approved") {
      try {
        return Response.json({ ...r, status: (await publishNow(conceptId, actor)).status });
      } catch (e) {
        return Response.json({ ...r, publishError: errorResult(e).error });
      }
    }
    return Response.json(r);
  } catch (e) {
    return errorResponse(e);
  }
}
