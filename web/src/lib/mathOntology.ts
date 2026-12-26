export type OntologyTrackId = "basic" | "high";

export type OntologySubjectDef = {
  readonly id: string;
  readonly name: string;
  readonly order: number;
};

export const ONTOLOGY_ROOT = {
  id: "root:go3-math",
  label: "Go3 Math",
} as const;

export const TRACK_META: Record<
  OntologyTrackId,
  { readonly id: OntologyTrackId; readonly name: string; readonly subtitle: string }
> = {
  basic: {
    id: "basic",
    name: "기본 과정",
    subtitle: "중학교 1~3학년 핵심 개념·단원",
  },
  high: {
    id: "high",
    name: "고등학교 과정",
    subtitle: "2022 개정 고등학교 수학 과목·단원",
  },
};

export const BASIC_SUBJECTS: readonly OntologySubjectDef[] = [
  { id: "L1-NUM", name: "수와 연산", order: 1 },
  { id: "L1-EXPR", name: "식과 계산", order: 2 },
  { id: "L1-EQ", name: "방정식과 부등식", order: 3 },
  { id: "L1-FUNC", name: "함수", order: 4 },
  { id: "L1-PROB", name: "경우의 수/확률과 통계", order: 5 },
  { id: "L1-GEO", name: "도형", order: 6 },
] as const;

export const HIGH_SUBJECTS: readonly OntologySubjectDef[] = [
  { id: "L3-HIGH-CM1", name: "공통수학1", order: 1 },
  { id: "L3-HIGH-CM2", name: "공통수학2", order: 2 },
  { id: "L3-HIGH-ALG", name: "대수", order: 3 },
  { id: "L3-HIGH-CAL1", name: "미적분1", order: 4 },
  { id: "L3-HIGH-PS", name: "확률과 통계", order: 5 },
  { id: "L3-HIGH-CAL2", name: "미적분2", order: 6 },
  { id: "L3-HIGH-GEO", name: "기하", order: 7 },
] as const;

export const EXTRA_CHAPTER_SUFFIX = ":extra";
export const EXTRA_CHAPTER_NAME = "심화·영역 종합";
export const EXTRA_CHAPTER_ORDER = 99;

export const BASIC_SUBJECT_BY_ID: ReadonlyMap<string, OntologySubjectDef> = new Map(
  BASIC_SUBJECTS.map((s) => [s.id, s])
);

export const HIGH_SUBJECT_BY_ID: ReadonlyMap<string, OntologySubjectDef> = new Map(
  HIGH_SUBJECTS.map((s) => [s.id, s])
);

export const SECTION_LABEL: Record<string, string> = {
  concept_example: "개념 예제",
  test: "개념 완성 테스트",
  review: "영역별 총정리",
  bridge: "중등★고등 연결",
  appendix_example: "도형 성질 예제",
  advanced_essential: "심화 필수 유형",
  subject_problem: "과목 종합문제",
  chapter_problem: "단원 문제",
  exam: "기출문제",
};

export type OntologyChapterDTO = {
  id: string;
  unitId: string;
  name: string;
  grade: number | null;
  order: number;
  trackId: OntologyTrackId;
  subjectId: string;
  conceptCount: number;
  chapterProblemCount: number;
  isExtra?: boolean;
};

export type OntologySubjectDTO = {
  id: string;
  name: string;
  order: number;
  trackId: OntologyTrackId;
  chapterCount: number;
  conceptCount: number;
  chapterProblemCount: number;
  chapters: OntologyChapterDTO[];
};

export type OntologyTrackDTO = {
  id: OntologyTrackId;
  name: string;
  subtitle: string;
  subjects: OntologySubjectDTO[];
};

export type OntologyTreeResponse = {
  root: { id: "root:go3-math"; label: "Go3 Math" };
  tracks: OntologyTrackDTO[];
  stats: {
    basicSubjects: number;
    basicChapters: number;
    basicConcepts: number;
    highSubjects: number;
    highChapters: number;
    highConcepts: number;
  };
};

export type OntologyConceptDTO = {
  id: number;
  sourceId: number;
  title: string;
  statementHtml: string;
  statementPreview: string;
  conceptType: string | null;
  schoolType: string | null;
  exampleCount: number;
  unitId: string;
};

export type OntologyProblemDTO = {
  id: number;
  externalId: string;
  legacyQuestionUnitId: number | null;
  sourceBook: string;
  sectionType: string;
  sectionLabel: string;
  questionFormat: string;
  grade: string | null;
  highSchoolLink: string | null;
  examTag: string | null;
  problemNum: number | null;
  relationKind: string;
  isPrimary: boolean;
  displayOrder: number;
  problemHtml: string;
  keyPointHtml: string | null;
  hintHtml: string | null;
  answerHtml: string;
  solutionHtml: string;
};

export type ChapterConceptsResponse = {
  unitId: string;
  track: OntologyTrackId;
  total: number;
  concepts: OntologyConceptDTO[];
};

export type ConceptProblemsResponse = {
  conceptId: number;
  total: number;
  syncedCount: number;
  problems: OntologyProblemDTO[];
};

export type ChapterQuestionsResponse = {
  unitId: string;
  unitName: string;
  trackId: OntologyTrackId;
  trackName: string;
  subjectId: string;
  subjectName: string;
  grade: number | null;
  total: number;
  syncedCount: number;
  problems: OntologyProblemDTO[];
};

export type OntologySearchItem = {
  conceptId: number;
  sourceId: number;
  title: string;
  statementPreview: string;
  exampleCount: number;
  trackId: OntologyTrackId;
  trackName: string;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
};

export type OntologySearchResponse = {
  q: string;
  track: OntologyTrackId | "all";
  total: number;
  items: OntologySearchItem[];
};

/**
 * Returns true if the unitId belongs to a high-school or essay unit
 * that must be strictly excluded from 기본 과정 (basic track).
 */
export function isHighSchoolUnitId(unitId: string): boolean {
  return (
    unitId.startsWith("L3-HIGH-") ||
    unitId.startsWith("L4-H") ||
    unitId.startsWith("L4-ESSAY-")
  );
}

/**
 * Returns true if the unitId is a basic-track middle-school chapter (L3-MID*)
 * or one of the 6 basic math L1 subjects.
 */
export function isBasicUnitId(unitId: string): boolean {
  return unitId.startsWith("L3-MID") || BASIC_SUBJECT_BY_ID.has(unitId);
}

/**
 * Parses a synthetic extra chapter id (`<L1-id>:extra`) and returns the
 * underlying L1 subject id if it is a valid basic subject; otherwise null.
 */
export function parseExtraUnitId(unitId: string): string | null {
  if (!unitId.endsWith(EXTRA_CHAPTER_SUFFIX)) return null;
  const base = unitId.slice(0, -EXTRA_CHAPTER_SUFFIX.length);
  return BASIC_SUBJECT_BY_ID.has(base) ? base : null;
}

/**
 * Builds the synthetic extra chapter id for a basic subject (`<L1-id>:extra`).
 */
export function makeExtraUnitId(subjectId: string): string {
  return `${subjectId}${EXTRA_CHAPTER_SUFFIX}`;
}

/**
 * Pure domain filter implementing the 기본 과정 High-School Exclusion Rule:
 * - schoolType must NOT be 'HIGHSCHOOL'
 * - concept must NOT be attached to any high-school or essay unit (L3-HIGH-*, L4-H*, L4-ESSAY-*)
 * - concept MUST be attached to at least one middle-school chapter (L3-MID*) or basic L1 subject
 */
export function isBasicConceptEligible(
  schoolType: string | null | undefined,
  unitIds: string[]
): boolean {
  if ((schoolType ?? "").trim().toUpperCase() === "HIGHSCHOOL") {
    return false;
  }
  if (!unitIds.length) {
    return false;
  }
  let hasBasicEdge = false;
  for (const uid of unitIds) {
    if (isHighSchoolUnitId(uid)) {
      return false;
    }
    if (isBasicUnitId(uid)) {
      hasBasicEdge = true;
    }
  }
  return hasBasicEdge;
}

/**
 * Cleanly truncates stripped plain text for concept preview tooltips / search results.
 */
export function truncateStatementPreview(text: string, maxLen = 220): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  if (maxLen <= 1) return normalized.slice(0, maxLen);
  const sliced = normalized.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace >= Math.floor(maxLen * 0.65) ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.trimEnd()}…`;
}

/**
 * Resolves display label for a problem's sectionType / sectionLabel.
 */
export function getSectionLabel(sectionType: string, fallbackLabel?: string | null): string {
  const mapped = SECTION_LABEL[sectionType];
  if (mapped) return mapped;
  const fb = (fallbackLabel ?? "").trim();
  return fb || sectionType;
}
