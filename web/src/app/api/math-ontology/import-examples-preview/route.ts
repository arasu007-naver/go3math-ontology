import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { parseImportedExamplesRaw } from "@/lib/conceptExamples";
import { getOntologyConceptLocation } from "@/lib/server/mathOntologyQueries";
import { convertImportedExamplesToMathJaxHtml } from "@/lib/server/importExamplesConvert";

const Body = z.object({
  rawText: z.string().min(1),
  fileName: z.string().max(255).optional(),
});

// POST /api/math-ontology/import-examples-preview
// { conceptId, examples: [{ 문제, 풀이 }, ...] } JSON의 Markdown+LaTeX를
// MathJaxWrapper 호환 HTML로 변환·검증하고, 온톨로지 트리상의 개념 위치를 함께 반환한다.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsedBody = Body.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return Response.json(
      { error: "유효한 JSON 텍스트(rawText)가 필요합니다." },
      { status: 400 }
    );
  }

  const parsedJson = parseImportedExamplesRaw(
    parsedBody.data.rawText,
    parsedBody.data.fileName
  );
  if (!parsedJson.ok) {
    return Response.json({ error: parsedJson.error }, { status: 400 });
  }

  const { conceptId, fileName, items } = parsedJson.data;

  try {
    const [location, converted] = await Promise.all([
      getOntologyConceptLocation(conceptId),
      convertImportedExamplesToMathJaxHtml(items, fileName),
    ]);

    if (!location) {
      return Response.json(
        { error: `개념 #${conceptId}을(를) 온톨로지 트리에서 찾을 수 없습니다.` },
        { status: 404 }
      );
    }

    const rawByProblemId: Record<
      number,
      { problemMd: string; solutionMd: string; answerMd: string; hintMd: string | null }
    > = {};
    items.forEach((item, idx) => {
      rawByProblemId[-(idx + 1)] = {
        problemMd: item.problem,
        solutionMd: item.solution,
        answerMd: item.answer,
        hintMd: item.hint ? item.hint : null,
      };
    });

    return Response.json({
      location,
      fileName,
      problems: converted.problems,
      rawByProblemId,
      warnings: converted.warnings,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
