// KG 단원(kg.nodes id) → 원본 MariaDB math_concepts 의 분류 값. 개념 등록·수정과 db-sync-kg-to-mariadb 가 같이 쓴다.

// Explicit 52 PG L4-H* units -> 22 MariaDB 2022 core math_chapters.id
export const L4_TO_MARIADB_CHAPTER: Record<string, number> = {
  // S15 공통수학1
  "L4-HCM1-01": 94, "L4-HCM1-02": 94,
  "L4-HCM1-03": 95, "L4-HCM1-04": 95, "L4-HCM1-05": 95, "L4-HCM1-06": 95,
  "L4-HCM1-08": 96, "L4-HCM1-09": 96,
  "L4-HCM1-07": 97,
  // S16 공통수학2
  "L4-HCM2-05": 98, "L4-HCM2-06": 98, "L4-HCM2-07": 98, "L4-HCM2-08": 98,
  "L4-HCM2-01": 99, "L4-HCM2-02": 99,
  "L4-HCM2-03": 100, "L4-HCM2-04": 100,
  // S17 대수
  "L4-HALG-01": 101, "L4-HALG-02": 101, "L4-HALG-03": 101,
  "L4-HALG-04": 102, "L4-HALG-05": 102,
  "L4-HALG-06": 103, "L4-HALG-07": 103, "L4-HALG-08": 103,
  // S18 미적분Ⅰ
  "L4-HCAL1-01": 104, "L4-HCAL1-02": 104,
  "L4-HCAL1-03": 105, "L4-HCAL1-04": 105,
  "L4-HCAL1-05": 106, "L4-HCAL1-06": 106, "L4-HCAL1-07": 106,
  // S19 확률과 통계
  "L4-HPS-01": 107, "L4-HPS-02": 107,
  "L4-HPS-03": 108, "L4-HPS-04": 108,
  "L4-HPS-05": 109, "L4-HPS-06": 109,
  // S20 미적분Ⅱ
  "L4-HCAL2-01": 110, "L4-HCAL2-02": 110,
  "L4-HCAL2-03": 111, "L4-HCAL2-04": 111, "L4-HCAL2-05": 111, "L4-HCAL2-06": 111,
  "L4-HCAL2-07": 112, "L4-HCAL2-08": 112,
  // S21 기하
  "L4-HGEO-04": 113,
  "L4-HGEO-01": 114, "L4-HGEO-02": 114, "L4-HGEO-03": 114,
  "L4-HGEO-05": 115, "L4-HGEO-06": 115,
};

// 중학 단원은 원본에 22개정 대단원이 없어 chapter_id 를 비운다 (db-import-middle-kg 와 같음)
export const mariaChapterOf = (unitId: string | null): number | null =>
  (unitId && L4_TO_MARIADB_CHAPTER[unitId]) || null;

// areas: 단원이 속한 영역 노드 id (중학 단원의 분야 판단용)
export function mathFieldOfUnit(unitId: string, areas: string[] = []): string {
  if (unitId.startsWith("L4-HPS-") || unitId === "L4-HCM1-08" || unitId === "L4-HCM1-09") return "COMBINATORICS";
  if (unitId.startsWith("L4-HCAL1-") || unitId.startsWith("L4-HCAL2-")) return "CALCULUS";
  if (unitId.startsWith("L4-HGEO-")) return unitId === "L4-HGEO-01" || unitId === "L4-HGEO-02" ? "VECTORS" : "GEOMETRY";
  if (unitId.startsWith("L3-MID")) {
    if (areas.includes("L1-NUM")) return "NUMBERS";
    if (areas.includes("L1-GEO")) return "GEOMETRY";
    if (areas.includes("L1-PROB")) return "STATISTICS";
  }
  return "ALGEBRA";
}

export function curriculumOfUnit(unitId: string): { curriculumType: string; schoolType: string } {
  const mid = /^L3-MID([1-3])-/.exec(unitId);
  if (mid) return { curriculumType: `MIDDLESCHOOL_${mid[1]}`, schoolType: "MIDDLESCHOOL" };
  const grade = /^L4-HCM[12]-/.test(unitId) ? 1 : /^L4-H(ALG|CAL1)-/.test(unitId) ? 2 : 3;
  return { curriculumType: `HIGHSCHOOL_${grade}`, schoolType: "HIGHSCHOOL" };
}
