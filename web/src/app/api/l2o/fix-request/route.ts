import { requireSession } from "@/lib/server/auth";
import { parseLegacyId, requestFix } from "@/lib/p2c/fixRequest";

const API_V3_URL = (process.env.API_V3_URL || "https://apiv3.qoolla.com").replace(/\/$/, "");

// POST /api/l2o/fix-request { legacyId } → apiv3 unit-fix-requests (MATH_CONCEPT) 로 수정요청
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const legacyId = parseLegacyId(await request.json().catch(() => null));
  if (legacyId == null) return Response.json({ error: "legacyId 는 양의 정수여야 합니다." }, { status: 400 });
  const r = await requestFix(legacyId, s.token, API_V3_URL, fetch, "MATH_CONCEPT");
  return Response.json(r.body, { status: r.status });
}
