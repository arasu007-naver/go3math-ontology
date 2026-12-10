import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { requestFix } from "@/lib/p2c/fixRequest";
import { legacyIdOfPrimary } from "@/lib/server/i2cQueries";

const API_V3_URL = (process.env.API_V3_URL || "https://apiv3.qoolla.com").replace(/\/$/, "");
const Body = z.object({ indexId: z.number().int().positive() });

// POST /api/i2c/fix-request { indexId } → 색인 항목에 연결된 주 개념을 apiv3 unit-fix-requests (MATH_CONCEPT) 로 수정요청
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "indexId 는 양의 정수여야 합니다." }, { status: 400 });
  const legacyId = await legacyIdOfPrimary(body.data.indexId);
  if (legacyId == null) return Response.json({ error: "연결된 주 개념이 없어 수정 요청을 보낼 수 없습니다." }, { status: 409 });
  const r = await requestFix(legacyId, s.token, API_V3_URL, fetch, "MATH_CONCEPT");
  return Response.json(r.body, { status: r.status });
}
