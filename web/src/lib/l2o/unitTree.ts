// 2022 단원 목록 → 과목·단원 트리 (UnitDecisionDialog · ChapterDecisionDialog 공용)
export type UnitLite = { unitId: string; path: string };

export const SUBJECT_ORDER = [
  "중1",
  "중2",
  "중3",
  "공통 수학1",
  "공통 수학2",
  "대수",
  "미적분Ⅰ",
  "확률과 통계",
  "미적분Ⅱ",
  "기하",
];

export type TreeUnit = {
  unitId: string;
  path: string;
  unitName: string;
  areaName?: string;
};

export type SubjectNode = {
  key: string;
  name: string;
  units: TreeUnit[];
};

export type SchoolNode = {
  key: "MID" | "HIGH" | "STUDY";
  name: string;
  subjects: SubjectNode[];
};

export function buildUnitTree(all: UnitLite[], query: string): SchoolNode[] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? all.filter((u) => u.path.toLowerCase().includes(q) || u.unitId.toLowerCase().includes(q))
    : all;

  const midMap = new Map<string, TreeUnit[]>();
  const highMap = new Map<string, TreeUnit[]>();
  const study: TreeUnit[] = [];

  for (const u of filtered) {
    const parts = u.path.split(" > ");
    if (u.unitId.startsWith("L3-STUDY-")) {
      study.push({ unitId: u.unitId, path: u.path, unitName: parts[parts.length - 1] ?? u.path });
      continue;
    }
    const isHigh = u.unitId.startsWith("L4-H") || parts[0] === "고등";
    if (isHigh) {
      const subject = parts[1] ?? "기타";
      const unitName = parts[2] ?? parts[parts.length - 1] ?? u.path;
      const list = highMap.get(subject) ?? [];
      list.push({ unitId: u.unitId, path: u.path, unitName });
      highMap.set(subject, list);
    } else {
      const subject = parts[0] ?? "중등";
      const areaName = parts.length >= 3 ? parts[1] : undefined;
      const unitName = parts[parts.length - 1] ?? u.path;
      const list = midMap.get(subject) ?? [];
      list.push({ unitId: u.unitId, path: u.path, unitName, areaName });
      midMap.set(subject, list);
    }
  }

  const sortSubjects = (entries: [string, TreeUnit[]][], prefix: string): SubjectNode[] =>
    entries
      .sort(([a], [b]) => {
        const ia = SUBJECT_ORDER.indexOf(a);
        const ib = SUBJECT_ORDER.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.localeCompare(b, "ko");
      })
      .map(([name, units]) => ({
        key: `${prefix}:${name}`,
        name: name === "중1" ? "중학 수학 1 (중1)" : name === "중2" ? "중학 수학 2 (중2)" : name === "중3" ? "중학 수학 3 (중3)" : name,
        units: [...units].sort((a, b) => a.unitId.localeCompare(b.unitId)),
      }));

  const schools: SchoolNode[] = [];
  if (midMap.size > 0) {
    schools.push({
      key: "MID",
      name: "중학교 과정",
      subjects: sortSubjects([...midMap.entries()], "MID"),
    });
  }
  if (highMap.size > 0) {
    schools.push({
      key: "HIGH",
      name: "고등학교 과정",
      subjects: sortSubjects([...highMap.entries()], "HIGH"),
    });
  }
  // 수학 외 항목(학습법·문제 해결 전략·평가·교육과정 설명 등)용
  if (study.length > 0) {
    schools.push({
      key: "STUDY",
      name: "수학 학습 (수학 외)",
      subjects: [{ key: "STUDY:수학 학습", name: "수학 학습", units: study.sort((a, b) => a.unitId.localeCompare(b.unitId)) }],
    });
  }
  return schools;
}


export type CurriculumSubject = { key: string; name: string; areas: { name: string | null; units: TreeUnit[] }[] };

// 2022 개정 과목 목록(STUDY 제외, SUBJECT_ORDER 순서). 중학교는 영역별로 묶고, 고등은 영역 하나(name null).
export function curriculumSubjects(all: UnitLite[]): CurriculumSubject[] {
  return buildUnitTree(all, "")
    .filter((s) => s.key !== "STUDY")
    .flatMap((s) => s.subjects)
    .map((subj) => {
      const areas = new Map<string | null, TreeUnit[]>();
      for (const u of subj.units) {
        const k = u.areaName ?? null;
        areas.set(k, [...(areas.get(k) ?? []), u]);
      }
      return { key: subj.key, name: subj.key.slice(subj.key.indexOf(":") + 1), areas: [...areas].map(([name, units]) => ({ name, units })) };
    });
}
