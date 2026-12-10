import { requireSession } from "@/lib/server/auth";
import { parseProblemId, requestFix } from "@/lib/p2c/fixRequest";

const API_V3_URL = (process.env.API_V3_URL || "https://apiv3.qoolla.com").replace(/\/$/, "");

// POST /api/p2c/fix-request { problemId } → apiv3 unit-fix-requests 로 수정요청
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const problemId = parseProblemId(await request.json().catch(() => null));
  if (problemId == null) return Response.json({ error: "problemId 는 양의 정수여야 합니다." }, { status: 400 });
  const r = await requestFix(problemId, s.token, API_V3_URL);
  return Response.json(r.body, { status: r.status });
}
