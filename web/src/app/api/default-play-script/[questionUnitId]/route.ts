import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { getDefaultPlayScript } from "@/lib/server/defaultPlayScript";

const Params = z.object({
  questionUnitId: z.coerce.number().int().positive(),
});

// GET /api/default-play-script/:questionUnitId — MariaDB default_play_script 조회
export async function GET(
  _request: Request,
  context: { params: Promise<{ questionUnitId: string }> }
) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const rawParams = await context.params;
  const parsed = Params.safeParse(rawParams);
  if (!parsed.success) {
    return Response.json(
      { error: "유효한 questionUnitId 가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const script = await getDefaultPlayScript(parsed.data.questionUnitId);
    if (!script) {
      return Response.json(
        { error: "해당 문항의 기본 풀이 스크립트가 아직 생성되지 않았습니다.", script: null },
        { status: 404 }
      );
    }
    return Response.json({ script });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
