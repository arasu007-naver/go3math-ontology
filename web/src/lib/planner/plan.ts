// 단원별 학습 플래너의 순수 함수: 유닛 판정, 항목 고르기, 날짜 배정. DB·네트워크 없이 시험한다.
// 설계: docs/superpowers/specs/2026-12-27-unit-planner-design.md

export const MINUTES_PER_UNIT = 3;
export const MAX_DAILY_UNITS = 36;
export const MIN_STUDY_DAY_UNITS = 6; // 쉬는 날(0)이 아니면 가장 큰 항목(3유닛)이 들어갈 만큼은 있어야 한다

export const PLANNER_SUBJECT_IDS = [
  "L3-HIGH-CM1",
  "L3-HIGH-CM2",
  "L3-HIGH-ALG",
  "L3-HIGH-CAL1",
  "L3-HIGH-PS",
] as const;

const UNIT_ID_RE = /^L4-H(CM1|CM2|ALG|CAL1|PS)-\d+$/;
export const isPlannerUnitId = (unitId: string) => UNIT_ID_RE.test(unitId);
// 공통수학은 수능 직접 출제 범위가 아니라 기출 단계를 두지 않는다
export const isCommonMathUnitId = (unitId: string) => /^L4-HCM[12]-/.test(unitId);

export type ItemKind = "concept" | "example" | "chapter" | "exam";
export type ItemResult = "done" | "wrong";

export type UnitCosts = {
  concept: number;
  example: number;
  chapter: number;
  proof: number;
  exam2: number;
  exam3: number;
  exam4: number;
};

export const DEFAULT_UNIT_COSTS: UnitCosts = {
  concept: 1,
  example: 2,
  chapter: 2,
  proof: 3,
  exam2: 1,
  exam3: 2,
  exam4: 3,
};

export type PlanOptions = {
  conceptIds: number[] | null; // null 이면 단원 전체, 아니면 고른 개념과 그 개념에 연결된 문제만
  includeConcepts: boolean; // false 면 문제만 푼다
  examplesPerConcept: number;
  chapterProblems: number;
  exam3: number; // 기출 2·3점
  exam4: number; // 기출 4점
  includeProofs: boolean;
};

export function defaultPlanOptions(unitId: string): PlanOptions {
  const base = { conceptIds: null, includeConcepts: true, examplesPerConcept: 2, includeProofs: false };
  return isCommonMathUnitId(unitId)
    ? { ...base, chapterProblems: 20, exam3: 0, exam4: 0 }
    : { ...base, chapterProblems: 10, exam3: 6, exam4: 10 };
}

// 만들 때마다 고르는 내용. 고른 뒤에 개수를 따로 바꾸면 custom 이 된다.
export type ContentPreset = "all" | "concepts" | "problems";

export function presetOptions(unitId: string, preset: ContentPreset): Omit<PlanOptions, "conceptIds" | "includeProofs"> {
  const { includeConcepts, examplesPerConcept, chapterProblems, exam3, exam4 } = defaultPlanOptions(unitId);
  if (preset === "concepts") return { includeConcepts, examplesPerConcept: 0, chapterProblems: 0, exam3: 0, exam4: 0 };
  return { includeConcepts: preset === "all", examplesPerConcept, chapterProblems, exam3, exam4 };
}

export function presetOf(unitId: string, options: PlanOptions): ContentPreset | "custom" {
  const matches = (p: ContentPreset) =>
    Object.entries(presetOptions(unitId, p)).every(([k, v]) => options[k as keyof PlanOptions] === v);
  return (["all", "concepts", "problems"] as const).find(matches) ?? "custom";
}

export function applicableOptions(unitId: string, options: PlanOptions): PlanOptions {
  return isCommonMathUnitId(unitId) ? { ...options, exam3: 0, exam4: 0 } : options;
}

export type SourceConcept = { id: number; title: string };
export type SourceProblem = {
  id: number;
  label: string;
  isProof: boolean;
  points?: number | null;
};
export type PlanSource = {
  concepts: SourceConcept[];
  prerequisites: { before: number; after: number }[];
  examples: Map<number, SourceProblem[]>; // 개념 id → 예제(표시 순서)
  chapterProblems: SourceProblem[]; // 표시 순서
  exams: SourceProblem[]; // 최근 시험부터
};

export type PlanItemDraft = {
  kind: ItemKind;
  conceptId: number | null;
  problemId: number | null;
  label: string;
  units: number;
};
export type Shortage = { stage: "chapterProblems" | "exam3" | "exam4"; wanted: number; found: number };

export function isProofProblem(p: { sourceBook: string; text: string }): boolean {
  return p.sourceBook.includes("증명수학") || /증명\s*(하|해)|보이시오|보여라|보이라/.test(p.text);
}

export function itemUnits(
  kind: ItemKind,
  p: { isProof?: boolean; points?: number | null },
  costs: UnitCosts = DEFAULT_UNIT_COSTS
): number {
  if (kind === "concept") return costs.concept;
  if (kind === "exam") {
    if (p.points === 2) return costs.exam2;
    if (p.points === 3) return costs.exam3;
    return costs.exam4;
  }
  if (p.isProof) return costs.proof;
  return kind === "example" ? costs.example : costs.chapter;
}

// 선수 개념을 먼저 놓는다. 관계가 없는 개념은 원래 순서를 지키고, 순환이 있으면 남은 개념을 원래 순서로 붙인다.
export function orderConcepts(
  concepts: SourceConcept[],
  prerequisites: { before: number; after: number }[]
): SourceConcept[] {
  const ids = new Set(concepts.map((c) => c.id));
  const waiting = new Map<number, Set<number>>(concepts.map((c) => [c.id, new Set()]));
  for (const { before, after } of prerequisites) {
    if (before !== after && ids.has(before) && ids.has(after)) waiting.get(after)!.add(before);
  }
  const rest = [...concepts];
  const out: SourceConcept[] = [];
  while (rest.length > 0) {
    const found = rest.findIndex((c) => waiting.get(c.id)!.size === 0);
    const [next] = rest.splice(found === -1 ? 0 : found, 1);
    out.push(next);
    for (const set of waiting.values()) set.delete(next.id);
  }
  return out;
}

// 앞쪽 문제에 치우치지 않게 목록 전체에서 고르게 count 개를 뽑는다(순서 유지)
export function pickEvenly<T>(list: T[], count: number): T[] {
  if (count <= 0) return [];
  if (list.length <= count) return [...list];
  return Array.from({ length: count }, (_, i) => list[Math.floor((i * list.length) / count)]);
}

export function selectPlanItems(
  source: PlanSource,
  options: PlanOptions,
  costs: UnitCosts = DEFAULT_UNIT_COSTS
): { items: PlanItemDraft[]; shortages: Shortage[] } {
  const items: PlanItemDraft[] = [];
  const shortages: Shortage[] = [];
  const used = new Set<number>();
  const usable = (p: SourceProblem) => !used.has(p.id) && (options.includeProofs || !p.isProof);
  const addProblem = (kind: ItemKind, p: SourceProblem, conceptId: number | null) => {
    used.add(p.id);
    items.push({ kind, conceptId, problemId: p.id, label: p.label, units: itemUnits(kind, p, costs) });
  };

  for (const c of orderConcepts(source.concepts, source.prerequisites)) {
    if (options.includeConcepts)
      items.push({ kind: "concept", conceptId: c.id, problemId: null, label: c.title, units: costs.concept });
    const examples = (source.examples.get(c.id) ?? []).filter(usable).slice(0, options.examplesPerConcept);
    for (const p of examples) addProblem("example", p, c.id);
  }

  const stage = (key: Shortage["stage"], kind: ItemKind, picked: SourceProblem[], wanted: number) => {
    for (const p of picked) addProblem(kind, p, null);
    if (picked.length < wanted) shortages.push({ stage: key, wanted, found: picked.length });
  };
  stage(
    "chapterProblems",
    "chapter",
    pickEvenly(source.chapterProblems.filter(usable), options.chapterProblems),
    options.chapterProblems
  );
  // 배점을 모르는 기출은 단계와 유닛을 정할 수 없어 넣지 않는다
  const exams = (points: number[], n: number) =>
    source.exams.filter((p) => !used.has(p.id) && p.points != null && points.includes(p.points)).slice(0, n);
  stage("exam3", "exam", exams([2, 3], options.exam3), options.exam3);
  stage("exam4", "exam", exams([4], options.exam4), options.exam4);
  return { items, shortages };
}

// ---------- 날짜 (YYYY-MM-DD 문자열) ----------

const DAY_MS = 86_400_000;
export const isIsoDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) &&
  new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
export const addDays = (date: string, n: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = 일요일
export const seoulToday = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);

// ---------- 배정 ----------

export type WeekdayLimits = number[]; // 일~토 하루 한도(유닛)
export const DEFAULT_WEEKDAY_LIMITS: WeekdayLimits = Array(7).fill(MAX_DAILY_UNITS);

export function limitsError(limits: WeekdayLimits): string | null {
  if (limits.length !== 7) return "요일별 한도는 7개여야 합니다.";
  if (limits.some((n) => !Number.isInteger(n) || n < 0 || n > MAX_DAILY_UNITS))
    return `하루 한도는 0~${MAX_DAILY_UNITS}유닛이어야 합니다.`;
  if (limits.some((n) => n > 0 && n < MIN_STUDY_DAY_UNITS))
    return `공부하는 날은 ${MIN_STUDY_DAY_UNITS}유닛 이상이어야 합니다. 쉬는 날은 0으로 두세요.`;
  if (limits.every((n) => n === 0)) return "공부하는 요일이 하루 이상 있어야 합니다.";
  return null;
}

// 한도의 1/6(36유닛이면 6유닛)은 오답 복습과 밀린 항목에 남긴다
export const reserveOf = (limit: number) => Math.floor(limit / 6);
export const newStudyCap = (limit: number) => limit - reserveOf(limit);

const HORIZON_DAYS = 3650;

export function scheduleItems<T extends { units: number }>(
  items: T[],
  opts: { from: string; limits: WeekdayLimits; occupied?: ReadonlyMap<string, number> }
): (T & { date: string })[] {
  const err = limitsError(opts.limits);
  if (err) throw new Error(err);
  const out: (T & { date: string })[] = [];
  let date = opts.from;
  let offset = 0;
  const roomOn = (d: string) => newStudyCap(opts.limits[weekdayOf(d)]) - (opts.occupied?.get(d) ?? 0);
  let room = roomOn(date);
  for (const item of items) {
    while (item.units > room) {
      if (++offset > HORIZON_DAYS) throw new Error("일정을 넣을 날을 찾지 못했습니다.");
      date = addDays(opts.from, offset);
      room = roomOn(date);
    }
    out.push({ ...item, date });
    room -= item.units;
  }
  return out;
}

// from 부터 전체 한도(여유분 포함) 안에서 units 가 들어가는 첫 날
export function firstDayWithRoom(
  units: number,
  opts: { from: string; limits: WeekdayLimits; occupied: ReadonlyMap<string, number> }
): string {
  for (let i = 0; i <= HORIZON_DAYS; i++) {
    const d = addDays(opts.from, i);
    if (opts.limits[weekdayOf(d)] - (opts.occupied.get(d) ?? 0) >= units) return d;
  }
  throw new Error("일정을 넣을 날을 찾지 못했습니다.");
}

export type PendingItem = { id: number; units: number; date: string };

// 밀린 항목을 다시 놓는다. 다음 학습일의 남은 자리에 다 들어가면 그날에 넣고, 넘치면 남은 일정 전체를 오늘부터 다시 배정한다.
// pending: 끝내지 않은 항목(날짜·순서대로), fixed: 이 계획의 끝낸 항목과 다른 계획이 쓰는 날짜별 유닛
export function reflowOverdue(
  pending: PendingItem[],
  opts: { today: string; limits: WeekdayLimits; fixed: ReadonlyMap<string, number> }
): Map<number, string> {
  const overdue = pending.filter((p) => p.date < opts.today);
  if (overdue.length === 0) return new Map();
  const upcoming = pending.filter((p) => p.date >= opts.today);
  const total = overdue.reduce((s, p) => s + p.units, 0);

  let day = opts.today;
  while (opts.limits[weekdayOf(day)] === 0) day = addDays(day, 1);
  const usedThatDay =
    (opts.fixed.get(day) ?? 0) + upcoming.filter((p) => p.date === day).reduce((s, p) => s + p.units, 0);
  if (usedThatDay + total <= opts.limits[weekdayOf(day)]) return new Map(overdue.map((p) => [p.id, day]));

  const replanned = scheduleItems([...overdue, ...upcoming], {
    from: opts.today,
    limits: opts.limits,
    occupied: opts.fixed,
  });
  return new Map(replanned.map((p) => [p.id, p.date]));
}

// ---------- API DTO ----------

export type PlannerItemDTO = {
  id: number;
  date: string;
  kind: ItemKind;
  label: string;
  units: number;
  result: ItemResult | null;
  isReview: boolean;
};
export type PlannerPlanDTO = {
  id: number;
  unitId: string;
  unitName: string;
  subjectName: string;
  startDate: string;
  options: PlanOptions;
  weekdayLimits: WeekdayLimits;
  items: PlannerItemDTO[];
};
export type PlannerState = { today: string; plans: PlannerPlanDTO[] };
export type PlannerPreview = {
  unitName: string;
  subjectName: string;
  totalUnits: number;
  counts: Record<ItemKind, number>;
  days: { date: string; units: number }[];
  endDate: string | null;
  shortages: Shortage[];
};
// 캘린더 구독 주소. 만들지 않았으면 null
export type CalendarFeedDTO = { path: string; startTime: string | null } | null;
