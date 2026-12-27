// p2c 가 읽는 원본 이름은 이 파일에만 둔다(docs/p2c-schema.md). 기출문제 원본 이름은 e2c 와 같다.
export { PROBLEM_TABLE, PROBLEM_COLS } from "../e2c/schema-names.ts";

// 대상 필터: 수학 문항 중 노출(is_on=1)
export const PROBLEM_TARGET = "subject_type = 'MATH' AND is_on = 1";

// legacy 문제–개념 연결 테이블: 없음(Open Decision 2). 생기면 이름을 넣고 힌트를 켠다.
export const LEGACY_PROBLEM_CONCEPT_TABLE: string | null = null;

export const KG = {
  concepts: "kg.math_concepts",
  conceptUnit: "kg.concept_unit_edges", // is_active AND is_primary
  conceptPrereq: "kg.concept_prerequisites", // src 가 앞
  problems: "kg.problems", // apply 반영 대상(db/problems-schema.sql). legacy_question_unit_id = question_units.id
  problemConcept: "kg.problem_concept_edges",
  problemUnit: "kg.problem_unit_edges",
  workLog: "kg.work_log",
  nodes: "kg.nodes",
  edges: "kg.edges",
  unitPrefix: "L4-H", // 고등 대단원 level 노드
  subjectPrefix: "L3-HIGH-", // 과목 노드
  basicUnitPrefix: "L3-MID", // 중등 대단원 level 노드(과목 노드 없음: 영역 L1 → PREREQUISITE L2 → 단원)
  prePrefix: "L2-", // 영역별 PREREQUISITE 노드
  areaPrefix: "L1-", // 영역 노드 = 개념 독의 기초 과목
  essaySubjectPrefix: "L3-ESSAY-", // 수리논술 과목 노드(개념 독 전용, 파이프라인 후보 아님)
  essayUnitPrefix: "L4-ESSAY", // 수리논술 대단원
} as const;
