import test from "node:test";
import assert from "node:assert/strict";
import {
  FIVE_BOOKS,
  OUT_OF_CURRICULUM,
  PROTECTED_EDGE_SOURCES,
  type ApprovedReviewRow,
  type CurrentProblemEdges,
  type ModelVote,
  type TargetUnitOption,
} from "./types.ts";
import { buildUnitCatalogBlock, buildProblemPrompt, outputSchema } from "./prompt.ts";
import { decideConsensus, resolveJevVote } from "./decide.ts";
import { planApply } from "./apply.ts";

const UNITS: TargetUnitOption[] = [
  { unitId: "L4-HCM2-01", subjectName: "공통 수학2", unitName: "집합", conceptPreview: "집합과 원소, 부분집합, 합집합과 교집합" },
  { unitId: "L4-HCM2-02", subjectName: "공통 수학2", unitName: "명제", conceptPreview: "명제와 조건, 역과 대우" },
];
const ALLOWED = new Set(["L4-HCM2-01", "L4-HCM2-02", OUT_OF_CURRICULUM]);

test("constants and prompt builder include target books and unit catalog", () => {
  assert.ok(FIVE_BOOKS.includes("특작_수학_10가나"));
  assert.ok(FIVE_BOOKS.includes("수학독본"));
  assert.ok(PROTECTED_EDGE_SOURCES.has("candidate-transfer"));
  const catalog = buildUnitCatalogBlock(UNITS);
  assert.match(catalog, /L4-HCM2-01 \| 공통 수학2 > 집합/);
  assert.match(catalog, /OUT_OF_CURRICULUM/);
  const prompt = buildProblemPrompt({
    problemId: 15796,
    externalId: "SD-CH24-E007",
    sourceBook: "증명수학",
    sectionLabel: "제24장 집합론",
    problemMd: "집합연산 증명",
    solutionMd: "풀이",
    currentUnitIds: ["L4-HCM2-02"],
  });
  assert.match(prompt, /증명수학/);
  assert.match(prompt, /집합연산 증명/);
  const schema = outputSchema([...ALLOWED], true);
  assert.ok(schema.properties);
});

test("decideConsensus: 두 모델 합의 + 고신뢰도(>=0.85) + standard → auto_ready", () => {
  const g: ModelVote = { unitId: "L4-HCM2-01", confidence: 0.9, curriculumFit: "standard", outReason: null, reason: "집합 연산" };
  const c: ModelVote = { unitId: "L4-HCM2-01", confidence: 0.86, curriculumFit: "standard", outReason: null, reason: "집합 법칙" };
  const res = decideConsensus(g, c, ALLOWED);
  assert.equal(res.kind, "decided");
  if (res.kind !== "decided") return;
  assert.equal(res.row.proposedUnitId, "L4-HCM2-01");
  assert.equal(res.row.judgedBy, "agree");
  assert.equal(res.row.reviewBucket, "auto_ready");
  assert.ok(res.row.confidence >= 0.85);
});

test("decideConsensus: 합의지만 저신뢰도(<0.85) 또는 out_of_curriculum → needs_review", () => {
  const lowG: ModelVote = { unitId: "L4-HCM2-01", confidence: 0.8, curriculumFit: "standard", outReason: null, reason: "애매" };
  const lowC: ModelVote = { unitId: "L4-HCM2-01", confidence: 0.82, curriculumFit: "standard", outReason: null, reason: "애매" };
  const lowRes = decideConsensus(lowG, lowC, ALLOWED);
  assert.equal(lowRes.kind, "decided");
  if (lowRes.kind === "decided") assert.equal(lowRes.row.reviewBucket, "needs_review");

  const outG: ModelVote = { unitId: OUT_OF_CURRICULUM, confidence: 0.95, curriculumFit: "out_of_curriculum", outReason: "university", reason: "무한집합 농도" };
  const outC: ModelVote = { unitId: OUT_OF_CURRICULUM, confidence: 0.96, curriculumFit: "out_of_curriculum", outReason: "university", reason: "기수" };
  const outRes = decideConsensus(outG, outC, ALLOWED);
  assert.equal(outRes.kind, "decided");
  if (outRes.kind === "decided") {
    assert.equal(outRes.row.proposedUnitId, OUT_OF_CURRICULUM);
    assert.equal(outRes.row.reviewBucket, "needs_review");
    assert.equal(outRes.row.outReason, "university");
  }
});

test("decideConsensus: 불일치 → disagree, resolveJevVote → needs_review + jev", () => {
  const g: ModelVote = { unitId: "L4-HCM2-01", confidence: 0.9, curriculumFit: "standard", outReason: null, reason: "집합" };
  const c: ModelVote = { unitId: "L4-HCM2-02", confidence: 0.88, curriculumFit: "standard", outReason: null, reason: "명제" };
  const res = decideConsensus(g, c, ALLOWED);
  assert.equal(res.kind, "disagree");
  const decided = resolveJevVote({ choice: "A", confidence: 0.91 }, g, c);
  assert.equal(decided.proposedUnitId, "L4-HCM2-01");
  assert.equal(decided.judgedBy, "jev");
  assert.equal(decided.reviewBucket, "needs_review");
});

test("planApply: 수동 전이 엣지(candidate-transfer)가 섞인 문항은 conflict 스킵", () => {
  const row: ApprovedReviewRow = {
    problemId: 100,
    proposedUnitId: "L4-HCM2-01",
    overrideUnitId: null,
    curriculumFit: "standard",
    judgedBy: "agree",
    reason: "집합",
  };
  const current: CurrentProblemEdges = {
    problemId: 100,
    isActive: true,
    handEdited: false,
    unitEdges: [{ id: 1, unitId: "L4-HCM2-02", source: "suhak-dokbon-v1" }],
    conceptEdges: [
      { id: 10, conceptId: 16, unitId: "L4-HCM2-02", source: "suhak-dokbon-v1" },
      { id: 11, conceptId: 93, unitId: "L4-HCM2-01", source: "candidate-transfer" },
    ],
  };
  const plan = planApply(row, current, ALLOWED);
  assert.deepEqual(plan, { skip: "conflict" });
});

test("planApply: OUT_OF_CURRICULUM 승인 시 INSERT 없이 기존 L4-H* 단원 엣지와 suhak-dokbon-v1 개념 엣지만 비활성화", () => {
  const row: ApprovedReviewRow = {
    problemId: 17499,
    proposedUnitId: OUT_OF_CURRICULUM,
    overrideUnitId: null,
    curriculumFit: "out_of_curriculum",
    judgedBy: "agree",
    reason: "대학 집합론",
  };
  const current: CurrentProblemEdges = {
    problemId: 17499,
    isActive: true,
    handEdited: false,
    unitEdges: [
      { id: 1, unitId: "L4-HCM2-01", source: "suhak-dokbon-v1" },
      { id: 2, unitId: "L3-HIGH-CM2", source: "suhak-dokbon-v1" },
    ],
    conceptEdges: [{ id: 20, conceptId: 98, unitId: "L4-HCM2-01", source: "suhak-dokbon-v1" }],
  };
  const plan = planApply(row, current, ALLOWED);
  assert.equal("skip" in plan, false);
  if ("skip" in plan) return;
  assert.equal(plan.edgeAction, "out_of_curriculum");
  assert.equal(plan.insertUnitId, null);
  assert.deepEqual(plan.retireUnitEdgeIds, [1]);
  assert.deepEqual(plan.retireConceptEdgeIds, [20]);
});

test("planApply: 대상 단원에 이미 활성 단원 엣지가 있으면 merged, 타 단원 엣지만 비활성화", () => {
  const row: ApprovedReviewRow = {
    problemId: 200,
    proposedUnitId: "L4-HCM2-01",
    overrideUnitId: null,
    curriculumFit: "standard",
    judgedBy: "agree",
    reason: "집합",
  };
  const current: CurrentProblemEdges = {
    problemId: 200,
    isActive: true,
    handEdited: false,
    unitEdges: [
      { id: 5, unitId: "L4-HCM2-01", source: "suhak-dokbon-v1" },
      { id: 6, unitId: "L4-HCM2-02", source: "suhak-dokbon-v1" },
    ],
    conceptEdges: [{ id: 30, conceptId: 16, unitId: "L4-HCM2-02", source: "suhak-dokbon-v1" }],
  };
  const plan = planApply(row, current, ALLOWED);
  assert.equal("skip" in plan, false);
  if ("skip" in plan) return;
  assert.equal(plan.edgeAction, "merged");
  assert.equal(plan.keepUnitEdgeId, 5);
  assert.equal(plan.insertUnitId, null);
  assert.deepEqual(plan.retireUnitEdgeIds, [6]);
  assert.deepEqual(plan.retireConceptEdgeIds, [30]);
});

test("planApply: 타 단원 이동 시 새 단원 INSERT + 다른 단원의 suhak-dokbon-v1 개념 엣지 비활성화", () => {
  const row: ApprovedReviewRow = {
    problemId: 15796,
    proposedUnitId: "L4-HCM2-02",
    overrideUnitId: "L4-HCM2-01",
    curriculumFit: "standard",
    judgedBy: "jev",
    reason: "사람이 집합으로 확정",
  };
  const current: CurrentProblemEdges = {
    problemId: 15796,
    isActive: true,
    handEdited: false,
    unitEdges: [],
    conceptEdges: [{ id: 40, conceptId: 16, unitId: "L4-HCM2-02", source: "suhak-dokbon-v1" }],
  };
  const plan = planApply(row, current, ALLOWED);
  assert.equal("skip" in plan, false);
  if ("skip" in plan) return;
  assert.equal(plan.edgeAction, "moved");
  assert.equal(plan.targetUnitId, "L4-HCM2-01");
  assert.equal(plan.insertUnitId, "L4-HCM2-01");
  assert.deepEqual(plan.retireConceptEdgeIds, [40]);
});

test("planApply: ignoreProtection이면 수동 보호를 무시하고 보호 단원 엣지만 retire, 개념 엣지는 유지", () => {
  const row: ApprovedReviewRow = {
    problemId: 101,
    proposedUnitId: "L4-HCM2-01",
    overrideUnitId: null,
    curriculumFit: "standard",
    judgedBy: "agree",
    reason: "집합",
  };
  const base: CurrentProblemEdges = {
    problemId: 101,
    isActive: true,
    handEdited: true,
    unitEdges: [{ id: 5, unitId: "L4-HCM2-02", source: "unit-transfer" }],
    conceptEdges: [{ id: 6, conceptId: 1, unitId: "L4-HCM2-02", source: "problem-transfer" }],
  };
  assert.deepEqual(planApply(row, base, ALLOWED), { skip: "conflict" });
  const plan = planApply(row, base, ALLOWED, { ignoreProtection: true });
  assert.ok(!("skip" in plan));
  if (!("skip" in plan)) {
    assert.equal(plan.edgeAction, "moved");
    assert.equal(plan.insertUnitId, "L4-HCM2-01");
    assert.deepEqual(plan.retireUnitEdgeIds, [5]);
    assert.deepEqual(plan.retireConceptEdgeIds, []);
  }
  assert.deepEqual(planApply(row, { ...base, isActive: false }, ALLOWED, { ignoreProtection: true }), { skip: "inactive" });
  assert.deepEqual(
    planApply({ ...row, proposedUnitId: "L4-NOPE" }, base, ALLOWED, { ignoreProtection: true }),
    { skip: "unknown_unit" }
  );
});

test("planApply: ignoreInactive 옵션", () => {
  const row: ApprovedReviewRow = { problemId: 100, proposedUnitId: "L4-HCM2-01", overrideUnitId: null, curriculumFit: "standard", judgedBy: "agree", reason: "x" };
  const cur = (handEdited: boolean): CurrentProblemEdges => ({ problemId: 100, isActive: false, handEdited, unitEdges: [], conceptEdges: [] });
  assert.deepEqual(planApply(row, cur(false), ALLOWED), { skip: "inactive" });
  assert.deepEqual(planApply(row, cur(false), ALLOWED, { ignoreProtection: true }), { skip: "inactive" });
  const plan = planApply(row, cur(false), ALLOWED, { ignoreInactive: true });
  assert.ok(!("skip" in plan));
  if (!("skip" in plan)) {
    assert.equal(plan.edgeAction, "moved");
    assert.equal(plan.insertUnitId, "L4-HCM2-01");
  }
  assert.deepEqual(planApply(row, cur(true), ALLOWED, { ignoreInactive: true }), { skip: "conflict" });
  assert.ok(!("skip" in planApply(row, cur(true), ALLOWED, { ignoreInactive: true, ignoreProtection: true })));
  const bad = { ...row, proposedUnitId: "L4-NOPE" };
  assert.deepEqual(planApply(bad, cur(false), ALLOWED, { ignoreInactive: true, ignoreProtection: true }), { skip: "unknown_unit" });
  const out = { ...row, proposedUnitId: "OUT_OF_CURRICULUM" };
  const op = planApply(out, cur(false), ALLOWED, { ignoreInactive: true });
  assert.ok(!("skip" in op) && op.edgeAction === "out_of_curriculum");
});
