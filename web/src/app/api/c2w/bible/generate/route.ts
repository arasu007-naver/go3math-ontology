import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { planBibleGenerate, startBibleGenerate } from "@/lib/server/c2wBibleService";
import { errorResponse } from "../../respond";

// GET /api/c2w/bible/generate → 웹 바이블 시트 생성 계획(허용 여부·예상 비용)
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    return Response.json(await planBibleGenerate());
  } catch (e) {
    return errorResponse(e);
  }
}

const Body = z.object({ confirmedUsd: z.number().nonnegative().optional() });

// POST /api/c2w/bible/generate { confirmedUsd } → 백그라운드로 시트 생성 시작(예상 비용 확인 필요)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => ({})));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await startBibleGenerate(body.data, s.user.email || s.user.name), { status: 202 });
  } catch (e) {
    return errorResponse(e);
  }
}
