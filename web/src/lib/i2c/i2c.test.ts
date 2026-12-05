import { test } from "node:test";
import assert from "node:assert/strict";
import { assignAB, compare, decideJev, mergeSecondary, validateBind } from "./decide.ts";
import { buildIndexInput, candidateSetHash, domainOf, MAX_BUNDLE_CHARS, bundleText, type RawIndexBundle } from "./input.ts";
import { pickCandidates, type ConceptRow } from "./candidates.ts";
import { parseBind } from "./adapters/parse.ts";
import { processIndex } from "./runner.ts";
import { assignAB as p2cAssignAB } from "../p2c/decide.ts";
import { binds, cand, ctxOf, fakeBinder, fakeJev, fixtureOrder, memoryStore, OPTIONS, prepared } from "./testkit.ts";
import type { BindOutput } from "./types.ts";

const { order } = fixtureOrder();
const outN = (primary: string | null, ...secondary: string[]): BindOutput => ({ primary: primary ? binds(primary).primary! : null, secondary: binds(null, ...secondary).secondary!, raw: null, model: "m", latencyMs: 0 });

test("T1 주 개념 일치 → auto_confirmed, 관련 개념은 D2 병합(공통 우선, 최대 2개)", async () => {
  const cmp = compare(outN("203", "101", "201"), outN("203", "101", "202"), order);
  assert.equal(cmp.kind, "agree");
  if (cmp.kind !== "agree") return;
  assert.deepEqual(cmp.secondary, ["101", "202"]);
  assert.deepEqual(mergeSecondary("203", ["101", "201"], ["101", "202"], order), ["101", "202"]);
  const store = memoryStore();
  const o = await processIndex(ctxOf(store, fakeBinder("gemini", () => binds("203", "101", "201")), fakeBinder("claude", () => binds("203", "101", "202")), fakeJev(() => ({}))), prepared(1), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.equal(o.result.decisionSource, "agreement");
  assert.equal(o.result.primaryConceptId, "203");
  assert.deepEqual(o.result.secondaryConceptIds, ["101", "202"]);
  assert.equal(o.result.unbound, false);
  assert.equal(o.jevCalled, false);
});

test("T2 둘 다 primary=null → auto_confirmed, unbound", async () => {
  const jev = fakeJev(() => ({}));
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds(null)), fakeBinder("claude", () => binds(null)), jev), prepared(2), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.equal(o.result.unbound, true);
  assert.equal(o.result.primaryConceptId, null);
  assert.deepEqual(o.result.secondaryConceptIds, []);
  assert.equal(jev.count, 0);
});

test("T3 주 개념만 같고 관련 개념이 다름 → 불일치 아님", async () => {
  const jev = fakeJev(() => ({}));
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("201", "101")), fakeBinder("claude", () => binds("201", "202")), jev), prepared(3), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.equal(o.result.primaryAgree, true);
  assert.equal(jev.count, 0);
});

test("T4·T6 주 개념 다름 → needs_review → JEV, choice 제안 채택 → reviewed", async () => {
  const jev = fakeJev(() => ({ choice: assignAB(4).A === "claude" ? "A" : "B", confidence: 0.9 }));
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("204")), fakeBinder("claude", () => binds("203", "202")), jev), prepared(4), cand());
  assert.equal(o.result.primaryAgree, false);
  assert.equal(jev.count, 1);
  assert.equal(o.result.status, "reviewed");
  assert.equal(o.result.decisionSource, "jev");
  assert.equal(o.result.primaryConceptId, "203");
  assert.deepEqual(o.result.secondaryConceptIds, ["202"]);
  assert.deepEqual(o.result.jevOptionMap, assignAB(4));
  // JEV 옵션에는 두 모델 제안만 있다
  assert.deepEqual(new Set([jev.last!.proposals.A.primary?.id, jev.last!.proposals.B.primary?.id]), new Set(["204", "203"]));
});

test("JEV 없으면 needs_review 로 남는다", async () => {
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("204")), fakeBinder("claude", () => binds("203")), null), prepared(4), cand());
  assert.equal(o.result.status, "needs_review");
  assert.ok(o.result.jevOptionMap);
});

test("T5 한쪽만 null → needs_review, JEV 가 '없음' 제안을 고르면 unbound", async () => {
  const jev = fakeJev(() => ({ choice: assignAB(5).A === "claude" ? "A" : "B" })); // claude(없음) 선택
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("203")), fakeBinder("claude", () => binds(null, "101")), jev), prepared(5), cand());
  assert.equal(jev.count, 1);
  assert.equal(o.result.status, "reviewed");
  assert.equal(o.result.primaryConceptId, null);
  assert.equal(o.result.unbound, true);
  assert.deepEqual(o.result.secondaryConceptIds, []);
  assert.match(JSON.stringify(jev.last!.proposals), /null/); // 주 개념 없음 제안이 그대로 전달된다
});

test("T7 JEV confidence 0.4 → human_review, jev_low_conf", async () => {
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("204")), fakeBinder("claude", () => binds("203")), fakeJev(() => ({ confidence: 0.4 }))), prepared(6), cand());
  assert.equal(o.result.status, "human_review");
  assert.deepEqual(o.result.reviewReasons, ["jev_low_conf"]);
  assert.equal(o.result.jevConfidence, 0.4);
});

test("T8 JEV 옵션 밖 choice → jev_invalid, 실패·미설정 → jev_failed", () => {
  const map = { A: "gemini", B: "claude" } as const;
  const base = { raw: null, model: "j", latencyMs: 0, probabilities: {} };
  assert.deepEqual(decideJev({ ...base, choice: null, confidence: 0, error: "jev_invalid" }, map, 0.6).reasons, ["jev_invalid"]);
  assert.deepEqual(decideJev({ ...base, choice: "C" as unknown as "A", confidence: 0.9 }, map, 0.6).reasons, ["jev_invalid"]);
  assert.deepEqual(decideJev({ ...base, choice: null, confidence: 0, error: "not_configured" }, map, 0.6).reasons, ["jev_failed"]);
  assert.deepEqual(decideJev({ ...base, choice: null, confidence: 0, error: "HTTP 429" }, map, 0.6).reasons, ["jev_failed"]);
});

test("T9 관련 3개 / 후보 밖 id / 주·관련 중복 / primary 배열 / 허용 밖 evidence → 오류", () => {
  assert.match(validateBind("101", ["201", "202", "203"], OPTIONS)!, /secondary_count/);
  assert.match(validateBind("777", [], OPTIONS)!, /out_of_candidates/);
  assert.equal(validateBind("101", ["101"], OPTIONS), "duplicate");
  assert.equal(validateBind(null, ["201", "202"], OPTIONS), null);
  const j = (o: unknown) => JSON.stringify(o);
  const p = { id: "101", prob: 0.9, evidence: ["INDEX"], reason: "r" };
  assert.ok(!("error" in parseBind(j({ primary: p, secondary: [] }), OPTIONS)));
  assert.ok(!("error" in parseBind(j({ primary: null, secondary: [] }), OPTIONS)));
  assert.match((parseBind(j({ primary: [p], secondary: [] }), OPTIONS) as { error: string }).error, /primary_array/);
  assert.match((parseBind(j({ primary: { ...p, evidence: ["page 3"] }, secondary: [] }), OPTIONS) as { error: string }).error, /evidence/);
  assert.match((parseBind(j({ primary: p, secondary: ["201", "202", "203"].map((id) => ({ ...p, id })) }), OPTIONS) as { error: string }).error, /secondary_count/);
  assert.equal((parseBind("not json", OPTIONS) as { error: string }).error, "invalid_json");
});

test("한 모델 실패 → pending(retry+1), 성공 호출은 재사용, 2회째 실패 → human_review/model_failed (T10)", async () => {
  const store = memoryStore();
  const claude = fakeBinder("claude", () => ({ error: "HTTP 429: rate", primary: null, secondary: [] }));
  const gemini = fakeBinder("gemini", () => binds("203"));
  const jev = fakeJev(() => ({}));
  const ctx = ctxOf(store, gemini, claude, jev);
  const a = await processIndex(ctx, prepared(7), cand());
  assert.equal(a.result.status, "pending");
  assert.equal(a.result.retryCount, 1);
  assert.equal(a.result.geminiPrimary, "203");
  assert.equal(a.result.claudeSecondary, null);
  assert.equal(jev.count, 0); // 한 모델 결과만으로 JEV·확정하지 않는다
  const b = await processIndex(ctx, prepared(7), cand());
  assert.equal(gemini.count, 1); // 성공한 모델은 다시 부르지 않는다
  assert.equal(claude.count, 2);
  assert.equal(b.result.status, "human_review");
  assert.deepEqual(b.result.reviewReasons, ["model_failed"]);
});

test("T11 같은 묶음 재실행 → API 호출 0회", async () => {
  const store = memoryStore();
  const g = fakeBinder("gemini", () => binds("204"));
  const c = fakeBinder("claude", () => binds("203"));
  const jev = fakeJev(() => ({}));
  const ctx = ctxOf(store, g, c, jev);
  const first = await processIndex(ctx, prepared(8), cand());
  assert.equal(first.apiCalls, 3);
  const again = await processIndex(ctx, prepared(8), cand());
  assert.equal(again.apiCalls, 0);
  assert.equal(g.count + c.count + jev.count, 3);
  assert.equal(again.result.status, first.result.status);
});

test("T12 overridden·applied 재실행 → index_result 불변", async () => {
  for (const status of ["overridden", "applied"] as const) {
    const store = memoryStore();
    store.results.set(9, { ...(await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("101")), fakeBinder("claude", () => binds("101")), null), prepared(9), cand())).result, status, decisionSource: "manual", primaryConceptId: "205" });
    const g = fakeBinder("gemini", () => binds("201"));
    const o = await processIndex(ctxOf(store, g, fakeBinder("claude", () => binds("201")), null), prepared(9), cand());
    assert.equal(o.skippedLocked, true);
    assert.equal(g.count, 0);
    assert.equal(store.results.get(9)!.primaryConceptId, "205");
    assert.equal(store.results.get(9)!.status, status);
  }
});

test("T13 묶음 6,000자 초과 → 잘림, 근거 번호 유지", () => {
  const long = "가".repeat(3000);
  const raw: RawIndexBundle = {
    index: { id: 1, book_stem: "s", term: "항", category: "정의", definition: "정의", pages: [1] },
    dictionary: { definition: "딕셔너리 정의", geometric_meaning: long, misconceptions: [long, long], theorems: [{ name: "정리", description: long }] },
    flashcards: [1, 2, 3].map((n) => ({ id: n, front: `앞${n}`, back: long })),
    quizzes: [1, 2].map((n) => ({ id: n, question: `문제${n}`, options: [], explanation: long })),
  };
  const { input } = buildIndexInput(raw);
  assert.equal(input.truncated, true);
  assert.ok(bundleText(input).length <= MAX_BUNDLE_CHARS);
  const text = bundleText(input);
  for (const tag of ["[INDEX]", "[DICT]", "[FC1]", "[FC2]", "[FC3]", "[Q1]", "[Q2]"]) assert.ok(text.includes(tag), tag);
  assert.equal(input.flashcards.length, 3);
  assert.match(text, /중략/);
});

test("입력: 5개 제한·id 오름차순·HTML 제거·NFC·bundleIncomplete·skipped_no_term", () => {
  const cards = [7, 3, 9, 1, 5, 2, 8].map((n) => ({ id: n, front: `<b>앞${n}</b>`, back: "뒤" }));
  const raw: RawIndexBundle = { index: { id: 2, book_stem: "s", term: "가", category: "역사·유래", pages: null }, dictionary: null, flashcards: cards, quizzes: [] };
  const { input, skip } = buildIndexInput(raw);
  assert.equal(skip, null);
  assert.deepEqual(input.flashcards.map((c) => c.front), ["앞1", "앞2", "앞3", "앞5", "앞7"]);
  assert.equal(input.truncated, true);
  assert.equal(input.term, "가"); // NFC
  assert.equal(input.domain, "math_external");
  assert.equal(input.bundleIncomplete, false);
  const none = buildIndexInput({ index: { id: 3, book_stem: "s", term: " ", category: "알 수 없음" }, dictionary: null, flashcards: [], quizzes: [] });
  assert.equal(none.skip, "skipped_no_term");
  assert.equal(none.input.bundleIncomplete, true);
  assert.equal(none.input.domain, "math_internal"); // 목록에 없는 category 는 내적
  assert.equal(domainOf("교수법"), "math_external");
  assert.equal(domainOf("정리"), "math_internal");
  assert.equal(buildIndexInput(raw).input.inputHash, input.inputHash);
});

test("T14 A/B 배정은 hash(indexId)로 고정(p2c 와 같은 규칙)", () => {
  for (const id of [1, 2, 3, 100, 2479]) {
    assert.deepEqual(assignAB(id), assignAB(id));
    assert.deepEqual(assignAB(id), p2cAssignAB(id));
    assert.notEqual(assignAB(id).A, assignAB(id).B);
  }
  assert.ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((i) => assignAB(i).A)).size === 2);
});

test("T15 주 개념은 모델 primary 그대로: primary 가 앞 학년, 관련이 뒤 학년이어도 유지", async () => {
  // 101(수Ⅰ) < 204(수Ⅱ 적분)
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("101", "204")), fakeBinder("claude", () => binds("101", "203")), fakeJev(() => ({}))), prepared(10), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.equal(o.result.primaryConceptId, "101");
  assert.deepEqual(o.result.secondaryConceptIds.sort(), ["203", "204"]);
  // 불일치 후 JEV 가 고른 제안의 primary 도 순서와 무관
  const j = fakeJev(() => ({ choice: assignAB(11).A === "gemini" ? "A" : "B" }));
  const p = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("101", "204")), fakeBinder("claude", () => binds("205")), j), prepared(11), cand());
  assert.equal(p.result.primaryConceptId, "101");
});

test("order_missing 은 정보용: 확정은 하되 사유 표시", async () => {
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds("101", "999")), fakeBinder("claude", () => binds("101")), null), prepared(12), cand());
  assert.equal(o.result.status, "auto_confirmed");
  assert.ok(o.result.reviewReasons.includes("order_missing"));
});

test("정보용 사유: truncated·bundle_incomplete·math_external", async () => {
  const o = await processIndex(ctxOf(memoryStore(), fakeBinder("gemini", () => binds(null)), fakeBinder("claude", () => binds(null)), null), prepared(13, { truncated: true, bundleIncomplete: true, domain: "math_external" }), cand());
  assert.deepEqual(new Set(o.result.reviewReasons), new Set(["truncated", "bundle_incomplete", "math_external"]));
});

test("용어 없음 → skipped_no_term, 모델 호출 없음", async () => {
  const g = fakeBinder("gemini", () => binds("101"));
  const o = await processIndex(ctxOf(memoryStore(), g, fakeBinder("claude", () => binds("101")), null), prepared(14, { term: "" }, "skipped_no_term"), null);
  assert.equal(o.result.status, "skipped_no_term");
  assert.equal(g.count, 0);
});

test("두 모델은 같은 후보 목록과 candidate_set_hash 를 받고, 후보는 id 오름차순·용어 일치 개념 포함", async () => {
  const g = fakeBinder("gemini", () => binds("101"));
  const c = fakeBinder("claude", () => binds("101"));
  const store = memoryStore();
  await processIndex(ctxOf(store, g, c, null), prepared(15), cand());
  assert.deepEqual(g.last!.candidates, c.last!.candidates);
  assert.deepEqual(store.calls.map((x) => x.candidateSetHash), [candidateSetHash(OPTIONS), candidateSetHash(OPTIONS)]);

  const all: ConceptRow[] = Array.from({ length: 30 }, (_, i) => ({ id: String(i + 1), unitId: "u", title: `개념${i + 1}`, text: `t${i + 1}` }));
  all.push({ id: "500", unitId: "u", title: "극 댓값", text: "t500" });
  const it = prepared(16).input; // term=극댓값
  const embed = async (texts: string[]) => texts.map((_, i) => [i === 0 ? 1 : 0, i === 0 ? 0 : 1 / (i + 1)]); // 앞쪽 개념일수록 유사
  const r = await pickCandidates(it, all, { max: 5 }, embed);
  assert.ok(r.candidates.some((x) => x.id === "500")); // 용어와 title 이 정규화 후 일치
  assert.deepEqual(r.candidates.map((x) => x.id), ["1", "2", "3", "4", "5", "500"]);
  const noEmbed = await pickCandidates(it, all, { max: 5 }, null);
  assert.equal(noEmbed.embedded, false);
  assert.equal(noEmbed.candidates.length, 31);
});

test("기록·보안: model_call 에 키·Authorization 이 남지 않는다", async () => {
  const store = memoryStore();
  const secret = "sk-ant-SECRETSECRET1234";
  process.env.ANTHROPIC_API_KEY = secret;
  try {
    await processIndex(
      ctxOf(store, fakeBinder("gemini", () => ({ ...binds("204"), raw: { echo: `Authorization: Bearer ${secret}` } })), fakeBinder("claude", () => ({ ...binds("203"), raw: { k: secret } })), fakeJev(() => ({ raw: { "x-api-key": secret } }))),
      prepared(17),
      cand()
    );
  } finally {
    delete process.env.ANTHROPIC_API_KEY;
  }
  assert.ok(store.calls.length === 3);
  assert.ok(!JSON.stringify(store.calls).includes(secret));
});
