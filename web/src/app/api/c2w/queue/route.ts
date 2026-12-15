import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { addConceptToList, conceptIdOf } from "@/lib/server/c2wService";
import { errorResponse } from "../respond";

const Body = z.union([z.object({ conceptId: z.number().int().positive() }), z.object({ legacyId: z.number().int().positive() })]);

// POST /api/c2w/queue { conceptId } | { legacyId } → concept2webtoon 목록에 pending 행만 추가(작업 시작 없음)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "conceptId 또는 legacyId(양의 정수)가 필요합니다." }, { status: 400 });
  try {
    const conceptId = await conceptIdOf(body.data);
    if (!conceptId) return Response.json({ error: "이 개념은 아직 KG(kg.math_concepts)로 이전되지 않았습니다." }, { status: 404 });
    const r = await addConceptToList(conceptId);
    return Response.json(r, { status: r.added ? 201 : 200 });
  } catch (e) {
    return errorResponse(e);
  }
}
