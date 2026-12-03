import { test } from "node:test";
import assert from "node:assert/strict";
import { assignAB, compare, decideJev, mergeSecondary, rankByCurriculum, validatePicks } from "./decide.ts";
import { depthInUnit } from "./order.ts";
import { processProblem } from "./runner.ts";
import { candidateSetHash } from "./input.ts";
import { cand, ctxOf, fakeExtractor, fakeJev, fixtureOrder, memoryStore, picks, prepared } from "./testkit.ts";
import type { ExtractOutput } from "./types.ts";

const { order } = fixtureOrder();
const out = (...ids: string[]): ExtractOutput => ({ ...picks(...ids), raw: null, model: "m", latencyMs: 0 });

test("순서 키: 같은 단원 선수관계 깊이", () => {
  const d = depthInUnit(["a", "b", "c"], [["a", "b"], ["b", "c"], ["c", "a"]]);
  assert.ok(d.get("a")! >= 1 && d.get("c")! >= 1); // 순환이어도 끝난다
  assert.deepEqual(order.get("203"), [3, 0, 0, 4, 2, 2]);
  assert.equal(order.has("999"), false);
});

test("T1 일치 → auto_confirmed, 보조는 D1 규칙 상위 2개", async () => {
  const cmp = compare(out("101", "201", "203"), out("203", "202"), order);
  assert.equal(cmp.kind, "agree");
  if (cmp.kind !== "agree") return;
  assert.equal(cmp.primary, "203");
  assert.deepEqual(cmp.secondary, ["202", "201"]);
  const store = memoryStore();
  const o = await processProblem(ctxOf(store, fakeExtractor("gemini", () => picks("101", "201", "203")), fakeExtractor("claude", () => picks("203", "202")), fakeJev(() => ({}))), prepared(1), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.equal(o.result.decisionSource, "agreement");
  assert.equal(o.result.primaryConceptId, "203");
  assert.equal(o.result.finalUnitId, "U-CAL-2");
  assert.equal(o.jevCalled, false);
});

test("D1: 두 모델 공통 보조가 먼저", () => {
  assert.deepEqual(mergeSecondary("203", ["203", "101", "201"], ["203", "101", "202"], order), ["101", "202"]);
});

test("T2 출력 순서와 무관", () => {
  assert.equal(rankByCurriculum(["203", "101", "201"], order).primary, rankByCurriculum(["101", "201", "203"], order).primary);
});

test("T3·T4 불일치 → JEV 선택 채택(reviewed, jev)", async () => {
  const store = memoryStore();
  const jev = fakeJev(() => {
    const map = assignAB(2);
    return { choice: map.A === "claude" ? "A" : "B", confidence: 0.9 };
  });
  const o = await processProblem(ctxOf(store, fakeExtractor("gemini", () => picks("204")), fakeExtractor("claude", () => picks("203", "202")), jev), prepared(2), cand());
  assert.equal(o.result.primaryAgree, false);
  assert.equal(jev.count, 1);
  assert.equal(o.result.status, "reviewed");
  assert.equal(o.result.decisionSource, "jev");
  assert.equal(o.result.primaryConceptId, "203"); // claude 제안
  assert.deepEqual(o.result.secondaryConceptIds, ["202"]);
  assert.deepEqual(o.result.jevOptionMap, assignAB(2));
  // JEV 옵션에는 두 모델 제안만 있다
  assert.deepEqual(new Set([jev.last!.proposals.A.primary.id, jev.last!.proposals.B.primary.id]), new Set(["204", "203"]));
});

test("T3 JEV 없이 실행하면 needs_review", async () => {
  const o = await processProblem(ctxOf(memoryStore(), fakeExtractor("gemini", () => picks("204")), fakeExtractor("claude", () => picks("203")), null), prepared(3), cand());
  assert.equal(o.result.status, "needs_review");
});

test("T5 JEV 낮은 확신도 → human_review jev_low_conf (결과는 저장)", async () => {
  const o = await processProblem(ctxOf(memoryStore(), fakeExtractor("gemini", () => picks("204")), fakeExtractor("claude", () => picks("203")), fakeJev(() => ({ confidence: 0.4 }))), prepared(4), cand());
  assert.equal(o.result.status, "human_review");
  assert.deepEqual(o.result.reviewReasons, ["jev_low_conf"]);
  assert.equal(o.result.jevConfidence, 0.4);
  assert.ok(o.result.primaryConceptId);
});

test("T6 JEV 옵션 밖 → jev_invalid, 실패 → jev_failed", () => {
  const map = { A: "gemini", B: "claude" } as const;
  assert.deepEqual(decideJev({ choice: null, confidence: 0, probabilities: {}, raw: null, model: "j", latencyMs: 0, error: "jev_invalid" }, map, 0.6).reasons, ["jev_invalid"]);
  assert.deepEqual(decideJev({ choice: null, confidence: 0, probabilities: {}, raw: null, model: "j", latencyMs: 0, error: "HTTP 500" }, map, 0.6).reasons, ["jev_failed"]);
  assert.deepEqual(decideJev({ choice: null, confidence: 0, probabilities: {}, raw: null, model: "j", latencyMs: 0, error: "not_configured" }, map, 0.6).reasons, ["jev_failed"]);
});

test("T7 동순위 → conceptId 오름차순, order_tie", async () => {
  const r = rankByCurriculum(["205", "204"], order);
  assert.equal(r.primary, "204");
  assert.equal(r.tie, true);
  const o = await processProblem(ctxOf(memoryStore(), fakeExtractor("gemini", () => picks("204", "205")), fakeExtractor("claude", () => picks("205", "204")), null), prepared(7), cand());
  assert.ok(o.result.reviewReasons.includes("order_tie"));
  assert.equal(o.result.status, "auto_confirmed");
});

test("T8 순서 누락 개념 → human_review order_missing", async () => {
  const o = await processProblem(ctxOf(memoryStore(), fakeExtractor("gemini", () => picks("203", "999")), fakeExtractor("claude", () => picks("203")), null), prepared(8), cand());
  assert.equal(o.result.status, "human_review");
  assert.ok(o.result.reviewReasons.includes("order_missing"));
});

test("T9 출력 검증", () => {
  const opts = [{ id: "1", text: "" }, { id: "2", text: "" }, { id: "3", text: "" }, { id: "4", text: "" }];
  assert.match(validatePicks(["1", "2", "3", "4"], opts)!, /^count/);
  assert.match(validatePicks(["9"], opts)!, /^out_of_candidates/);
  assert.equal(validatePicks(["1", "1"], opts), "duplicate");
  assert.match(validatePicks([], opts)!, /^count/);
  assert.equal(validatePicks(["1", "2"], opts), null);
});

test("T10 한 모델 실패 → pending → 2회째 human_review model_failed, 성공 모델은 재호출 안 함", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("203"));
  const c = fakeExtractor("claude", () => ({ error: "HTTP 429: rate limited" }));
  const ctx = ctxOf(store, g, c, null);
  const o1 = await processProblem(ctx, prepared(10), cand());
  assert.equal(o1.result.status, "pending");
  assert.equal(o1.result.retryCount, 1);
  const o2 = await processProblem(ctx, prepared(10), cand());
  assert.equal(o2.result.status, "human_review");
  assert.deepEqual(o2.result.reviewReasons, ["model_failed"]);
  assert.equal(g.count, 1); // 성공 호출은 캐시
  assert.equal(c.count, 2);
  assert.equal(o2.result.geminiPrimary, "203"); // 남은 모델 결과는 참고로 남긴다
});

test("T11 같은 입력 재실행 → API 호출 0회", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("204"));
  const c = fakeExtractor("claude", () => picks("203"));
  const jev = fakeJev(() => ({}));
  const ctx = ctxOf(store, g, c, jev);
  await processProblem(ctx, prepared(11), cand());
  const o = await processProblem(ctx, prepared(11), cand());
  assert.equal(o.apiCalls, 0);
  assert.equal(g.count + c.count + jev.count, 3);
});

test("T11 후보가 바뀌면 다시 부른다", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("203"));
  const c = fakeExtractor("claude", () => picks("203"));
  const ctx = ctxOf(store, g, c, null);
  await processProblem(ctx, prepared(12), cand());
  await processProblem(ctx, prepared(12), cand({ candidates: cand().candidates.slice(0, 5) }));
  assert.equal(g.count, 2);
  assert.notEqual(candidateSetHash(cand().candidates), candidateSetHash(cand().candidates.slice(0, 5)));
});

test("T12 overridden 행은 재실행해도 불변", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("203"));
  const ctx = ctxOf(store, g, fakeExtractor("claude", () => picks("203")), null);
  await processProblem(ctx, prepared(13), cand());
  const locked = { ...store.results.get(13)!, status: "overridden" as const, primaryConceptId: "101", decisionSource: "manual" as const };
  await store.saveResult(locked);
  const o = await processProblem(ctx, prepared(13), cand());
  assert.equal(o.skippedLocked, true);
  assert.deepEqual(store.results.get(13), locked);
  assert.equal(g.count, 1);
});

test("T13 해답 없음 → skipped_no_solution, 모델 호출 없음", async () => {
  const g = fakeExtractor("gemini", () => picks("203"));
  const o = await processProblem(ctxOf(memoryStore(), g, fakeExtractor("claude", () => picks("203")), null), prepared(14, { solutionText: "" }, "skipped_no_solution"), null);
  assert.equal(o.result.status, "skipped_no_solution");
  assert.equal(g.count, 0);
});

test("T14 A/B 배정은 problemId 로 고정", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 50; i++) {
    assert.deepEqual(assignAB(i), assignAB(i));
    seen.add(assignAB(i).A);
  }
  assert.deepEqual(seen, new Set(["gemini", "claude"]));
});

test("정보용 사유: truncated, candidate_fallback", async () => {
  const o = await processProblem(ctxOf(memoryStore(), fakeExtractor("gemini", () => picks("203")), fakeExtractor("claude", () => picks("203")), null), prepared(15, { truncated: true }), cand({ fallback: true }));
  assert.equal(o.result.status, "auto_confirmed");
  assert.deepEqual(new Set(o.result.reviewReasons), new Set(["truncated", "candidate_fallback"]));
});

test("model_call 기록: 비용·토큰·후보 id 저장, 같은 후보 해시", async () => {
  const store = memoryStore();
  await processProblem(ctxOf(store, fakeExtractor("gemini", () => picks("203")), fakeExtractor("claude", () => picks("203")), null), prepared(16), cand());
  assert.equal(store.calls.length, 2);
  assert.equal(store.calls[0].candidateSetHash, store.calls[1].candidateSetHash);
  assert.ok(store.calls.every((c) => c.costUsd > 0 && c.inputTokens === 1000));
});

test("수동 수정: 주/보조 자동 계산, 후보 밖은 체크+사유 필요", async () => {
  const { applyManual, OverrideError } = await import("./override.ts");
  const { order: o, unitOf } = fixtureOrder();
  const ctx = { allowed: new Set(["101", "201", "203"]), known: new Set(["101", "201", "202", "203", "204"]), order: o, unitOf, problemId: 1 };
  const r = applyManual(null, { conceptIds: ["101", "203"], reason: "", allowOutside: false }, ctx);
  assert.deepEqual([r.status, r.decisionSource, r.primaryConceptId, r.secondaryConceptIds, r.finalUnitId], ["overridden", "manual", "203", ["101"], "U-CAL-2"]);
  assert.throws(() => applyManual(null, { conceptIds: ["204"], reason: "", allowOutside: true }, ctx), OverrideError);
  assert.equal(applyManual(null, { conceptIds: ["204"], reason: "해답 S3", allowOutside: true }, ctx).primaryConceptId, "204");
  assert.throws(() => applyManual(null, { conceptIds: ["101", "201", "203", "202"], reason: "", allowOutside: false }, ctx), OverrideError);
  assert.throws(() => applyManual(null, { conceptIds: ["555"], reason: "x", allowOutside: true }, ctx), OverrideError);
});

test("보조 개념 등록(applySecondary): 주 개념 유지, 보조만 덮어씀", async () => {
  const { applySecondary, applyManual, OverrideError } = await import("./override.ts");
  const { order: o, unitOf } = fixtureOrder();
  const ctx = { allowed: new Set(["101", "201", "203"]), known: new Set(["101", "201", "202", "203", "204"]), problemId: 1 };
  const before = applyManual(null, { conceptIds: ["202"], reason: "x", allowOutside: true }, { ...ctx, order: o, unitOf });
  const inp = (conceptIds: string[], reason = "", allowOutside = false) => ({ conceptIds, reason, allowOutside });
  const code = (f: () => unknown, status: number) => assert.throws(f, (e) => e instanceof OverrideError && e.status === status);
  const r = applySecondary({ ...before, reviewReasons: ["order_tie"] }, inp(["203", "101"]), ctx);
  assert.deepEqual([r.status, r.decisionSource, r.primaryConceptId, r.finalUnitId, r.secondaryConceptIds, r.reviewReasons], ["overridden", "manual", "202", before.finalUnitId, ["203", "101"], []]);
  assert.deepEqual(applySecondary(before, inp([]), ctx).secondaryConceptIds, []);
  code(() => applySecondary(before, inp(["101", "201", "203"]), ctx), 400);
  code(() => applySecondary(before, inp(["101", "101"]), ctx), 400);
  code(() => applySecondary(before, inp(["202"], "x", true), ctx), 400);
  code(() => applySecondary({ ...before, primaryConceptId: null }, inp(["101"]), ctx), 400);
  code(() => applySecondary(null, inp(["101"]), ctx), 400);
  code(() => applySecondary({ ...before, status: "applied" }, inp(["101"]), ctx), 409);
  code(() => applySecondary(before, inp(["204"]), ctx), 400);
  assert.deepEqual(applySecondary(before, inp(["204"], "해답", true), ctx).secondaryConceptIds, ["204"]);
  code(() => applySecondary(before, inp(["555"], "x", true), ctx), 400);
});

test("역할 지정(applyAssign): 주/보조 직접 지정과 오류", async () => {
  const { applyAssign } = await import("./assign.ts");
  const { OverrideError } = await import("./override.ts");
  const { unitOf } = fixtureOrder();
  const ctx = { known: new Set(["101", "201", "202", "203", "204"]), unitOf, problemId: 1 };
  const code = (f: () => unknown, status: number) => assert.throws(f, (e) => e instanceof OverrideError && e.status === status);
  // 주 지정(후보 밖 허용), order_tie 제거
  const a = applyAssign(null, { conceptId: "204", role: "primary" }, ctx);
  assert.deepEqual([a.status, a.decisionSource, a.primaryConceptId, a.secondaryConceptIds], ["overridden", "manual", "204", []]);
  const b = applyAssign({ ...a, reviewReasons: ["order_tie"] }, { conceptId: "101", role: "secondary" }, ctx);
  assert.deepEqual(b.secondaryConceptIds, ["101"]);
  assert.ok(!b.reviewReasons.includes("order_tie"));
  const c = applyAssign(b, { conceptId: "201", role: "secondary" }, ctx);
  assert.deepEqual(c.secondaryConceptIds, ["101", "201"]);
  code(() => applyAssign(c, { conceptId: "202", role: "secondary" }, ctx), 400);
  code(() => applyAssign(c, { conceptId: "101", role: "secondary" }, ctx), 400);
  code(() => applyAssign(c, { conceptId: "204", role: "secondary" }, ctx), 400);
  code(() => applyAssign(null, { conceptId: "101", role: "secondary" }, ctx), 400);
  code(() => applyAssign(c, { conceptId: "999", role: "primary" }, ctx), 400);
  code(() => applyAssign({ ...c, status: "applied" }, { conceptId: "101", role: "primary" }, ctx), 409);
  // 보조였던 개념을 주로: 보조에서 빠지고 이전 주는 버려진다
  const d = applyAssign(c, { conceptId: "101", role: "primary" }, ctx);
  assert.deepEqual([d.primaryConceptId, d.secondaryConceptIds, d.finalUnitId], ["101", ["201"], unitOf.get("101") ?? null]);
});
