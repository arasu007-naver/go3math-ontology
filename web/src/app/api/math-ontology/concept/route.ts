import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import {
  ConceptEditError,
  createConcept,
  deleteConcept,
  getConceptSource,
  updateConcept,
} from "@/lib/server/conceptEdit";

const Title = z.string().trim().min(1, "제목을 입력하세요.").max(255, "제목은 255자까지 입력할 수 있습니다.");
const Statement = z.string().trim().min(1, "본문을 입력하세요.").max(200000, "본문이 너무 깁니다.");
const UnitId = z.string().min(1, "단원을 선택하세요.").max(64);

const CreateBody = z.object({ title: Title, statement: Statement, unitId: UnitId });
const UpdateBody = z
  .object({
    conceptId: z.number().int().positive(),
    title: Title.optional(),
    statement: Statement.optional(),
    unitId: UnitId.optional(),
  })
  .refine((b) => b.title !== undefined || b.statement !== undefined || b.unitId !== undefined, {
    message: "바뀐 내용이 없습니다.",
  });

const badRequest = (error: z.ZodError) =>
  Response.json({ error: error.issues[0]?.message ?? "잘못된 요청입니다.", issues: error.issues }, { status: 400 });

const failed = (what: string, e: unknown) =>
  e instanceof ConceptEditError
    ? Response.json({ error: e.message }, { status: e.status })
    : Response.json({ error: `${what} 실패: ${e instanceof Error ? e.message : String(e)}` }, { status: 500 });

// GET /api/math-ontology/concept?conceptId=  수정할 개념의 제목·본문·주단원 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const raw = new URL(request.url).searchParams.get("conceptId") ?? "";
  const conceptId = /^\d+$/.test(raw) ? Number(raw) : 0;
  if (!Number.isSafeInteger(conceptId) || conceptId <= 0) {
    return Response.json({ error: "conceptId 가 올바르지 않습니다." }, { status: 400 });
  }
  try {
    return Response.json(await getConceptSource(conceptId));
  } catch (e) {
    return failed("개념 조회", e);
  }
}

// POST /api/math-ontology/concept {title, statement, unitId}  개념 등록: MariaDB → KG → 캐시
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = CreateBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return badRequest(body.error);
  try {
    return Response.json(await createConcept({ ...body.data, actor: s.user.email || s.user.name || s.user.id }));
  } catch (e) {
    return failed("개념 등록", e);
  }
}

const DeleteBody = z.object({
  conceptId: z.number().int().positive(),
  reason: z.string().trim().max(500).optional(),
});

// PUT /api/math-ontology/concept {conceptId, title?, statement?, unitId?}  개념 수정: MariaDB → KG → 캐시
export async function PUT(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = UpdateBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return badRequest(body.error);
  try {
    return Response.json(await updateConcept({ ...body.data, actor: s.user.email || s.user.name || s.user.id }));
  } catch (e) {
    return failed("개념 수정", e);
  }
}

// DELETE /api/math-ontology/concept {conceptId, reason?}  중복 개념 제거: MariaDB(is_on=0) → KG 숨김 → 캐시 전파
export async function DELETE(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const raw = await request.json().catch(() => null);
  const body = DeleteBody.safeParse(raw);
  if (!body.success) return badRequest(body.error);
  try {
    return Response.json(
      await deleteConcept({
        conceptId: body.data.conceptId,
        reason: body.data.reason ?? null,
        actor: s.user.email || s.user.name || s.user.id,
      })
    );
  } catch (e) {
    return failed("개념 제거", e);
  }
}
