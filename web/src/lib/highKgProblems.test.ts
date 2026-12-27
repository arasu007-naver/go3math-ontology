import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  buildHighProblems,
  normalizeAnswer,
  splitInlineSolution,
  type HighTextbookMap,
  type RawHighProblem,
} from "./highKgProblems.ts";

const raw = (over: Partial<RawHighProblem> = {}): RawHighProblem => ({
  id: "TZ10-01-W01",
  book: "책",
  part: "수학 10-가",
  unit: "I. 집합과 수체계",
  chapter: 1,
  chapterTitle: "01 집합",
  section: "STEP 1. WARMING UP",
  subtype: null,
  number: 1,
  problem: "$1+1$ 의 값을 구하시오.",
  answer: "2",
  keyPoint: null,
  solution: "$1+1=2$",
  status: "matched",
  ...over,
});

const map = (over: Partial<HighTextbookMap> = {}): HighTextbookMap => ({
  sourceBook: "책",
  dataset: "x.json",
  grade: "고1",
  chapters: {
    "1": { title: "01 집합", subject: "L3-HIGH-CM2", unit: "L4-HCM2-01", rationale: "집합" },
    "3": { title: "03 실수", subject: "L3-HIGH-CM1", unit: null, rationale: "대응 대단원 없음" },
  },
  conceptLinks: {},
  ...over,
});

const CHOICES = "\n(1) 1\n(2) 2\n(3) 3\n(4) 4\n(5) 5";

test("본문에 섞인 예제 풀이를 첫 분석 표지 줄에서 나눈다", () => {
  const r = splitInlineSolution(`문제?${CHOICES}\n\n(7) |구하는것은| 값\n주 |주어진조건| 조건\n풀 계산 답 ③`);
  assert.equal(r?.problem, `문제?${CHOICES}`);
  assert.equal(r?.solution, "(7) |구하는것은| 값\n주 |주어진조건| 조건\n풀 계산 답 ③");
});

test("띄어쓰기가 흐트러진 전각 표지도 풀이 시작으로 본다", () => {
  assert.equal(splitInlineSolution("문제?\n（ㅈ）｜주어 진조건｜조건")?.problem, "문제?");
});

test("풀이 표지가 없으면 나누지 않고 null 을 돌려준다", () => {
  assert.equal(splitInlineSolution("문제만 있다"), null);
});

test("선택형 정답은 원문자 하나로 통일한다", () => {
  for (const a of ["③", "(3)", "（3）", "③ 이어지는 해설 문장"]) {
    assert.deepEqual(normalizeAnswer(a, null, true), { answer: "③", issue: null });
  }
});

test("선택형 정답이 비었거나 읽을 수 없으면 풀이 끝의 '답'에서 가져온다", () => {
  assert.deepEqual(normalizeAnswer("", "계산 답 ①\n따라서 답 ②", true), { answer: "②", issue: "answer_from_solution" });
  assert.deepEqual(normalizeAnswer("을 할 수 있지만", "ㄴ뿐이다. 답 ②", true), { answer: "②", issue: "answer_from_solution" });
});

test("정답을 알 수 없으면 지어내지 않고 표시만 남긴다", () => {
  assert.deepEqual(normalizeAnswer("", "풀이만 있다", false), { answer: "풀이 참조", issue: "answer_missing" });
  assert.deepEqual(normalizeAnswer(null, null, true), { answer: "정답 미수록", issue: "answer_missing" });
  assert.deepEqual(normalizeAnswer("} \\frac{8}{4 x^{2}+12}- \\\\", "풀이", false), {
    answer: "풀이 참조",
    issue: "answer_unreadable",
  });
});

test("추출 과정에서 앞에 남은 중괄호를 떼고 맨 TeX 는 수식으로 감싼다", () => {
  assert.equal(normalizeAnswer("} 30", null, false).answer, "30");
  assert.equal(normalizeAnswer("} \\frac{7}{9}", null, false).answer, "$\\frac{7}{9}$");
  assert.equal(normalizeAnswer("$\\frac{3}{4}$", null, false).answer, "$\\frac{3}{4}$");
});

test("대단원이 있으면 대단원과 과목에, 없으면 과목에만 연결한다", () => {
  const { problems } = buildHighProblems(
    [raw(), raw({ id: "TZ10-03-W01", chapter: 3, chapterTitle: "03 실수" })],
    map()
  );
  assert.equal(problems[0].sectionType, "chapter_problem");
  assert.deepEqual(problems[0].units, [
    { unitId: "L4-HCM2-01", relationKind: "chapter_problem" },
    { unitId: "L3-HIGH-CM2", relationKind: "subject_problem" },
  ]);
  assert.equal(problems[1].sectionType, "subject_problem");
  assert.deepEqual(problems[1].units, [{ unitId: "L3-HIGH-CM1", relationKind: "subject_problem" }]);
});

test("보기가 있으면 선택형, 없으면 서술형/단답형이다", () => {
  const { problems } = buildHighProblems(
    [raw({ problem: `값은?${CHOICES}`, answer: "(2)" }), raw({ id: "B", subtype: "객관식" })],
    map()
  );
  assert.deepEqual(problems.map((p) => [p.questionFormat, p.answerMd]), [["선택형", "②"], ["서술형/단답형", "2"]]);
});

test("본문이 없는 문항은 빼고 이유와 함께 알린다", () => {
  const r = buildHighProblems([raw({ problem: null, status: "problem_missing_in_source" }), raw({ id: "B" })], map());
  assert.deepEqual(r.problems.map((p) => p.externalId), ["B"]);
  assert.deepEqual(r.skipped, ["TZ10-01-W01"]);
});

test("잘못된 입력은 적재 전에 막는다", () => {
  assert.throws(() => buildHighProblems([raw(), raw()], map()), /중복 문제 ID/);
  assert.throws(() => buildHighProblems([raw({ chapter: 9 })], map()), /단원표에 없는 장/);
  assert.throws(() => buildHighProblems([raw({ chapterTitle: "01 명제" })], map()), /장 제목/);
  assert.throws(() => buildHighProblems([raw({ book: "다른 책" })], map()), /교재 이름/);
  assert.throws(() => buildHighProblems([raw({ status: "inline_solution" })], map()), /풀이 시작/);
  assert.throws(() => buildHighProblems([raw()], map({ conceptLinks: { NOPE: 1 } })), /conceptLinks/);
});

test("conceptLinks 에 적힌 문항은 개념 원본 id 를 갖는다", () => {
  const { problems } = buildHighProblems([raw(), raw({ id: "B" })], map({ conceptLinks: { B: 77 } }));
  assert.deepEqual(problems.map((p) => p.conceptSourceId), [null, 77]);
});

test("특작 수학 10-가/나: 408문항 중 406문항을 적재 대상으로 만든다", () => {
  const read = (p: string) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
  const m: HighTextbookMap = read("../../db/high-textbook-tukjak.json");
  const levels = read("../../db/level-high.json");
  const parentOf = new Map<string, string>(
    levels.subjects.flatMap((s: { id: string; units: { id: string }[] }) => s.units.map((u) => [u.id, s.id]))
  );
  for (const c of Object.values(m.chapters)) {
    if (c.unit) assert.equal(parentOf.get(c.unit), c.subject, `${c.title}: 과목과 대단원이 어긋남`);
  }
  const { problems, skipped } = buildHighProblems(read(`../../../${m.dataset}`), m);
  assert.equal(problems.length, 406);
  assert.deepEqual(skipped, ["TZ10-18-W01", "TZ10-19-Y1-1"]);
  // 풀이가 문제 본문에 남아 답이 새지 않아야 한다
  assert.deepEqual(problems.filter((p) => /구하는\s*것은\s*[|｜]|주어\s*진\s*조건\s*[|｜]/.test(p.problemMd)).map((p) => p.externalId), []);
  assert.equal(problems.find((p) => p.externalId === "TZ10-02-Y3-1")?.answerMd, "②");
});
