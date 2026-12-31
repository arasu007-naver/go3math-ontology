import type { OntologyProblemDTO } from "../mathOntology.ts";
import {
  buildImportedProblemDto,
  type ImportedExampleRawItem,
} from "../conceptExamples.ts";
import { validateMathJaxHtml } from "../mathjaxHtml.ts";
import { convertImportedMarkdownToMathJaxHtml } from "../importedMarkdownHtml.ts";

export { convertImportedMarkdownToMathJaxHtml, normalizeLatexDelimitersForMarkdown } from "../importedMarkdownHtml.ts";

export type ImportedMathValidationWarning = {
  index: number;
  field: "problem" | "solution" | "answer" | "hint";
  kind: string;
  message: string;
  snippet: string;
};

/**
 * 파싱된 JSON examples 목록을 MathJaxWrapper 호환 HTML로 일괄 변환하고
 * 실제 `@mathjax/src` 엔진으로 렌더링 오류 여부를 검증한다.
 */
export async function convertImportedExamplesToMathJaxHtml(
  items: ImportedExampleRawItem[],
  fileName: string
): Promise<{
  problems: OntologyProblemDTO[];
  warnings: ImportedMathValidationWarning[];
}> {
  const problems: OntologyProblemDTO[] = [];
  const warnings: ImportedMathValidationWarning[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const seq = i + 1;

    const problemHtml = convertImportedMarkdownToMathJaxHtml(item.problem, {
      imageRole: "body",
    });
    const solutionHtml = item.solution
      ? convertImportedMarkdownToMathJaxHtml(item.solution, {
          imageRole: "solution",
        })
      : "";
    const answerHtml = item.answer
      ? convertImportedMarkdownToMathJaxHtml(item.answer, {
          imageRole: "solution",
          inline: true,
        })
      : "";
    const hintHtml = item.hint
      ? convertImportedMarkdownToMathJaxHtml(item.hint, {
          imageRole: "body",
        })
      : null;

    const checks: Array<["problem" | "solution" | "answer" | "hint", string]> = [
      ["problem", problemHtml],
      ["solution", solutionHtml],
      ["answer", answerHtml],
      ["hint", hintHtml ?? ""],
    ];

    for (const [field, html] of checks) {
      if (!html) continue;
      const validation = await validateMathJaxHtml(html);
      if (!validation.ok) {
        for (const err of validation.errors) {
          warnings.push({
            index: seq,
            field,
            kind: err.kind,
            message: err.message,
            snippet: err.snippet,
          });
        }
      }
    }

    problems.push(
      buildImportedProblemDto(seq, fileName, item.label, {
        problemHtml,
        solutionHtml,
        answerHtml,
        hintHtml,
      })
    );
  }

  return { problems, warnings };
}
