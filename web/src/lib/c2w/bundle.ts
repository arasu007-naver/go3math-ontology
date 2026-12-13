import { sha256 } from "../e2c/hash.ts";
import type { RawProblem } from "../e2c/preprocess.ts";
import { buildIndexInput, clean, type RawIndexBundle } from "../i2c/input.ts";
import { buildProblemInput } from "../p2c/input.ts";
import type { BundleFlag, ConceptBundle, IndexBundle } from "./types.ts";

// §4 단계 1: 개념 묶음. DB 에서 읽은 원본 행(RawConceptData)을 받아 순수하게 ConceptBundle 을 만든다.
export const PIPELINE_VERSION = "c2w-bundle-v1";
export const MAX_BUNDLE_CHARS = 12000;
export const MAX_PREREQ = 3;
export const MAX_NEXT = 2;
export const MAX_INDEX = 5;
export const MAX_CARDS = 3;
export const MAX_QUIZZES = 3;

export type RawConceptData = {
  concept: {
    id: number | string; title: string | null; statement: string | null; html_statement?: string | null; concept_type?: string | null;
    math_field?: string | null; difficulty_level?: number | null;
  };
  unit: { unit_id: string; unit_name: string | null; unit_order: number | null; subject_name: string | null; subject_order: number | null } | null;
  achievements: string[];
  prerequisites: { id: number | string; title: string | null; statement: string | null }[];
  next: { id: number | string; title: string | null }[];
  indexBundles: (RawIndexBundle & { isPrimary: boolean })[];
  problem: { role: "primary" | "secondary"; raw: RawProblem } | null;
};

export type BundleResult = { bundle: ConceptBundle; skip: "skipped_no_content" | null };

function toIndexBundle(raw: RawIndexBundle & { isPrimary: boolean }): IndexBundle | null {
  const { input, skip } = buildIndexInput(raw);
  if (skip) return null;
  const d = input.dictionary;
  return {
    indexId: input.indexId,
    term: input.term,
    bookStem: input.bookStem,
    isPrimary: raw.isPrimary,
    ...(input.indexDefinition ? { indexDefinition: input.indexDefinition } : {}),
    ...(input.formula ? { formula: input.formula } : {}),
    ...(d
      ? { dictionary: { definition: d.definition, ...(d.geometricMeaning ? { geometricMeaning: d.geometricMeaning } : {}), theorems: d.theorems, misconceptions: d.misconceptions, examples: d.examples } }
      : {}),
    flashcards: input.flashcards.slice(0, MAX_CARDS).map((c) => ({ front: c.front, back: c.back, ...(c.hint ? { hint: c.hint } : {}) })),
    quizzes: input.quizzes.slice(0, MAX_QUIZZES).map((q) => ({ question: q.question, answer: q.answer, hints: q.hints })),
  };
}

// 묶음 본문(해시·길이 계산 대상). inputHash·sources 는 제외
type Body = Omit<ConceptBundle, "inputHash">;
const size = (b: Body) => JSON.stringify(b).length;

// §4 길이 상한: 퀴즈 → 카드 → 색인 묶음 순으로 줄인다
function shrink(b: Body): boolean {
  for (const key of ["quizzes", "flashcards"] as const) {
    for (let i = b.indexBundles.length - 1; i >= 0; i--) {
      if (b.indexBundles[i][key].length) {
        b.indexBundles[i][key].pop();
        return true;
      }
    }
  }
  if (b.indexBundles.length) {
    b.indexBundles.pop();
    return true;
  }
  return false;
}

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n) + "…(중략)");

export function buildBundle(raw: RawConceptData): BundleResult {
  const c = raw.concept;
  const conceptId = Number(c.id);
  const statement = clean(c.statement) || clean(c.html_statement);
  const flags: BundleFlag[] = [];
  const sources: string[] = [`concept:${conceptId}`];

  const indexBundles = [...raw.indexBundles]
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || Number(a.index.id) - Number(b.index.id))
    .map(toIndexBundle)
    .filter((x): x is IndexBundle => !!x)
    .slice(0, MAX_INDEX);
  if (!indexBundles.length) flags.push("no_index_bundle");

  let representativeProblem: ConceptBundle["representativeProblem"];
  if (raw.problem) {
    const { input, skip } = buildProblemInput(raw.problem.raw);
    if (!skip) representativeProblem = { problemId: input.problemId, meta: input.meta, problem: input.problemText, solution: input.solutionText, role: raw.problem.role };
  }
  const hasDictExample = indexBundles.some((b) => (b.dictionary?.examples.length ?? 0) > 0);
  const exampleSource: ConceptBundle["exampleSource"] = representativeProblem ? "problem" : hasDictExample ? "dictionary" : "none";
  if (!representativeProblem) flags.push("no_problem");

  const body: Body = {
    conceptId,
    title: clean(c.title),
    statement,
    ...(c.concept_type ? { conceptType: c.concept_type } : {}),
    ...(c.math_field ? { mathField: c.math_field } : {}),
    ...(c.difficulty_level != null ? { difficulty: Number(c.difficulty_level) } : {}),
    unit: {
      unitId: raw.unit?.unit_id ?? "",
      subject: raw.unit?.subject_name ?? "",
      unitName: raw.unit?.unit_name ?? "",
      orderKey: [raw.unit?.subject_order ?? 0, raw.unit?.unit_order ?? 0],
    },
    achievements: [...raw.achievements].sort(),
    prerequisites: raw.prerequisites.slice(0, MAX_PREREQ).map((p) => ({ conceptId: Number(p.id), title: clean(p.title), statement: clip(clean(p.statement), 400) })),
    nextConcepts: raw.next.slice(0, MAX_NEXT).map((p) => ({ conceptId: Number(p.id), title: clean(p.title) })),
    indexBundles,
    ...(representativeProblem ? { representativeProblem } : {}),
    exampleSource,
    sources,
    flags,
    truncated: false,
  };
  let truncated = false;
  while (size(body) > MAX_BUNDLE_CHARS && shrink(body)) truncated = true;
  if (size(body) > MAX_BUNDLE_CHARS && body.representativeProblem) {
    body.representativeProblem = { ...body.representativeProblem, problem: clip(body.representativeProblem.problem, 1500), solution: clip(body.representativeProblem.solution, 2000) };
    truncated = true;
  }
  if (size(body) > MAX_BUNDLE_CHARS) {
    body.statement = clip(body.statement, 4000);
    truncated = true;
  }
  if (truncated) {
    body.truncated = true;
    body.flags.push("truncated");
  }
  // 추적용 출처는 잘라 낸 뒤의 실제 구성으로 남긴다
  body.sources = [
    `concept:${conceptId}`,
    ...body.prerequisites.map((p) => `prereq:${p.conceptId}`),
    ...body.indexBundles.map((b) => `index:${b.indexId}`),
    ...(body.representativeProblem ? [`problem:${body.representativeProblem.problemId}`] : []),
  ];
  const inputHash = sha256(JSON.stringify(body) + "\u0000" + PIPELINE_VERSION);
  return { bundle: { ...body, inputHash }, skip: statement ? null : "skipped_no_content" };
}

// 프롬프트용 묶음 본문(근거 id 를 붙인다: concept, prereq:N, index:N, dict:N, problem:N)
export function bundleText(b: ConceptBundle): string {
  const L: string[] = [];
  L.push(`[concept] ${b.title}${b.conceptType ? ` (${b.conceptType})` : ""}\n과목·단원: ${b.unit.subject} > ${b.unit.unitName}\n본문: ${b.statement}`);
  if (b.achievements.length) L.push(`[성취기준] ${b.achievements.join(", ")}`);
  for (const p of b.prerequisites) L.push(`[prereq:${p.conceptId}] ${p.title}: ${p.statement}`);
  if (b.nextConcepts.length) L.push(`[다음 개념] ${b.nextConcepts.map((n) => n.title).join(", ")}`);
  for (const ix of b.indexBundles) {
    const parts = [`용어: ${ix.term}${ix.isPrimary ? " (주)" : " (관련)"}`, ix.indexDefinition && `정의: ${ix.indexDefinition}`, ix.formula && `공식: ${ix.formula}`];
    if (ix.dictionary) {
      const d = ix.dictionary;
      parts.push(`[dict:${ix.indexId}] 정의: ${d.definition}`);
      if (d.geometricMeaning) parts.push(`기하적 의미: ${d.geometricMeaning}`);
      if (d.misconceptions.length) parts.push(`흔한 오해: ${d.misconceptions.join(" | ")}`);
      if (d.examples.length) parts.push(`예: ${d.examples.map(String).join(" | ")}`);
    }
    ix.flashcards.forEach((f, i) => parts.push(`카드${i + 1}: ${f.front} → ${f.back}`));
    ix.quizzes.forEach((q, i) => parts.push(`퀴즈${i + 1}: ${q.question} / 답: ${q.answer}`));
    L.push(`[index:${ix.indexId}] ${parts.filter(Boolean).join("\n")}`);
  }
  if (b.representativeProblem) L.push(`[problem:${b.representativeProblem.problemId}] 문제: ${b.representativeProblem.problem}\n풀이: ${b.representativeProblem.solution}`);
  else L.push(b.exampleSource === "dictionary" ? "(대표 기출문제 없음: 딕셔너리 예시로 예제를 만든다)" : "(대표 기출문제·예시 없음: 개념 본문만으로 간단한 예제를 새로 만든다)");
  return L.join("\n\n");
}
