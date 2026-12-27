import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProposalsCsv, buildSummary, parseTrialArgs, type GoldPair, type Proposal, type UnitRun } from "./conceptCrossTrial.ts";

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
  unitId, hasPrior: true, reused: false, candidates: 0, agreed: 0, jevNone: 0, undecided: 0, cycles: 0, redundant: 0, usage: [], jevCalls: 0, ...patch,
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
  });
  assert.deepEqual(s.units, [{ unitId: "A", reused: false, candidates: 5, agreed: 2, jevNone: 1, undecided: 1, cycles: 1, redundant: 1 }]);
  assert.deepEqual(s.proposals, { agree: 1, jev: 1 });
  assert.deepEqual(s.recall, { gold: 4, found: 3, recall: 0.75, missed: [gold("A", 7, 8)] });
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
    proposals: [], gold: [], existing: [], unitsWithPrior: 10,
  });
  assert.deepEqual(s.usage, { models: [{ model: "g", calls: 3, input: 200, output: 20 }, { model: "c", calls: 1, input: 50, output: 5 }], jevCalls: 4 });
  assert.deepEqual(s.estimate, {
    units: 10, measuredUnits: 2,
    models: [{ model: "g", calls: 15, input: 1000, output: 100 }, { model: "c", calls: 5, input: 250, output: 25 }],
    jevCalls: 20,
  });
});

test("buildSummary: 잰 단원이 없으면 어림은 비어 있다", () => {
  const s = buildSummary({ dryRun: true, units: [unit("C", { hasPrior: false })], proposals: [], gold: [], existing: [], unitsWithPrior: 10 });
  assert.equal(s.dryRun, true);
  assert.deepEqual(s.estimate, { units: 10, measuredUnits: 0, models: [], jevCalls: 0 });
});
