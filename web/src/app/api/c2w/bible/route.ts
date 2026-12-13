import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { approveBibleVersion, listBibles } from "@/lib/server/c2wBibleService";
import { errorResponse } from "../respond";

// GET /api/c2w/bible → 캐릭터 바이블 버전·시트 목록
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    return Response.json(await listBibles());
  } catch (e) {
    return errorResponse(e);
  }
}

const Body = z.object({ version: z.number().int().positive(), decision: z.literal("approve") });

// POST /api/c2w/bible { version, decision: "approve" } → 사람 게이트. 모든 시트가 있어야 승인된다. 승인본은 고치지 않는다.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await approveBibleVersion(body.data.version, s.user.email || s.user.name));
  } catch (e) {
    return errorResponse(e);
  }
}
