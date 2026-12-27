import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertGoldMatches, assertNotScored, assertReusable, missedStage, buildProposalsCsv, buildSummary, isJevDown, missingKeys, parseTrialArgs, TRIAL_USAGE, type GoldPair, type Proposal, type UnitRun,
} from "./conceptCrossTrial.ts";

const ARGS = ["--units", "L4-HCAL1-03,L4-HCAL1-01", "--out", "out"];

test("parseTrialArgs: 단원은 과목 순으로 정렬하고 중복을 뺀다", () => {
  assert.deepEqual(parseTrialArgs([...ARGS, "--dry-run"]), { units: ["L4-HCAL1-01", "L4-HCAL1-03"], out: "out", dryRun: true });
  assert.deepEqual(parseTrialArgs(["--paid", "--units", "L4-HCM1-02, L4-HCM1-02", "--out", "o"]), {
    units: ["L4-HCM1-02"], out: "o", dryRun: false,
  });
});

test("parseTrialArgs: --paid 나 --dry-run 하나가 있어야 한다", () => {
  assert.throws(() => parseTrialArgs(ARGS), /사용법/);
  assert.throws(() => parseTrialArgs([...ARGS, "--paid", "--dry-run"]), /사용법/);
});

test("parseTrialArgs: 빠지거나 잘못된 인자는 오류", () => {
  assert.throws(() => parseTrialArgs(["--out", "o", "--paid"]), /사용법/);
  assert.throws(() => parseTrialArgs(["--units", "L4-HCAL1-01", "--paid"]), /사용법/);
  assert.throws(() => parseTrialArgs(["--units", "--out", "o", "--paid"]), /사용법/);
  assert.throws(() => parseTrialArgs(["--units", "L3-MID-01", "--out", "o", "--paid"]), /대상 단원이 아닙니다: L3-MID-01/);
  assert.throws(() => parseTrialArgs([...ARGS, "--paid", "--save"]), /알 수 없는 인자: --save/);
});

const row = (patch: Partial<Proposal> = {}): Proposal => ({
  src: 1, srcTitle: "앞", srcUnit: "고등 > 공통수학1 > 다항식", dst: 2, dstTitle: "뒤", dstUnit: "고등 > 미적분Ⅰ > 극한", verdict: "합의", ...patch,
});
const HEADER = "﻿앞 개념 id,앞 개념,앞 단원,대상 개념 id,대상 개념,대상 단원,판정,맞음\r\n";

test("buildProposalsCsv: BOM, 머리글, 빈 맞음 칸", () => {
  assert.equal(
    buildProposalsCsv([row(), row({ verdict: "JEV" })]),
    `${HEADER}1,앞,고등 > 공통수학1 > 다항식,2,뒤,고등 > 미적분Ⅰ > 극한,합의,\r\n1,앞,고등 > 공통수학1 > 다항식,2,뒤,고등 > 미적분Ⅰ > 극한,JEV,\r\n`
  );
  assert.equal(buildProposalsCsv([]), HEADER);
});

test("buildProposalsCsv: 쉼표·따옴표·줄바꿈은 감싸고, 수식으로 읽힐 제목은 막는다", () => {
  const line = (title: string) => buildProposalsCsv([row({ srcTitle: title })]).slice(HEADER.length).split(",고등")[0].slice(2);
  assert.equal(line('a,"b"'), '"a,""b"""');
  assert.equal(line("a\nb"), '"a\nb"');
  for (const t of ["=1+1", "+1", "-1", "@x"]) assert.equal(line(t), `'${t}`);
  assert.equal(line("=A1,B1"), `"'=A1,B1"`);
  assert.equal(line("x=1"), "x=1");
});

const unit = (unitId: string, patch: Partial<UnitRun> = {}): UnitRun => ({
  unitId, hasPrior: true, reused: false, candidates: 0, agreed: 0, jevNone: 0, undecided: 0, cycles: 0, redundant: 0, usage: [], jevCalls: 0, trace: [], ...patch,
});
const gold = (unitId: string, src: number, dst: number): GoldPair => ({ unitId, src, dst, srcTitle: `c${src}`, dstTitle: `c${dst}` });

test("buildSummary: 재현율은 돌린 단원의 정답으로, 전체와 합의만 따로 센다", () => {
  const s = buildSummary({
    dryRun: false,
    units: [unit("A", { candidates: 5, agreed: 2, jevNone: 1, undecided: 1, cycles: 1, redundant: 1 })],
    proposals: [{ edge: [1, 2], verdict: "합의" }, { edge: [3, 4], verdict: "JEV" }],
    gold: [gold("A", 1, 2), gold("A", 3, 4), gold("A", 5, 6), gold("A", 7, 8), gold("B", 1, 2)],
    existing: [[5, 6]],
    unitsWithPrior: 1,
    unitOf: new Map(),
  });
  assert.deepEqual(s.units, [{ unitId: "A", reused: false, candidates: 5, agreed: 2, jevNone: 1, undecided: 1, cycles: 1, redundant: 1 }]);
  assert.deepEqual(s.proposals, { agree: 1, jev: 1 });
  assert.deepEqual(s.recall, { gold: 4, found: 3, recall: 0.75, missed: [{ ...gold("A", 7, 8), stage: "후보에 없음" }] });
  assert.deepEqual(s.recallAgreedOnly, { gold: 4, found: 2, recall: 0.5, missed: [gold("A", 3, 4), gold("A", 7, 8)] });
});

test("buildSummary: 모델별 토큰·호출 합계와, 앞 단원이 있는 단원의 평균으로 낸 전체 어림", () => {
  const s = buildSummary({
    dryRun: false,
    units: [
      unit("A", { jevCalls: 3, usage: [{ model: "g", input: 100, output: 10 }, { model: "c", input: 50, output: 5 }, { model: "g", input: 20, output: 2 }] }),
      unit("B", { jevCalls: 1, usage: [{ model: "g", input: 80, output: 8 }] }),
      unit("C", { hasPrior: false }), // 모델을 부르지 않는 단원은 평균에서 뺀다
    ],
    proposals: [], gold: [], existing: [], unitsWithPrior: 10, unitOf: new Map(),
  });
  assert.deepEqual(s.usage, { models: [{ model: "g", calls: 3, input: 200, output: 20 }, { model: "c", calls: 1, input: 50, output: 5 }], jevCalls: 4 });
  assert.deepEqual(s.estimate, {
    units: 10, measuredUnits: 2,
    models: [{ model: "g", calls: 15, input: 1000, output: 100 }, { model: "c", calls: 5, input: 250, output: 25 }],
    jevCalls: 20,
  });
});

test("buildSummary: 잰 단원이 없으면 어림은 비어 있다", () => {
  const s = buildSummary({ dryRun: true, units: [unit("C", { hasPrior: false })], proposals: [], gold: [], existing: [], unitsWithPrior: 10, unitOf: new Map() });
  assert.equal(s.dryRun, true);
  assert.deepEqual(s.estimate, { units: 10, measuredUnits: 0, models: [], jevCalls: 0 });
});

const csv = (...lines: string[]) => lines.join("\r\n");

test("assertNotScored: 맞음 칸이 모두 비어 있으면 통과", () => {
  assert.doesNotThrow(() => assertNotScored(buildProposalsCsv([row(), row({ srcTitle: 'a,"b"\nc' })])));
  assert.doesNotThrow(() => assertNotScored(buildProposalsCsv([])));
  // 스프레드시트가 다시 저장한 모양: BOM 없음, LF 나 CR, 전부 따옴표, 짧은 줄, 빈 줄
  assert.doesNotThrow(() => assertNotScored('"앞 개념","맞음"\n"a","  "\n"b"\n\n'));
  assert.doesNotThrow(() => assertNotScored("앞 개념,맞음\ra,\r"));
});

test("assertNotScored: 채점한 줄이 있으면 개수를 알리고 멈춘다", () => {
  const scored = buildProposalsCsv([row(), row()]).replaceAll("합의,\r\n", "합의,O\r\n");
  assert.throws(() => assertNotScored(scored), /채점한 줄이 2개/);
  // 따옴표 안의 쉼표·줄바꿈 뒤에 있는 맞음 칸도 읽는다
  assert.throws(() => assertNotScored(csv("\uFEFF앞 개념,맞음", '"x,""y""\r\n,z",X', "")), /채점한 줄이 1개/);
  // 열 순서가 바뀌어도 머리글로 찾는다
  assert.throws(() => assertNotScored(csv("맞음,앞 개념", "0,a")), /채점한 줄이 1개/);
});

test("assertNotScored: 읽을 수 없거나 맞음 열이 없으면 멈춘다", () => {
  for (const bad of ["", csv("앞 개념,판정", "a,합의"), "앞 개념;맞음\na;O\n", "\uFFFD\uFFFD,\uFFFD\n"]) {
    assert.throws(() => assertNotScored(bad), /맞음 열이 없습니다/);
  }
  for (const bad of ['맞음\n"a', '맞음\n"a"b', '맞음\na"b']) assert.throws(() => assertNotScored(bad), /CSV 형식이 올바르지 않습니다/);
});

test("missingKeys: 없거나 빈 변수 이름만 알려준다", () => {
  assert.deepEqual(missingKeys({}), ["GEMINI_API_KEY", "ANTHROPIC_API_KEY", "JEV_API_KEY 또는 JEV_KEY"]);
  assert.deepEqual(missingKeys({ GEMINI_API_KEY: "", ANTHROPIC_API_KEY: "  ", JEV_API_KEY: "" }), missingKeys({}));
  assert.deepEqual(missingKeys({ GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a", JEV_KEY: "j" }), []);
  assert.deepEqual(missingKeys({ GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a", JEV_API_KEY: "j" }), []);
  assert.deepEqual(missingKeys({ GEMINI_API_KEY: "g", JEV_KEY: "j" }), ["ANTHROPIC_API_KEY"]);
});

test("isJevDown: 분쟁이 있고 모두 미정일 때만", () => {
  const review = [{ edge: [1, 2] as [number, number], gemini: true, claude: false }];
  assert.equal(isJevDown({ review: [], jevNone: 0, undecided: 0 }), false);
  assert.equal(isJevDown({ review: [], jevNone: 0, undecided: 1 }), true);
  assert.equal(isJevDown({ review: [], jevNone: 0, undecided: 3 }), true);
  assert.equal(isJevDown({ review, jevNone: 0, undecided: 3 }), false);
  assert.equal(isJevDown({ review: [], jevNone: 1, undecided: 3 }), false);
});

test("buildSummary: 미정 합계를 맨 위에 둔다", () => {
  const s = buildSummary({
    dryRun: false, units: [unit("A", { undecided: 2 }), unit("B", { undecided: 1 })], proposals: [], gold: [], existing: [], unitsWithPrior: 2, unitOf: new Map(),
  });
  assert.equal(s.undecided, 3);
});

test("사용법: 프롬프트를 고치면 새 폴더가 필요하다고 알린다", () => {
  assert.match(TRIAL_USAGE, /프롬프트를 고친 뒤에는 새 폴더/);
});

test("missingKeys: askJev 가 실제로 쓰는 값(JEV_API_KEY || JEV_KEY)을 본다", () => {
  const env = { GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a" };
  assert.deepEqual(missingKeys({ ...env, JEV_API_KEY: "  ", JEV_KEY: "j" }), ["JEV_API_KEY 또는 JEV_KEY"]);
  assert.deepEqual(missingKeys({ ...env, JEV_API_KEY: "", JEV_KEY: "j" }), []);
});

const concept = (id: number, title = `c${id}`) => ({ id, title });
const loaded = [{ unitId: "A", priors: [concept(1), concept(2, " c2 ")], targets: [concept(3), concept(4)] }];

test("assertGoldMatches: 앞·대상 개념과 제목(앞뒤 공백 무시)이 맞으면 통과", () => {
  assert.doesNotThrow(() => assertGoldMatches(loaded, [gold("A", 1, 3), { ...gold("A", 2, 4), dstTitle: "c4 " }]));
  // 돌리지 않는 단원의 정답은 보지 않는다
  assert.doesNotThrow(() => assertGoldMatches(loaded, [gold("B", 8, 9)]));
});

test("assertGoldMatches: 맞지 않는 쌍을 모두 알려준다", () => {
  const bad = [
    gold("A", 1, 3),
    gold("A", 9, 3), // 앞 단원에 없는 개념
    gold("A", 3, 4), // src 가 대상 단원
    gold("A", 1, 2), // dst 가 대상 단원 밖
    { ...gold("A", 1, 4), srcTitle: "다른 앞" },
    { ...gold("A", 2, 3), dstTitle: "다른 뒤" },
  ];
  assert.throws(
    () => assertGoldMatches(loaded, bad),
    (e: Error) => {
      assert.match(e.message, /정답이 DB 와 맞지 않습니다/);
      assert.deepEqual(e.message.split("\n").slice(1), [
        "- A 9>3: 앞 개념 9 가 앞 단원에 없음",
        "- A 3>4: 앞 개념 3 가 앞 단원에 없음",
        "- A 1>2: 대상 개념 2 가 대상 단원에 없음",
        '- A 1>4: 앞 개념 제목이 다름 (정답 "다른 앞", DB "c1")',
        '- A 2>3: 대상 개념 제목이 다름 (정답 "다른 뒤", DB "c3")',
      ]);
      return true;
    }
  );
});

test("buildSummary: 기존 관계만으로 이어지는 정답을 따로 센다", () => {
  const s = buildSummary({
    dryRun: false, units: [unit("A")], proposals: [{ edge: [3, 4], verdict: "합의" }],
    gold: [gold("A", 1, 3), gold("A", 3, 4)], existing: [[1, 2], [2, 3]], unitsWithPrior: 1, unitOf: new Map(),
  });
  assert.deepEqual(s.baseline, { gold: 2, found: 1 });
  assert.equal(s.recall.found, 2);
});

type Trace = UnitRun["trace"][number];
const traced = (gemini: boolean, claude: boolean, jev?: boolean | null): Trace => ({
  edge: [1, 2], found: { gemini: true, claude: false }, verified: { gemini, claude }, ...(jev === undefined ? {} : { jev }),
});

test("missedStage: 정답 쌍이 빠진 단계", () => {
  assert.equal(missedStage([], [1, 2]), "후보에 없음");
  assert.equal(missedStage([traced(true, true)], [2, 1]), "후보에 없음"); // 방향이 다르면 다른 쌍
  assert.equal(missedStage([traced(false, false)], [1, 2]), "두 모델 모두 제외");
  assert.equal(missedStage([traced(true, false, false)], [1, 2]), "JEV 제외");
  assert.equal(missedStage([traced(false, true, null)], [1, 2]), "JEV 미정");
  assert.equal(missedStage([traced(true, false, true)], [1, 2]), "중복·순환으로 빠짐");
  assert.equal(missedStage([traced(true, true)], [1, 2]), "중복·순환으로 빠짐");
});

test("buildSummary: 놓친 정답에 단계를 붙이고, 앞 개념의 과목별 재현율을 낸다", () => {
  const s = buildSummary({
    dryRun: false,
    units: [unit("A", { trace: [traced(false, false)] })],
    proposals: [{ edge: [3, 4], verdict: "합의" }],
    gold: [gold("A", 1, 2), gold("A", 3, 4), gold("A", 5, 6)],
    existing: [],
    unitsWithPrior: 1,
    unitOf: new Map([[1, "L4-HCM2-01"], [3, "L4-HCM1-02"], [5, "L4-HCM1-01"]]),
  });
  assert.deepEqual(s.recall.missed.map((m) => [m.src, m.stage]), [[1, "두 모델 모두 제외"], [5, "후보에 없음"]]);
  assert.deepEqual(s.recallByCourse, [{ course: "CM1", gold: 2, found: 1 }, { course: "CM2", gold: 1, found: 0 }]);
  assert.equal("trace" in s.units[0], false);
});

test("assertReusable: 단원·기준이 같고 trace 가 있는 판정만 재사용한다", () => {
  const saved = { unitId: "A", criteria: "h1", judgement: { unitId: "A", trace: [] } };
  assert.doesNotThrow(() => assertReusable(saved, "A", "h1", "f.json"));
  assert.throws(() => assertReusable(saved, "B", "h1", "f.json"), /단원이 다릅니다: f\.json/);
  assert.throws(() => assertReusable(saved, "A", "h2", "f.json"), /판정 기준이 지금과 다릅니다.*다른 --out 폴더/);
  assert.throws(() => assertReusable({ unitId: "A", criteria: "h1", judgement: { unitId: "A" } }, "A", "h1", "f.json"), /단계 기록이 없습니다.*다른 --out 폴더/);
  // 첫 시험의 파일: 기준 해시도 trace 도 없다
  assert.throws(() => assertReusable({ unitId: "A", judgement: { unitId: "A" } }, "A", "h1", "f.json"), /다른 --out 폴더/);
});
