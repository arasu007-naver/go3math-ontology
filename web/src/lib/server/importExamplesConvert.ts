import type { OntologyProblemDTO } from "../mathOntology.ts";
import {
  buildImportedProblemDto,
  type ImportedExampleRawItem,
} from "../conceptExamples.ts";
import {
  markdownInlineToMathJaxHtml,
  markdownToMathJaxHtml,
  replaceRawMarkdownImagesInHtml,
  sanitizeTexForMathJax,
  validateMathJaxHtml,
  type ImageWidthRole,
} from "../mathjaxHtml.ts";

export type ImportedMathValidationWarning = {
  index: number;
  field: "problem" | "solution" | "answer" | "hint";
  kind: string;
  message: string;
  snippet: string;
};

const EXISTING_HTML_BLOCK_RE =
  /<(?:div|p|br|img|table|thead|tbody|tr|td|th|ul|ol|li|hr)\b[^>]*>/i;

/**
 * LLM이 생성한 LaTeX Markdown의 `\[...\]` / `\(...\)` 구분자를
 * `remark-math`가 인식하는 `$$...$$` / `$...$`로 정규화한다(코드 블록·인라인 코드 제외).
 */
export function normalizeLatexDelimitersForMarkdown(md: string): string {
  const normalized = String(md ?? "").replace(/\r\n?/g, "\n");
  // 코드 펜스 / 인라인 코드는 건드리지 않고 분리 처리
  const segments = normalized.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((seg, idx) => {
      if (idx % 2 === 1) return seg;
      let out = seg;
      // Display math: \[ ... \] -> $$\n...\n$$
      out = out.replace(/\\\[([\s\S]*?)\\\]/g, (_m, body: string) => {
        const inner = body.trim();
        return `\n\n$$\n${inner}\n$$\n\n`;
      });
      // Inline math: \( ... \) -> $...$ (여러 줄 환경 포함 시 $$...$$)
      out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_m, body: string) => {
        const inner = body.trim();
        if (inner.includes("\n") || /\\begin\{/.test(inner)) {
          return `\n\n$$\n${inner}\n$$\n\n`;
        }
        return `$${inner}$`;
      });
      return out;
    })
    .join("");
}

/**
 * `$$...$$` 블록·표·목록 바깥의 단일 줄바꿈을 Markdown 강제 줄바꿈(`  \n`)으로 유지해
 * 단계별 풀이 문장이 한 줄로 뭉치지 않도록 한다.
 */
function preserveSoftLineBreaks(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inDisplayMath = false;
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }

    if (trimmed === "$$") {
      inDisplayMath = !inDisplayMath;
      out.push(line);
      continue;
    }
    if (inDisplayMath) {
      out.push(line);
      continue;
    }

    const next = i + 1 < lines.length ? lines[i + 1] : null;
    const nextTrimmed = next?.trim() ?? "";
    const isTableLine = /^\|.*\|$/.test(trimmed) || /^\|?[-:| ]+\|[-:| ]*$/.test(trimmed);
    const nextIsStructural =
      next === null ||
      nextTrimmed === "" ||
      nextTrimmed === "$$" ||
      /^```/.test(nextTrimmed) ||
      /^#{1,6}\s/.test(nextTrimmed) ||
      /^[-*+]\s/.test(nextTrimmed) ||
      /^\d+\.\s/.test(nextTrimmed) ||
      /^\|/.test(nextTrimmed) ||
      /^[-*_]{3,}$/.test(nextTrimmed);

    if (trimmed !== "" && !isTableLine && !nextIsStructural && !line.endsWith("  ")) {
      out.push(`${line}  `);
    } else {
      out.push(line);
    }
  }

  return out.join("\n");
}

function sanitizeMathInExistingHtml(html: string, imageRole: ImageWidthRole): string {
  let out = html.replace(/\r\n?/g, "\n").trim();
  // \( ... \) 및 \[ ... \] 를 $ / $$ 로 정규화 + <, > -> \lt, \gt
  out = out.replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner: string) => `$$${sanitizeTexForMathJax(inner.trim())}$$`);
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner: string) => `$${sanitizeTexForMathJax(inner.trim())}$`);
  out = out.replace(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$)/g, (m) => {
    const isDisplay = m.startsWith("$$");
    const delim = isDisplay ? "$$" : "$";
    const inner = m.slice(delim.length, -delim.length);
    if (/<\/?[a-zA-Z][^>]*>/.test(inner)) return m;
    const decoded = inner
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
    return `${delim}${sanitizeTexForMathJax(decoded)}${delim}`;
  });
  return replaceRawMarkdownImagesInHtml(out, imageRole);
}

/**
 * JSON examples 항목의 LaTeX equation Markdown(또는 기존 HTML)을
 * MathJaxWrapper(`MathView html`)에서 렌더링 오류 없이 표시할 HTML로 변환한다.
 * - `<`, `>` 기호는 수식 내부에서 `\lt `, `\gt `로 변환되어 HTML 태그 오파싱을 방지한다.
 * - `\(...\)`, `\[...\]`, `$$...$$`, `$...$`, `\lcm`, Markdown 표·목록·굵게·이미지를 일관 변환한다.
 */
export function convertImportedMarkdownToMathJaxHtml(
  raw: string,
  opts: { imageRole?: ImageWidthRole; inline?: boolean } = {}
): string {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "";

  const imageRole = opts.imageRole ?? "body";
  if (EXISTING_HTML_BLOCK_RE.test(trimmed)) {
    return sanitizeMathInExistingHtml(trimmed, imageRole);
  }

  const normalized = preserveSoftLineBreaks(
    normalizeLatexDelimitersForMarkdown(trimmed)
  );
  if (opts.inline && !normalized.includes("\n")) {
    return markdownInlineToMathJaxHtml(normalized, { imageRole });
  }
  return markdownToMathJaxHtml(normalized, { imageRole });
}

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
