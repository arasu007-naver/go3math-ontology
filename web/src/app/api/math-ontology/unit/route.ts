import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { UnitEditError, renameUnit } from "@/lib/server/unitEdit";

const PatchBody = z.object({
  unitId: z.string().trim().min(1, "단원 ID가 필요합니다.").max(64),
  name: z
    .string()
    .trim()
    .min(1, "단원명을 입력하세요.")
    .max(127, "단원명은 127자까지 입력할 수 있습니다."),
});

// PATCH /api/math-ontology/unit { unitId, name }
// 단원명을 MariaDB(math_chapters 대응 행) → PG(kg.nodes.props.name) → Redis KG 캐시 순으로 전파한다.
export async function PATCH(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = PatchBody.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      {
        error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const actor = s.user.email || s.user.name || s.user.id;
  try {
    const result = await renameUnit({
      unitId: parsed.data.unitId,
      name: parsed.data.name,
      actor,
    });
    return Response.json(result);
  } catch (e) {
    if (e instanceof UnitEditError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `단원명 변경 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
