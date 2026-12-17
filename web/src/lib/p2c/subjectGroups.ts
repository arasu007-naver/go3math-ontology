// 개념 독 과목 묶음: 기초(중등 영역, KG.areaPrefix "L1-") · 고등(과목 노드 "L3-HIGH-") · 논술(KG.essaySubjectPrefix "L3-ESSAY-").
// 클라이언트에서 쓰므로 schema-names 를 import 하지 않고 접두만 둔다.
export const SUBJECT_GROUPS = ["기초", "고등", "논술"] as const;
export type SubjectGroup = (typeof SUBJECT_GROUPS)[number];

const AREA_PREFIX = "L1-";
const ESSAY_PREFIX = "L3-ESSAY-";

export function subjectGroupOf(subjectId: string): SubjectGroup {
  if (subjectId.startsWith(AREA_PREFIX)) return "기초";
  if (subjectId.startsWith(ESSAY_PREFIX)) return "논술";
  return "고등";
}

// 중등 단원 칩 앞에 붙이는 학년 꼬리표(중1·중2·중3). 고등 단원은 null.
export function gradeLabel(grade: number | null | undefined): string | null {
  return grade == null ? null : `중${grade}`;
}
