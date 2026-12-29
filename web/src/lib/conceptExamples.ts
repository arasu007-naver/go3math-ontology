import type { OntologyProblemDTO } from "./mathOntology.ts";

export type ExampleOwnerFilter = "all" | "with" | "without";

export function filterConceptsByOwner<T extends { exampleCount: number }>(
  concepts: T[],
  filter: ExampleOwnerFilter
): T[] {
  if (filter === "with") return concepts.filter((c) => c.exampleCount > 0);
  if (filter === "without") return concepts.filter((c) => c.exampleCount === 0);
  return concepts;
}

export function togglePicked<T extends { id: number }>(
  map: Record<number, T[]>,
  conceptId: number,
  problem: T,
  op: "add" | "remove"
): Record<number, T[]> {
  const cur = map[conceptId] ?? [];
  if (op === "add") {
    if (cur.some((p) => p.id === problem.id)) return map;
    return { ...map, [conceptId]: [...cur, problem] };
  }
  return { ...map, [conceptId]: cur.filter((p) => p.id !== problem.id) };
}

export function toPlainConceptText(html: string | null | undefined): string {
  if (!html) return "";
  return String(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<br\s*\/?>|<\/(?:div|p|li|tr)\s*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildConceptExamplesPrompt(input: {
  conceptId: number;
  subjectName: string;
  chapterName: string;
  title: string;
  statementHtml: string | null | undefined;
}): string {
  const id = String(input.conceptId);
  const unit = `${input.subjectName.trim()}>${input.chapterName.trim()}`;
  const rawTitle = toPlainConceptText(input.title);
  const rawStatement = Array.from(toPlainConceptText(input.statementHtml)).slice(0, 600).join("").trimEnd();
  return [
    "아래 개념에 알맞은 예제 문제를 첨부된 소스(md 파일)에서 찾아 JSON으로 작성하시오.",
    "",
    `- 개념 ID: ${id}`,
    `- 단원: ${unit}`,
    `- 개념 제목: ${rawTitle}`,
    `- 개념 내용: ${rawStatement}`,
    "",
    "[추출 조건]",
    "1. 반드시 첨부된 소스에 있는 문제만 원문 그대로 추출하고, 없는 문제를 새로 만들지 마시오.",
    "2. 위 개념의 핵심 원리/공식을 직접 연습할 수 있는 문제만 선별하시오.",
    `3. 결과는 파일명 ${id}.json 형식의 유효한 JSON으로만 출력하시오:`,
    `{"conceptId": ${id}, "examples": [{"문제": "...", "풀이": "...", "정답": "..."}]}`,
  ].join("\n");
}

export type ImportedExampleRawItem = {
  problem: string;
  solution: string;
  answer: string;
  hint: string;
  label: string;
};

export type ParsedImportedExamplesRaw = {
  conceptId: number;
  fileName: string;
  items: ImportedExampleRawItem[];
};

export type ParsedImportedExamples = {
  conceptId: number;
  fileName: string;
  problems: OntologyProblemDTO[];
};

const HTML_TAG_RE = /<(?:div|p|br|img|table|thead|tbody|tr|td|th|span|strong|em|b|i|u|ul|ol|li|hr|sub|sup)\b[^>]*>/i;

/**
 * 경량 텍스트→HTML 폴백 변환기(클라이언트 단순 검증/폴백용).
 * 실제 후보 문제 렌더링용 Markdown+LaTeX → MathJax HTML 변환은
 * 서버(`convertImportedExamplesToMathJaxHtml` / `mathjaxHtml.ts`)에서 수행한다.
 */
export function importedTextToHtml(raw: string): string {
  const normalized = String(raw ?? "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) return "";
  if (HTML_TAG_RE.test(normalized)) return normalized;
  return normalized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />");
}

function firstNonEmptyString(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return "";
}

/**
 * `{ conceptId: 63, examples: [{ 문제: "...", 풀이: "..." }, ...] }` 형식의 JSON 문자열에서
 * 원문 Markdown + LaTeX 항목을 추출한다(빈 객체 `{}` 자동 건너뜀).
 */
export function parseImportedExamplesRaw(
  rawText: string,
  fileName = "imported.json"
): { ok: true; data: ParsedImportedExamplesRaw } | { ok: false; error: string } {
  const stripped = String(rawText ?? "")
    .replace(/^\uFEFF/, "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  if (!stripped) {
    return { ok: false, error: "JSON 파일 내용이 비어 있습니다." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    return { ok: false, error: "JSON 형식이 올바르지 않습니다." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      error: "최상위는 { conceptId, examples } JSON 객체여야 합니다.",
    };
  }

  const record = parsed as Record<string, unknown>;
  const rawId = record.conceptId;
  const conceptId =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string" && /^\d+$/.test(rawId.trim())
        ? Number.parseInt(rawId.trim(), 10)
        : Number.NaN;

  if (!Number.isInteger(conceptId) || conceptId <= 0) {
    return { ok: false, error: "유효한 양의 정수 conceptId가 필요합니다." };
  }

  if (!Array.isArray(record.examples)) {
    return { ok: false, error: "examples 배열이 필요합니다." };
  }

  const items: ImportedExampleRawItem[] = [];
  for (const item of record.examples) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const entry = item as Record<string, unknown>;
    const problem = firstNonEmptyString(entry, [
      "문제",
      "problem",
      "problemHtml",
      "question",
    ]);
    if (!problem) continue;

    items.push({
      problem,
      solution: firstNonEmptyString(entry, [
        "풀이",
        "solution",
        "solutionHtml",
        "해설",
      ]),
      answer: firstNonEmptyString(entry, ["정답", "answer", "answerHtml", "답"]),
      hint: firstNonEmptyString(entry, ["힌트", "hint", "hintHtml"]),
      label:
        firstNonEmptyString(entry, ["유형", "제목", "title", "sectionLabel"]) ||
        "가져온 예제",
    });
  }

  if (items.length === 0) {
    return {
      ok: false,
      error: "examples 배열에 유효한 문제(문제 필드)가 없습니다.",
    };
  }

  return {
    ok: true,
    data: {
      conceptId,
      fileName: fileName || `${conceptId}.json`,
      items,
    },
  };
}

export function buildImportedProblemDto(
  seq: number,
  fileName: string,
  label: string,
  fields: {
    problemHtml: string;
    solutionHtml: string;
    answerHtml: string;
    hintHtml: string | null;
  }
): OntologyProblemDTO {
  return {
    id: -seq,
    externalId: `IMPORT-#${seq}`,
    legacyQuestionUnitId: null,
    sourceBook: fileName,
    sectionType: "imported_example",
    sectionLabel: label || "가져온 예제",
    questionFormat: "",
    grade: null,
    highSchoolLink: null,
    examTag: null,
    problemNum: seq,
    relationKind: "imported",
    isPrimary: false,
    displayOrder: seq,
    problemHtml: fields.problemHtml,
    keyPointHtml: null,
    hintHtml: fields.hintHtml,
    answerHtml: fields.answerHtml,
    solutionHtml: fields.solutionHtml,
  };
}

/**
 * JSON 문자열을 파싱해 후보 문제 목록(`OntologyProblemDTO[]`)으로 변환한다.
 * 기존 DB 문제 ID(양수)와 충돌하지 않도록 음수 ID(`-1, -2, ...`)를 부여한다.
 */
export function parseImportedExamplesJson(
  rawText: string,
  fileName = "imported.json"
): { ok: true; data: ParsedImportedExamples } | { ok: false; error: string } {
  const raw = parseImportedExamplesRaw(rawText, fileName);
  if (!raw.ok) return raw;

  const problems = raw.data.items.map((item, idx) =>
    buildImportedProblemDto(idx + 1, raw.data.fileName, item.label, {
      problemHtml: importedTextToHtml(item.problem),
      solutionHtml: item.solution ? importedTextToHtml(item.solution) : "",
      answerHtml: item.answer ? importedTextToHtml(item.answer) : "",
      hintHtml: item.hint ? importedTextToHtml(item.hint) : null,
    })
  );

  return {
    ok: true,
    data: {
      conceptId: raw.data.conceptId,
      fileName: raw.data.fileName,
      problems,
    },
  };
}
