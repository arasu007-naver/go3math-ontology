import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { ConceptSourceEditError, getConceptSource, saveConceptSource } from "@/lib/server/conceptSourceEdit";

const Body = z.object({
  conceptId: z.number().int().positive(),
  rawTitle: z.string().trim().min(1, "개념 제목을 입력하세요.").max(500),
  rawStatement: z.string().max(200000),
  htmlStatement: z.string().max(200000),
});

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// GET /api/math-ontology/concept-source?conceptId=  원본(math_concepts) 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const raw = new URL(request.url).searchParams.get("conceptId");
  const conceptId = raw != null && /^\d+$/.test(raw) ? Number(raw) : 0;
  if (!Number.isSafeInteger(conceptId) || conceptId <= 0) {
    return Response.json({ error: "conceptId 가 올바르지 않습니다." }, { status: 400 });
  }
  try {
    return Response.json(await getConceptSource(conceptId));
  } catch (e) {
    if (e instanceof ConceptSourceEditError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `개념 조회 실패: ${msg(e)}` }, { status: 500 });
  }
}

// PUT /api/math-ontology/concept-source  원본 수정 → kg.math_concepts 동기화 → 캐시 전파
export async function PUT(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const actor = s.user.email || s.user.name || s.user.id;
  try {
    return Response.json(await saveConceptSource({ ...parsed.data, actor }));
  } catch (e) {
    if (e instanceof ConceptSourceEditError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `개념 저장 실패: ${msg(e)}` }, { status: 500 });
  }
}
