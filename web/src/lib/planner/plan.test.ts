import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_WEEKDAY_LIMITS, MAX_DAILY_UNITS, addDays, applicableOptions, defaultPlanOptions, firstDayWithRoom, isIsoDate, isPlannerUnitId,
  isProofProblem, itemUnits, limitsError, orderConcepts, pickEvenly, presetOf, presetOptions, reflowOverdue, scheduleItems, selectPlanItems,
  seoulToday, weekdayOf, type PlanSource, type SourceProblem,
} from "./plan.ts";

const prob = (id: number, over: Partial<SourceProblem> = {}): SourceProblem => ({ id, label: `P${id}`, isProof: false, ...over });
const range = (from: number, n: number, over: Partial<SourceProblem> = {}) => Array.from({ length: n }, (_, i) => prob(from + i, over));

// 설계 문서의 예: '지수함수와 로그함수' (개념 11개)
function sampleSource(): PlanSource {
  const concepts = Array.from({ length: 11 }, (_, i) => ({ id: i + 1, title: `개념 ${i + 1}` }));
  return {
    concepts, prerequisites: [],
    examples: new Map(concepts.map((c) => [c.id, range(c.id * 100, 5)])),
    chapterProblems: range(5000, 40),
    exams: [...range(6000, 20, { points: 3 }), ...range(7000, 20, { points: 4 })],
  };
}
const byDay = (items: { date: string; units: number }[]) => {
  const m = new Map<string, number>();
  for (const i of items) m.set(i.date, (m.get(i.date) ?? 0) + i.units);
  return m;
};

test("유닛: jay 가 정한 값과 배점별 값", () => {
  assert.equal(itemUnits("concept", {}), 1);
  assert.equal(itemUnits("example", {}), 2);
  assert.equal(itemUnits("chapter", {}), 2);
  assert.equal(itemUnits("example", { isProof: true }), 3);
  assert.equal(itemUnits("chapter", { isProof: true }), 3);
  assert.deepEqual([2, 3, 4].map((points) => itemUnits("exam", { points })), [1, 2, 3]);
  assert.equal(itemUnits("exam", { points: 3, isProof: true }), 2, "기출은 배점이 먼저다");
});

test("대상 단원: 공통수학1·2, 대수, 미적분Ⅰ, 확률과 통계만", () => {
  for (const id of ["L4-HCM1-01", "L4-HCM2-08", "L4-HALG-03", "L4-HCAL1-07", "L4-HPS-06"]) assert.ok(isPlannerUnitId(id), id);
  for (const id of ["L4-HCAL2-01", "L4-HGEO-01", "L3-MID1-01", "L3-HIGH-ALG", "L4-ESSAY-1"]) assert.ok(!isPlannerUnitId(id), id);
});

test("기본 구성: 공통수학은 기출 대신 단원문제를 늘린다", () => {
  assert.deepEqual(defaultPlanOptions("L4-HCM1-01"), { conceptIds: null, includeConcepts: true, examplesPerConcept: 2, chapterProblems: 20, exam3: 0, exam4: 0, includeProofs: false });
  assert.deepEqual(defaultPlanOptions("L4-HALG-03"), { conceptIds: null, includeConcepts: true, examplesPerConcept: 2, chapterProblems: 10, exam3: 6, exam4: 10, includeProofs: false });
});

test("증명문제 판정: 출처 또는 문구", () => {
  assert.ok(isProofProblem({ sourceBook: "증명수학", text: "값을 구하시오" }));
  assert.ok(isProofProblem({ sourceBook: "수학독본", text: "다음을 증명하여라" }));
  assert.ok(isProofProblem({ sourceBook: "수학독본", text: "무리수임을 보이시오" }));
  assert.ok(!isProofProblem({ sourceBook: "수학독본", text: "최댓값을 구하시오" }));
});

test("개념 순서: 선수 개념 먼저, 관계가 없으면 원래 순서, 순환이 있어도 빠뜨리지 않는다", () => {
  const c = [1, 2, 3, 4].map((id) => ({ id, title: String(id) }));
  const ids = (e: { before: number; after: number }[]) => orderConcepts(c, e).map((x) => x.id);
  assert.deepEqual(ids([]), [1, 2, 3, 4]);
  assert.deepEqual(ids([{ before: 3, after: 1 }]), [2, 3, 1, 4]);
  assert.deepEqual(ids([{ before: 99, after: 1 }]), [1, 2, 3, 4], "단원 밖 선수 개념은 무시");
  assert.deepEqual([...ids([{ before: 1, after: 2 }, { before: 2, after: 1 }])].sort(), [1, 2, 3, 4]);
});

test("고르게 뽑기", () => {
  assert.deepEqual(pickEvenly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 5), [0, 2, 4, 6, 8]);
  assert.deepEqual(pickEvenly([1, 2], 5), [1, 2]);
  assert.deepEqual(pickEvenly([1, 2], 0), []);
});

test("항목 고르기: 단계 순서와 총 유닛이 설계 예시와 같다", () => {
  const { items, shortages } = selectPlanItems(sampleSource(), defaultPlanOptions("L4-HALG-03"));
  assert.equal(items.reduce((s, i) => s + i.units, 0), 117);
  assert.deepEqual(shortages, []);
  assert.deepEqual(items.slice(0, 4).map((i) => i.kind), ["concept", "example", "example", "concept"]);
  const days = byDay(scheduleItems(items, { from: "2027-01-04", limits: DEFAULT_WEEKDAY_LIMITS }));
  assert.deepEqual([...days.values()], [30, 29, 28, 30]);
});

test("항목 고르기: 같은 문제는 한 번만, 증명은 켤 때만, 모자라면 알린다", () => {
  const src: PlanSource = {
    concepts: [{ id: 1, title: "A" }], prerequisites: [],
    examples: new Map([[1, [prob(10, { isProof: true }), prob(11), prob(12)]]]),
    chapterProblems: [prob(11), prob(12), prob(13)],
    exams: [prob(20, { points: 4 }), prob(21, { points: null })],
  };
  const opt = { conceptIds: null, includeConcepts: true, examplesPerConcept: 2, chapterProblems: 2, exam3: 1, exam4: 1, includeProofs: false };
  const off = selectPlanItems(src, opt);
  assert.deepEqual(off.items.map((i) => i.problemId), [null, 11, 12, 13, 20]);
  assert.deepEqual(off.shortages, [{ stage: "chapterProblems", wanted: 2, found: 1 }, { stage: "exam3", wanted: 1, found: 0 }]);
  const only = selectPlanItems(src, { ...opt, includeConcepts: false }).items;
  assert.deepEqual(only.map((i) => i.problemId), off.items.filter((i) => i.kind !== "concept").map((i) => i.problemId), "문제만 고르면 개념 항목만 빠진다");
  const on = selectPlanItems(src, { ...opt, includeProofs: true });
  assert.deepEqual(on.items.map((i) => [i.problemId, i.units]), [[null, 1], [10, 3], [11, 2], [12, 2], [13, 2], [20, 3]]);
});

test("날짜 계산", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(weekdayOf("2026-12-27"), 0);
  assert.ok(isIsoDate("2028-02-29"));
  assert.ok(!isIsoDate("2027-02-29"));
  assert.equal(seoulToday(new Date("2026-12-27T15:30:00Z")), "2026-12-28");
});

test("요일 한도 검사", () => {
  assert.equal(limitsError(DEFAULT_WEEKDAY_LIMITS), null);
  assert.match(limitsError(Array(7).fill(0))!, /하루 이상/);
  assert.match(limitsError([37, 0, 0, 0, 0, 0, 0])!, /0~36/);
  assert.match(limitsError([3, 36, 36, 36, 36, 36, 36])!, /6유닛 이상/);
});

test("배정: 쉬는 날을 건너뛰고, 여유분을 남기고, 다른 계획이 쓴 유닛을 뺀다", () => {
  const items = Array.from({ length: 30 }, () => ({ units: 2 }));
  const limits = [0, 36, 18, 36, 36, 36, 36]; // 일요일 쉼, 화요일 18
  const occupied = new Map([["2027-01-06", 30]]); // 수요일은 이미 찼다
  const days = byDay(scheduleItems(items, { from: "2027-01-03", limits, occupied }));
  assert.deepEqual([...days], [["2027-01-04", 30], ["2027-01-05", 14], ["2027-01-07", 16]]);
});

test("배정: 어떤 조합에서도 하루 한도를 넘지 않고 순서를 지킨다", () => {
  for (let seed = 1; seed <= 200; seed++) {
    let x = seed * 7919;
    const rnd = (n: number) => (x = (x * 1103515245 + 12345) % 2147483648) % n;
    const items = Array.from({ length: 1 + rnd(120) }, (_, i) => ({ id: i, units: 1 + rnd(3) }));
    const limits: number[] = Array.from({ length: 7 }, () => (rnd(4) === 0 ? 0 : 6 + rnd(31)));
    if (!limits.some((l) => l > 0)) limits[1] = 36;
    const out = scheduleItems(items, { from: "2027-01-01", limits });
    assert.deepEqual(out.map((i) => i.id), items.map((i) => i.id));
    assert.ok(out.every((i, k) => k === 0 || i.date >= out[k - 1].date));
    for (const [d, u] of byDay(out)) assert.ok(u <= limits[weekdayOf(d)] && u <= MAX_DAILY_UNITS);
  }
});

test("복습 날: 여유분까지 써서 들어가는 첫 날", () => {
  const occupied = new Map([["2027-01-04", 35], ["2027-01-05", 30]]);
  assert.equal(firstDayWithRoom(3, { from: "2027-01-04", limits: DEFAULT_WEEKDAY_LIMITS, occupied }), "2027-01-05");
});

test("밀린 항목: 6유닛 안이면 오늘 여유분에, 넘치면 전체를 다시 배정", () => {
  const today = "2027-01-05";
  const upcoming = Array.from({ length: 15 }, (_, i) => ({ id: 100 + i, units: 2, date: today }));
  const opts = { today, limits: DEFAULT_WEEKDAY_LIMITS, fixed: new Map<string, number>() };
  const small = reflowOverdue([{ id: 1, units: 3, date: "2027-01-04" }, { id: 2, units: 3, date: "2027-01-04" }, ...upcoming], opts);
  assert.deepEqual([...small], [[1, today], [2, today]]);

  const many = [1, 2, 3].map((id) => ({ id, units: 3, date: "2027-01-04" }));
  const big = reflowOverdue([...many, ...upcoming], opts);
  assert.equal(big.size, 18);
  assert.equal(big.get(1), today);
  assert.equal(big.get(114), "2027-01-06");
  assert.equal(reflowOverdue(upcoming, opts).size, 0);
});

test("공통수학에는 기출을 넣지 않는다", () => {
  const opt = { conceptIds: null, includeConcepts: true, examplesPerConcept: 1, chapterProblems: 5, exam3: 6, exam4: 10, includeProofs: false };
  assert.deepEqual(applicableOptions("L4-HCM2-01", opt), { ...opt, exam3: 0, exam4: 0 });
  assert.deepEqual(applicableOptions("L4-HPS-01", opt), opt);
});

test("내용 고르기: 개념만, 문제만, 개수를 바꾸면 직접 고른 구성", () => {
  for (const unit of ["L4-HCM1-01", "L4-HALG-03"]) {
    const base = defaultPlanOptions(unit);
    assert.equal(presetOf(unit, base), "all");
    for (const p of ["all", "concepts", "problems"] as const) assert.equal(presetOf(unit, { ...base, ...presetOptions(unit, p) }), p);
    assert.equal(presetOf(unit, { ...base, chapterProblems: 3 }), "custom");
  }
});
