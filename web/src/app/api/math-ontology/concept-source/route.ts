import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { ConceptSourceEditError, getConceptSource, saveConceptSource } from "@/lib/server/conceptSourceEdit";

const ID_ERR = "conceptId 또는 legacyId 중 하나를 보내세요.";

const Body = z
  .object({
  conceptId: z.number().int().positive().optional(),
  legacyId: z.number().int().positive().optional(),
  rawTitle: z.string().trim().min(1, "개념 제목을 입력하세요.").max(500),
  rawStatement: z.string().max(200000),
  htmlStatement: z.string().max(200000),
  })
  .refine((b) => (b.conceptId != null) !== (b.legacyId != null), { message: ID_ERR });

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// GET /api/math-ontology/concept-source?conceptId=  원본(math_concepts) 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const sp = new URL(request.url).searchParams;
  const rawC = sp.get("conceptId");
  const rawL = sp.get("legacyId");
  const parse = (r: string | null) => (r != null && /^\d+$/.test(r) ? Number(r) : 0);
  if ((rawC != null) === (rawL != null)) return Response.json({ error: ID_ERR }, { status: 400 });
  const id = parse(rawC ?? rawL);
  if (!Number.isSafeInteger(id) || id <= 0) return Response.json({ error: ID_ERR }, { status: 400 });
  try {
    return Response.json(await getConceptSource(rawC != null ? { conceptId: id } : { legacyId: id }));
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
