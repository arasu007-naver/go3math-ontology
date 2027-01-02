import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import {
  QuestionUnitEditError,
  createQuestionUnit,
  getQuestionUnitForProblem,
  saveQuestionUnit,
} from "@/lib/server/questionUnitEdit";

const ID_ERR = "problemId 또는 legacyQuestionUnitId 중 하나를 보내세요.";

const Body = z
  .object({
  problemId: z.number().int().positive().optional(),
  legacyQuestionUnitId: z.number().int().positive().optional(),
  conceptId: z.number().int().positive().optional(),
  rawStatement: z.string().trim().min(1, "문제본문을 입력하세요.").max(200000),
  rawNoteStatement: z.string().max(200000),
  rawChoiceStatement: z.string().max(200000),
  answer: z.string().max(2000),
  })
  .refine((b) => (b.problemId != null) !== (b.legacyQuestionUnitId != null), { message: ID_ERR });

const CreateBody = z.object({
  unitId: z.string().min(1, "단원을 선택하세요.").max(64),
  rawStatement: z.string().trim().min(1, "문제본문을 입력하세요.").max(200000),
  rawNoteStatement: z.string().max(200000),
  rawChoiceStatement: z.string().max(200000),
  answer: z.string().max(2000),
  fromLegacyQuestionUnitId: z.number().int().positive().optional(),
});

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// GET /api/math-ontology/question-unit?problemId=  원본(question_units) 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const sp = new URL(request.url).searchParams;
  const rawP = sp.get("problemId");
  const rawL = sp.get("legacyQuestionUnitId");
  if ((rawP != null) === (rawL != null)) return Response.json({ error: ID_ERR }, { status: 400 });
  const raw = (rawP ?? rawL) as string;
  const id = /^\d+$/.test(raw) ? Number(raw) : 0;
  if (!Number.isSafeInteger(id) || id <= 0) return Response.json({ error: ID_ERR }, { status: 400 });
  try {
    return Response.json(await getQuestionUnitForProblem(rawP != null ? { problemId: id } : { legacyQuestionUnitId: id }));
  } catch (e) {
    if (e instanceof QuestionUnitEditError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `문제 조회 실패: ${msg(e)}` }, { status: 500 });
  }
}

// PUT /api/math-ontology/question-unit  원본 수정 → kg.problems 전파 → 캐시 갱신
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
    return Response.json(await saveQuestionUnit({ ...parsed.data, actor }));
  } catch (e) {
    if (e instanceof QuestionUnitEditError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `문제 저장 실패: ${msg(e)}` }, { status: 500 });
  }
}

// POST /api/math-ontology/question-unit  편집 중인 내용을 고른 단원의 새 문제로 등록 (원본은 그대로)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const parsed = CreateBody.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const actor = s.user.email || s.user.name || s.user.id;
  try {
    return Response.json(await createQuestionUnit({ ...parsed.data, actor }));
  } catch (e) {
    if (e instanceof QuestionUnitEditError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: `문제 등록 실패: ${msg(e)}` }, { status: 500 });
  }
}
