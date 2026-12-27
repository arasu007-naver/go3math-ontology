import { preprocessMarkdownForMathJax } from "./mathjaxHtmlConvert.ts";

// 고등 교재 문제집(문제·해설 합본 JSON) → kg.problems 적재 계획. DB 접근 없음(scripts/db-import-high-kg.ts 가 사용).

export type RawHighProblem = {
  id: string;
  book: string;
  part: string;
  unit: string;
  chapter: number;
  chapterTitle: string;
  section: string;
  subtype: string | null;
  number: number | string;
  problem: string | null;
  answer: string | null;
  keyPoint: string | null;
  solution: string | null;
  status: string;
};

// 교재의 장 → 2022 개정 고등 과목(L3-HIGH-*)·대단원(L4-H*) 대응표. db/high-textbook-*.json
export type HighTextbookMap = {
  sourceBook: string;
  dataset: string; // 저장소 루트 기준 경로
  grade: string | null;
  // unit 이 null 이면 과목에만 연결한다
  chapters: Record<string, { title: string; subject: string; unit: string | null; rationale: string }>;
  conceptLinks: Record<string, number>; // 문항 id → kg.math_concepts.source_id
};

export type AnswerIssue = "answer_from_solution" | "answer_missing" | "answer_unreadable";

export type HighProblem = {
  externalId: string;
  sectionType: "chapter_problem" | "subject_problem";
  sectionLabel: string;
  questionFormat: "선택형" | "서술형/단답형";
  problemNum: number | null;
  problemMd: string;
  keyPoint: string | null;
  answerMd: string;
  solutionMd: string;
  displayOrder: number;
  units: { unitId: string; relationKind: "chapter_problem" | "subject_problem" }[];
  unitRationale: string;
  conceptSourceId: number | null;
  answerIssue: AnswerIssue | null;
  meta: Record<string, unknown>;
};

// 예제 풀이의 첫 줄: "(ㄱ) |구하는것은| …" 또는 "(ㅈ) |주어진조건| …" (OCR 띄어쓰기·전각 문자 포함)
const SOLUTION_START = /^.*(?:구하\s*는\s*것\s*은|주\s*어\s*진\s*조\s*건|알고\s*있\s*는\s*것)\s*[|｜]/m;
const CHOICE_LINE = /^\s*(?:[(（][1-5][)）]|[①-⑤])/gm;
const CHOICE = "([①-⑤]|[(（][1-5][)）])";

export function splitInlineSolution(text: string): { problem: string; solution: string } | null {
  const m = SOLUTION_START.exec(text);
  if (!m) return null;
  return { problem: text.slice(0, m.index).trim(), solution: text.slice(m.index).trim() };
}

function toCircled(choice: string): string {
  const digit = /[1-5]/.exec(choice);
  return digit ? "①②③④⑤"[Number(digit[0]) - 1] : choice;
}

// 정답 표기를 정리한다. 알 수 없는 정답은 지어내지 않고 안내 문구와 issue 를 남긴다.
export function normalizeAnswer(
  raw: string | null,
  solution: string | null,
  isChoice: boolean
): { answer: string; issue: AnswerIssue | null } {
  const text = (raw ?? "").trim().replace(/^\}\s*/, "");
  const fallback = solution?.trim() ? "풀이 참조" : "정답 미수록";
  if (isChoice) {
    const direct = new RegExp(`^${CHOICE}`).exec(text);
    if (direct) return { answer: toCircled(direct[1]), issue: null };
    const inSolution = [...(solution ?? "").matchAll(new RegExp(`답\\s*${CHOICE}`, "g"))].at(-1);
    if (inSolution) return { answer: toCircled(inSolution[1]), issue: "answer_from_solution" };
    return { answer: fallback, issue: text ? "answer_unreadable" : "answer_missing" };
  }
  if (!text) return { answer: fallback, issue: "answer_missing" };
  if (/\\\\$/.test(text)) return { answer: fallback, issue: "answer_unreadable" };
  return { answer: text.includes("\\") && !text.includes("$") ? `$${text}$` : text, issue: null };
}

export function buildHighProblems(
  raws: RawHighProblem[],
  map: HighTextbookMap
): { problems: HighProblem[]; skipped: string[] } {
  const problems: HighProblem[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();

  raws.forEach((p, index) => {
    if (seen.has(p.id)) throw new Error(`중복 문제 ID: ${p.id}`);
    seen.add(p.id);
    if (p.book !== map.sourceBook) throw new Error(`교재 이름이 다릅니다: ${p.id} (${p.book} != ${map.sourceBook})`);
    const chapter = map.chapters[String(p.chapter)];
    if (!chapter) throw new Error(`단원표에 없는 장: ${p.chapter} (${p.id})`);
    if (chapter.title !== p.chapterTitle) {
      throw new Error(`장 제목이 단원표와 다릅니다: ${p.id} (${p.chapterTitle} != ${chapter.title})`);
    }
    if (!p.problem?.trim()) {
      skipped.push(p.id);
      return;
    }

    let problemText = p.problem;
    let solutionText = p.solution;
    if (p.status === "inline_solution") {
      const split = splitInlineSolution(p.problem);
      if (!split?.problem) throw new Error(`본문에서 풀이 시작을 찾을 수 없습니다: ${p.id}`);
      problemText = split.problem;
      solutionText = split.solution;
    }

    const isChoice = (problemText.match(CHOICE_LINE)?.length ?? 0) >= 3 || /^[①-⑤]/.test(p.answer?.trim() ?? "");
    const { answer, issue } = normalizeAnswer(p.answer, solutionText, isChoice);
    const sectionType = chapter.unit ? "chapter_problem" : "subject_problem";

    problems.push({
      externalId: p.id,
      sectionType,
      sectionLabel: p.section,
      questionFormat: isChoice ? "선택형" : "서술형/단답형",
      problemNum: typeof p.number === "number" ? p.number : null,
      problemMd: preprocessMarkdownForMathJax(problemText),
      keyPoint: p.keyPoint?.trim() ? preprocessMarkdownForMathJax(p.keyPoint) : null,
      answerMd: preprocessMarkdownForMathJax(answer),
      solutionMd: preprocessMarkdownForMathJax(solutionText ?? ""),
      displayOrder: index + 1,
      units: [
        ...(chapter.unit ? [{ unitId: chapter.unit, relationKind: "chapter_problem" as const }] : []),
        { unitId: chapter.subject, relationKind: "subject_problem" as const },
      ],
      unitRationale: `${p.chapterTitle}: ${chapter.rationale}`,
      conceptSourceId: map.conceptLinks[p.id] ?? null,
      answerIssue: issue,
      meta: {
        part: p.part,
        originalUnit: p.unit,
        chapter: p.chapter,
        chapterTitle: p.chapterTitle,
        subtype: p.subtype,
        number: p.number,
        sourceStatus: p.status,
        answerIssue: issue,
        mathjaxValidated: true,
      },
    });
  });

  const loaded = new Set(problems.map((p) => p.externalId));
  const unknown = Object.keys(map.conceptLinks).filter((id) => !loaded.has(id));
  if (unknown.length) throw new Error(`conceptLinks 에 적재 대상이 아닌 문항이 있습니다: ${unknown.join(", ")}`);
  return { problems, skipped };
}
