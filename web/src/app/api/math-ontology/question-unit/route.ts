import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import {
  QuestionUnitEditError,
  getQuestionUnitForProblem,
  saveQuestionUnit,
} from "@/lib/server/questionUnitEdit";

const Body = z.object({
  problemId: z.number().int().positive(),
  conceptId: z.number().int().positive().optional(),
  rawStatement: z.string().trim().min(1, "문제본문을 입력하세요.").max(200000),
  rawNoteStatement: z.string().max(200000),
  rawChoiceStatement: z.string().max(200000),
  answer: z.string().max(2000),
});

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

// GET /api/math-ontology/question-unit?problemId=  원본(question_units) 조회
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const raw = new URL(request.url).searchParams.get("problemId");
  const problemId = raw != null && /^\d+$/.test(raw) ? Number(raw) : 0;
  if (!Number.isSafeInteger(problemId) || problemId <= 0) {
    return Response.json({ error: "problemId 가 올바르지 않습니다." }, { status: 400 });
  }
  try {
    return Response.json(await getQuestionUnitForProblem(problemId));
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
