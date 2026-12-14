import { test } from "node:test";
import assert from "node:assert/strict";
import { buildBundle, MAX_BUNDLE_CHARS } from "./bundle.ts";
import { asciiToLatex, checkLatex } from "./latex.ts";
import { layoutStoryboard, LAYOUT, textLayerCovers } from "./layout.ts";
import { maskJson, maskSecrets } from "./mask.ts";
import { reviewPublish, reviewScript, editScript, runCompose, runPublish, runRender, runScriptStage, type RunCtx } from "./runner.ts";
import { memoryStorage } from "./server/s3.ts";
import { codeCheck, validateOutline } from "./validate.ts";
import { ctxOf, fakeImage, fakeText, memoryStore, mockOutline, mockStoryboard, rawConcept } from "./testkit.ts";
import type { Storyboard } from "./types.ts";

const SECRET = "sk-ant-THIS-IS-A-FAKE-KEY-123456";

async function toApproved(ctx: RunCtx) {
  await runScriptStage(ctx, rawConcept());
  await reviewScript(ctx.store, 101, "approve", "tester@x");
}

test("T1 색인 묶음·대표 문제가 모두 묶음에 들어가고 input_hash 가 안정적이다", () => {
  const a = buildBundle(rawConcept());
  const b = buildBundle(rawConcept());
  assert.equal(a.skip, null);
  assert.equal(a.bundle.indexBundles.length, 1);
  assert.equal(a.bundle.indexBundles[0].flashcards.length, 3); // 최대 3
  assert.equal(a.bundle.indexBundles[0].quizzes.length, 3);
  assert.equal(a.bundle.representativeProblem?.problemId, 456);
  assert.equal(a.bundle.exampleSource, "problem");
  assert.equal(a.bundle.title, "함수의 극한"); // HTML 제거
  assert.match(a.bundle.statement, /`lim_\(x->a\) f\(x\)=L`/); // backtick 수식 유지
  assert.deepEqual(a.bundle.sources, ["concept:101", "prereq:90", "index:7", "problem:456"]);
  assert.equal(a.bundle.inputHash, b.bundle.inputHash);
  const c = buildBundle(rawConcept({ achievements: ["12수학Ⅱ01-02"] }));
  assert.notEqual(c.bundle.inputHash, a.bundle.inputHash);
});

test("T2 색인 연결이 없으면 no_index_bundle 로 진행한다", async () => {
  const { bundle, skip } = buildBundle(rawConcept({}, { index: false, problem: true }));
  assert.equal(skip, null);
  assert.ok(bundle.flags.includes("no_index_bundle"));
  const ctx = ctxOf();
  const r = await runScriptStage(ctx, rawConcept({}, { index: false, problem: true }));
  assert.equal(r.status, "script_review");
  assert.ok(r.reasons.includes("no_index_bundle"));
});

test("T3 대표 문제가 없으면 딕셔너리 예시로 대체한다", () => {
  const { bundle } = buildBundle(rawConcept({}, { index: true, problem: false }));
  assert.equal(bundle.representativeProblem, undefined);
  assert.equal(bundle.exampleSource, "dictionary");
  assert.ok(bundle.flags.includes("no_problem"));
});

test("T4 개념 본문이 없으면 skipped_no_content, 모델 호출 0회", async () => {
  const raw = rawConcept({ concept: { id: 101, title: "빈 개념", statement: "  ", html_statement: "<p></p>" } });
  assert.equal(buildBundle(raw).skip, "skipped_no_content");
  const w = fakeText("gemini");
  const ctx = ctxOf(memoryStore(), w);
  const r = await runScriptStage(ctx, raw);
  assert.equal(r.status, "skipped_no_content");
  assert.equal(w.count, 0);
});

test("묶음 길이 상한 12,000자: 퀴즈·카드·색인 순으로 줄이고 truncated", () => {
  const big = "가".repeat(3000);
  const raw = rawConcept();
  raw.indexBundles = [1, 2, 3, 4, 5].map((i) => ({ ...raw.indexBundles[0], isPrimary: i === 1, index: { ...raw.indexBundles[0].index, id: i, definition: big } }));
  const { bundle } = buildBundle(raw);
  assert.ok(bundle.truncated && bundle.flags.includes("truncated"));
  assert.ok(JSON.stringify(bundle).length <= MAX_BUNDLE_CHARS + 200);
  assert.ok(bundle.indexBundles[0].isPrimary); // 주 바인딩이 먼저 남는다
});

test("T5 개요에 beat 가 빠지면 스키마 검증 실패 → 1회 재요청", async () => {
  const bad = mockOutline("x");
  bad.beats = bad.beats.filter((b) => b.kind !== "misconception");
  assert.match(validateOutline(bad) ?? "", /beat_missing:misconception/);
  const swapped = mockOutline("x");
  [swapped.beats[0], swapped.beats[1]] = [swapped.beats[1], swapped.beats[0]];
  assert.match(validateOutline(swapped) ?? "", /beat_order/);

  // 어댑터 수준 재요청: parse.ts withRepair (gemini 어댑터, 가짜 post)
  const { createGeminiText } = await import("./adapters/gemini.ts");
  const bodies: unknown[] = [];
  const answers = [bad, mockOutline("x")];
  const g = createGeminiText({ apiKey: "test-key-0000", model: "gemini-test", post: async (_u, _h, body) => {
    bodies.push(body);
    return { candidates: [{ content: { parts: [{ text: JSON.stringify(answers[bodies.length - 1]) }] } }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } };
  } });
  const { outlineRequest } = await import("./prompt.ts");
  const out = await g.generate(outlineRequest(buildBundle(rawConcept()).bundle), validateOutline);
  assert.equal(bodies.length, 2);
  assert.equal(out.error, undefined);
  assert.equal(out.attempt, 2);
  assert.match(JSON.stringify(bodies[1]), /이전 응답 오류/);
});

test("T6 검증 모델이 error 를 보고하면 수정 1회 → 재검증, 남으면 verify_failed(human_review)", async () => {
  const issue = { panelId: "e1p05", severity: "error", type: "math_error", detail: "극한값 오류" };
  // (a) 수정 후 통과
  const revised = mockStoryboard("함수의 극한");
  revised.episodes[0].panels[4].bubbles[0].text = "고친 대사";
  const w1 = fakeText("gemini", (r) => (r.stage === "revise" ? { json: revised } : {}));
  const v1 = fakeText("claude", (_r, n) => (n === 0 ? { json: { verdict: "fix", issues: [issue] } } : {}));
  const r1 = await runScriptStage(ctxOf(memoryStore(), w1, v1), rawConcept());
  assert.deepEqual(w1.stages, ["outline", "script", "revise"]);
  assert.equal(v1.count, 2);
  assert.equal(r1.status, "script_review");
  // (b) 수정 후에도 error
  const w2 = fakeText("gemini");
  const v2 = fakeText("claude", () => ({ json: { verdict: "fix", issues: [issue] } }));
  const store = memoryStore();
  const r2 = await runScriptStage(ctxOf(store, w2, v2), rawConcept());
  assert.deepEqual(w2.stages, ["outline", "script", "revise"]); // 수정은 1회만
  assert.equal(r2.status, "verify_failed");
  assert.ok(r2.reasons.includes("human_review"));
  assert.equal(store.scripts.length, 1);
});

test("T7 잘못된 LaTeX 는 코드 검사 error", () => {
  assert.equal(checkLatex("\\lim_{x \\to 2} f(x)"), null);
  assert.ok(checkLatex("\\frac{1}{"));
  const sb = mockStoryboard("t", 1);
  sb.episodes[0].panels[4].formulas = [{ latex: "\\frac{1}{", x: 0.5, y: 0.5 }];
  sb.episodes[0].panels[5].bubbles[0].text = "식은 $\\sqrt{$ 야";
  const issues = codeCheck(sb);
  assert.ok(issues.some((i) => i.panelId === "e1p05" && i.severity === "error" && /LaTeX/.test(i.detail)));
  assert.ok(issues.some((i) => i.panelId === "e1p06" && /대사 수식/.test(i.detail)));
  assert.equal(asciiToLatex("`lim_(x->2) f(x)`"), "\\lim_{x \\to 2} f(x)");
  assert.equal(asciiToLatex("sqrt(x+1)/2"), "\\frac{\\sqrt{x+1}}{2}");
});

test("T8 imagePrompt 에 $...$ 가 있으면 코드 검사 실패", () => {
  const sb = mockStoryboard("t", 1);
  assert.deepEqual(codeCheck(sb), []);
  sb.episodes[0].panels[2].imagePrompt = "칠판에 $x^2$ 를 쓴다";
  sb.episodes[0].panels[3].imagePrompt = "칠판에 12, 34, 56 이 적혀 있다";
  const issues = codeCheck(sb);
  assert.ok(issues.some((i) => i.panelId === "e1p03" && /imagePrompt/.test(i.detail)));
  assert.ok(issues.some((i) => i.panelId === "e1p04" && /imagePrompt/.test(i.detail)));
});

test("코드 검사: 패널 수·말풍선 수·beat 순서·퀴즈 문제/답 분리", () => {
  const sb = mockStoryboard("t", 1);
  sb.episodes[0].panels = sb.episodes[0].panels.slice(0, 8);
  sb.episodes[0].panels[0].bubbles = Array(4).fill(sb.episodes[0].panels[0].bubbles[0]);
  const d = codeCheck(sb).map((i) => i.detail).join("\n");
  assert.match(d, /패널 수 8/);
  assert.match(d, /말풍선 4개/);
  assert.match(d, /beat_missing/);
});

test("T9 스크립트 미승인 상태에서 render 는 거부되고 이미지 호출 0회", async () => {
  const img = fakeImage();
  const ctx = ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { image: img });
  await runScriptStage(ctx, rawConcept());
  assert.equal((await ctx.store.getJob(101))?.status, "script_review");
  const r = await runRender(ctx, 101);
  assert.ok(r.refused);
  assert.equal(img.count, 0);
  const none = await runRender(ctx, 999);
  assert.ok(none.refused);
  assert.equal(img.count, 0);
});

test("T10 같은 입력으로 다시 실행하면 모델 호출 0회", async () => {
  const store = memoryStore();
  const w = fakeText("gemini");
  const v = fakeText("claude");
  const r1 = await runScriptStage(ctxOf(store, w, v), rawConcept());
  const calls = w.count + v.count;
  assert.ok(calls >= 3);
  const r2 = await runScriptStage(ctxOf(store, w, v), rawConcept());
  assert.equal(w.count + v.count, calls);
  assert.equal(r2.apiCalls, 0);
  assert.equal(r2.status, "script_review");
  assert.equal(store.scripts.length, 1);
  assert.equal(r1.scriptId, r2.scriptId);
  // 스크립트 저장소가 비어도 model_call 캐시로 호출 0회
  const store2 = memoryStore();
  store2.calls.push(...store.calls);
  const w2 = fakeText("gemini");
  const v2 = fakeText("claude");
  await runScriptStage(ctxOf(store2, w2, v2), rawConcept());
  assert.equal(w2.count + v2.count, 0);
  // 작성·검증 모델이 바뀌면(예: 모킹 → 실제) 이전 스크립트를 재사용하지 않는다
  const w3 = fakeText("claude");
  const v3 = fakeText("gemini");
  const r3 = await runScriptStage(ctxOf(store, w3, v3), rawConcept());
  assert.ok(w3.count > 0);
  assert.equal(store.scripts.length, 2);
  assert.notEqual(r3.scriptId, r1.scriptId);
});

test("T11 스크립트를 고치면 이전 패널은 stale, 새 버전이 생긴다(이전 버전 보존)", async () => {
  const img = fakeImage();
  const ctx = ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { image: img });
  await toApproved(ctx);
  await runRender(ctx, 101);
  const store = ctx.store as ReturnType<typeof memoryStore>;
  assert.ok(store.assets.length > 0 && store.assets.every((a) => !a.stale));
  const sb = structuredClone(store.scripts[0].storyboard) as Storyboard;
  sb.episodes[0].panels[0].bubbles[0].text = "고친 대사";
  const { script } = await editScript(store, 101, sb, "tester@x", "대사 수정");
  assert.equal(script.version, 2);
  assert.ok(script.manualEdit);
  assert.equal(store.scripts.length, 2);
  assert.ok(store.assets.every((a) => a.stale));
  assert.equal((await store.getJob(101))?.status, "script_review");
  // 사람이 고친 스크립트는 재실행이 덮어쓰지 않는다
  const r = await runScriptStage(ctx, rawConcept({ achievements: ["바뀐 입력"] }));
  assert.ok(r.skippedLocked);
  assert.equal(store.scripts.length, 2);
});

test("T12 이미지에 글자가 검출되면 재생성 최대 2회 → 사람 확인", async () => {
  const img = fakeImage();
  const ctx = ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { image: img, detectText: { provider: "mock", model: "d", promptVersion: "v", detect: async () => ({ hasText: true, confidence: 0.9, items: [{ text: "x²", kind: "math" }], provider: "mock", model: "d", latencyMs: 0 }) } });
  await toApproved(ctx);
  const r = await runRender(ctx, 101);
  const panels = 14;
  assert.equal(img.count, panels * 3); // 최초 1 + 재생성 2
  assert.equal(r.textFlagged.length, panels);
  assert.ok(r.reasons.includes("text_in_image") && r.reasons.includes("human_review"));
  assert.equal(r.status, "script_approved");
});

test("T13 일부 패널이 실패하면 성공분은 보존하고 실패분만 재시도한다", async () => {
  let failing = true;
  const img = fakeImage((r) => (failing && (r.panelId === "e1p03" || r.panelId === "e1p07") ? { png: null, error: "HTTP 500" } : {}));
  const ctx = ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { image: img });
  await toApproved(ctx);
  const r1 = await runRender(ctx, 101);
  assert.deepEqual(r1.failedPanels.map((f) => f.panelId), ["e1p03", "e1p07"]);
  assert.equal(r1.rendered.length, 12);
  assert.equal(r1.status, "script_approved");
  failing = false;
  const before = img.count;
  const r2 = await runRender(ctx, 101);
  assert.equal(img.count - before, 2);
  assert.deepEqual(r2.rendered, ["e1p03", "e1p07"]);
  assert.equal(r2.reused.length, 12);
  assert.equal(r2.status, "rendered");
});

test("이미지 안전 필터 거부: 프롬프트 완화 1회", async () => {
  const img = fakeImage((r) => (r.panelId === "e1p01" && !/안전한/.test(r.prompt) ? { png: null, error: "safety_block" } : {}));
  const ctx = ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { image: img });
  await toApproved(ctx);
  const r = await runRender(ctx, 101);
  assert.equal(img.byPanel.get("e1p01"), 2);
  assert.equal(r.status, "rendered");
});

test("T14 말풍선이 넘치거나 겹치면 합성 QA 경고", () => {
  const sb = mockStoryboard("t", 1);
  const p = sb.episodes[0].panels[0];
  p.bubbles = [
    { speaker: "seoyeon", text: "아주 긴 대사 ".repeat(40), kind: "speech" },
    { speaker: "minjun", text: "겹치는 말풍선", kind: "speech" },
  ];
  p.reservedAreas = [{ for: "bubble", x: 0.05, y: 0.7, w: 0.5, h: 0.2 }, { for: "bubble", x: 0.2, y: 0.75, w: 0.5, h: 0.1 }];
  const l = layoutStoryboard(sb);
  assert.ok(l.qa.some((q) => q.panelId === p.id && q.code === "bubble_overflow"));
  assert.ok(l.qa.some((q) => q.panelId === p.id && q.code === "bubble_overlap"));
  assert.ok(l.panels[0].bubbles[0].fontSize >= LAYOUT.minFont);
});

test("T15 세그먼트는 패널 중간에서 자르지 않고 폭은 800", () => {
  const sb = mockStoryboard("t", 1);
  const l = layoutStoryboard(sb);
  assert.equal(l.width, 800);
  assert.ok(l.segments.length > 1);
  for (const s of l.segments) assert.ok(s.height <= LAYOUT.segmentMax, `seg ${s.no} ${s.height}`);
  for (const p of l.panels) {
    assert.equal(p.width, 800);
    const s = l.segments.find((x) => x.panelIds.includes(p.panelId))!;
    assert.ok(p.top >= s.top && p.top + p.height <= s.top + s.height);
  }
  assert.ok(!l.qa.some((q) => q.code === "segment_cut" || q.code === "width"));
  // 퀴즈 답 패널 앞은 400px
  const ans = l.panels.find((p) => p.panelId === "e1p14")!;
  const prev = l.panels.find((p) => p.panelId === "e1p13")!;
  assert.equal(ans.top - (prev.top + prev.height), LAYOUT.quizAnswerGap);
});

test("T16 새 버전을 게시하면 기존 활성은 비활성, 새 행이 활성", async () => {
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage() });
  const publishOnce = async () => {
    await toApproved(ctx);
    await runRender(ctx, 101);
    const c = await runCompose(ctx, 101);
    assert.equal(c.status, "qa_review");
    // 게시 승인 게이트 없이는 게시 거부
    assert.ok((await runPublish(ctx, 101, "a")).refused);
    await reviewPublish(store, 101, "approve", "tester@x");
    return runPublish(ctx, 101, "tester@x");
  };
  const p1 = await publishOnce();
  assert.equal(p1.status, "published");
  // 새 버전: 스크립트 수정 → 재승인 → 재게시
  const job = (await store.getJob(101))!;
  job.status = "script_review";
  await store.saveJob(job);
  const sb = structuredClone(store.scripts[0].storyboard) as Storyboard;
  sb.episodes[0].panels[1].bubbles[0].text = "v2";
  await editScript(store, 101, sb, "tester@x");
  await reviewScript(store, 101, "approve", "tester@x");
  await runRender(ctx, 101);
  await runCompose(ctx, 101);
  await reviewPublish(store, 101, "approve", "tester@x");
  const p2 = await runPublish(ctx, 101, "tester@x");
  assert.equal(store.webtoons.length, 2);
  assert.deepEqual(store.webtoons.map((w) => [w.version, w.isActive]), [[1, false], [2, true]]);
  assert.equal(store.webtoons[0].supersededBy, p2.webtoon!.id);
  assert.equal(store.reviews.filter((r) => r.gate === "publish").length, 2);
});

test("T18 기본 실행(메모리 저장소 없이 bundleOnly): DB 쓰기 0, 모델 호출 0", async () => {
  // CLI 기본(dry-run)은 묶음·프롬프트만 만든다: 러너를 bundleOnly 로, 저장소는 메모리
  const w = fakeText("gemini");
  const v = fakeText("claude");
  const store = memoryStore();
  const r = await runScriptStage(ctxOf(store, w, v), rawConcept(), { bundleOnly: true });
  assert.equal(r.status, "bundled");
  assert.equal(w.count + v.count, 0);
  assert.equal(store.calls.length, 0);
  assert.equal(store.scripts.length, 0);
  // 스크립트가 있는 개념에 dry-run 을 다시 돌려도 검토 상태를 되돌리지 않는다
  await runScriptStage(ctxOf(store), rawConcept());
  const again = await runScriptStage(ctxOf(store), rawConcept(), { bundleOnly: true });
  assert.equal(again.status, "script_review");
});

test("T19 로그·리포트·model_call 에 키·인증 헤더가 남지 않는다", async () => {
  const env = { ANTHROPIC_API_KEY: SECRET, OPENAI_API_KEY: "sk-openai-FAKE-999999", S3_SECRET_ACCESS_KEY: "s3secretFAKE12345" };
  const secrets = Object.values(env);
  const masked = maskSecrets(`Authorization: Bearer ${SECRET} x-goog-api-key: AIzaFAKE123456 ?key=AIzaFAKE123456 ${env.OPENAI_API_KEY} ${env.S3_SECRET_ACCESS_KEY}`, secrets);
  for (const s of [...secrets, "AIzaFAKE123456"]) assert.ok(!masked.includes(s), s);
  // 모델 원응답·오류에 키가 섞여 들어와도 model_call 에는 마스킹돼 저장된다
  const prev = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = SECRET;
  try {
    const store = memoryStore();
    const w = fakeText("gemini", (r) => (r.stage === "outline" ? { raw: { echo: `key=${SECRET}`, headers: { authorization: `Bearer ${SECRET}` } } } : {}));
    const v = fakeText("claude", () => ({ error: `HTTP 401: invalid x-api-key ${SECRET}` }));
    await runScriptStage(ctxOf(store, w, v), rawConcept());
    const dump = JSON.stringify(store.calls);
    assert.ok(!dump.includes(SECRET));
    assert.ok(store.calls.some((c) => c.error?.includes("HTTP 401")));
    assert.ok(!JSON.stringify(maskJson({ a: SECRET })).includes(SECRET));
  } finally {
    if (prev == null) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = prev;
  }
});

test("T20 모든 패널에 alt text·텍스트 레이어가 있다", async () => {
  const sb = mockStoryboard("t", 1);
  assert.ok(sb.episodes[0].panels.every((p) => p.altText.trim()));
  const l = layoutStoryboard(sb);
  assert.deepEqual(textLayerCovers(sb, l), []);
  assert.equal(l.panels.length, 14);
  sb.episodes[0].panels[0].altText = "";
  assert.ok(codeCheck(sb).some((i) => i.panelId === "e1p01" && /altText/.test(i.detail)));
  // 게시 행에도 패널별 alt text·텍스트 레이어
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage() });
  await toApproved(ctx);
  await runRender(ctx, 101);
  await runCompose(ctx, 101);
  await reviewPublish(store, 101, "approve", "t");
  const p = await runPublish(ctx, 101, "t");
  assert.equal(Object.keys(p.webtoon!.altTexts).length, 14);
  assert.equal((p.webtoon!.textLayer as unknown[]).length, 14);
});

test("사람 게이트: 검토 단계가 아니면 승인 거부, 반려는 rejected", async () => {
  const store = memoryStore();
  await assert.rejects(reviewScript(store, 101, "approve", "x"), /검토할 스크립트가 없습니다/);
  await runScriptStage(ctxOf(store), rawConcept());
  await reviewScript(store, 101, "reject", "x", "수학 오류");
  assert.equal((await store.getJob(101))?.status, "rejected");
  await assert.rejects(reviewScript(store, 101, "approve", "x"), /검토 단계가 아닙니다/);
  await assert.rejects(reviewPublish(store, 101, "approve", "x"), /게시 검토 단계가 아닙니다/);
});

test("키가 없으면 not_configured 로 error, 다른 공급자로 바꾸지 않는다", async () => {
  const { createGeminiText } = await import("./adapters/gemini.ts");
  let posted = 0;
  const g = createGeminiText({ apiKey: "", post: async () => (posted++, {}) });
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const v = fakeText("claude");
    const store = memoryStore();
    const r = await runScriptStage(ctxOf(store, g, v), rawConcept());
    assert.equal(r.status, "error");
    assert.ok(r.reasons.includes("model_failed"));
    assert.equal(posted, 0);
    assert.equal(v.count, 0);
    assert.equal(store.calls[0].error, "not_configured");
  } finally {
    if (prev != null) process.env.GEMINI_API_KEY = prev;
  }
});

test("예산을 넘기면 paused", async () => {
  const r = await runScriptStage(ctxOf(memoryStore(), fakeText("gemini"), fakeText("claude"), { budgetUsd: 0.001 }), rawConcept());
  assert.equal(r.status, "paused");
  assert.ok(r.reasons.includes("budget"));
});

test("렌더 예산: 예산에 닿으면 남은 패널은 그리지 않고 budget 사유, 다시 실행하면 이어서 그린다", async () => {
  const img = fakeImage(); // 장당 입력 10 · 출력 1000 토큰 → gemini 단가로 $0.01002
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, budgetUsd: 0.05, spentUsd: 0 });
  await toApproved(ctx);
  const r1 = await runRender(ctx, 101);
  assert.equal(r1.rendered.length, 5);
  assert.equal(r1.budgetStopped!.length, 9);
  assert.ok(r1.reasons.includes("budget"));
  assert.equal(r1.status, "script_approved");
  const r2 = await runRender({ ...ctx, budgetUsd: null }, 101);
  assert.equal(r2.reused.length, 5);
  assert.equal(r2.rendered.length, 9);
  assert.equal(r2.status, "rendered");
});

test("원고 스크립트: 프롬프트 반영·버전 +ms·캐시·잠금", async () => {
  const store = memoryStore();
  const reqs: { stage: string; user: string; system: string; promptVersion: string }[] = [];
  const w = fakeText("gemini", (r) => (reqs.push(r), {}));
  const v = fakeText("claude");
  await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고X" });
  const o = reqs.find((r) => r.stage === "outline")!;
  const s = reqs.find((r) => r.stage === "script")!;
  assert.ok(o.user.includes("원고X") && s.user.includes("원고X"));
  assert.ok(o.promptVersion.endsWith("+ms") && s.promptVersion.endsWith("+ms"));
  assert.equal(store.scripts.length, 1);
  await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고Y" });
  assert.equal(store.scripts.length, 2);
  const n = w.count + v.count;
  await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고Y" });
  assert.equal(w.count + v.count, n);
  assert.equal(store.scripts.length, 2);
});

test("원고 없으면 요청이 기존과 같다, bundleOnly 는 호출 0회, manualEdit·잠금", async () => {
  const reqs: { user: string; system: string; promptVersion: string }[] = [];
  const store = memoryStore();
  const w = fakeText("gemini", (r) => (reqs.push(r), {}));
  await runScriptStage(ctxOf(store, w), rawConcept());
  assert.ok(reqs.every((r) => !r.user.includes("원고 스크립트") && !r.promptVersion.endsWith("+ms") && !r.system.includes("원고 스크립트")));
  // manualEdit 이어도 원고가 있으면 새 스크립트
  const sb = structuredClone(store.scripts[0].storyboard) as Storyboard;
  await editScript(store, 101, sb, "t@x");
  const before = store.scripts.length;
  await runScriptStage(ctxOf(store, w), rawConcept(), { manuscript: "새 원고" });
  assert.equal(store.scripts.length, before + 1);
  // 승인 이후 잠금
  await reviewScript(store, 101, "approve", "t@x");
  const r = await runScriptStage(ctxOf(store, w), rawConcept(), { manuscript: "또 다른" });
  assert.ok(r.skippedLocked);
  // bundleOnly
  const w2 = fakeText("gemini");
  await runScriptStage(ctxOf(memoryStore(), w2), rawConcept(), { bundleOnly: true, manuscript: "x" });
  assert.equal(w2.count, 0);
});

test("원고 저장: 원고로 만든 스크립트에만 manuscript 가 남고 editScript 가 이어받는다", async () => {
  const store = memoryStore();
  await runScriptStage(ctxOf(store, fakeText("gemini"), fakeText("claude")), rawConcept(), { manuscript: "원고 원문\n둘째 줄" });
  assert.equal(store.scripts[0].manuscript, "원고 원문\n둘째 줄");
  const r = await editScript(store, 101, structuredClone(store.scripts[0].storyboard) as Storyboard, "t@x");
  assert.equal(r.script.manuscript, "원고 원문\n둘째 줄");
  const s2 = memoryStore();
  await runScriptStage(ctxOf(s2), rawConcept());
  assert.equal(s2.scripts[0].manuscript, null);
  const s3 = memoryStore();
  await runScriptStage(ctxOf(s3), rawConcept(), { bundleOnly: true, manuscript: "x" });
  assert.equal(s3.scripts.length, 0);
});

test("force(원고 작성 재작업): 같은 원고도 모델을 다시 부르고 버전 +1, force 없으면 0회", async () => {
  const store = memoryStore();
  const w = fakeText("gemini");
  const v = fakeText("claude");
  await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고Z" });
  const n = w.count + v.count;
  await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고Z" });
  assert.equal(w.count + v.count, n);
  assert.equal(store.scripts.length, 1);
  const r = await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: "원고Z", force: true });
  assert.ok(r.apiCalls >= 1);
  assert.equal(store.scripts.length, 2);
});

test("force: 승인 잠금을 풀고 새 스크립트, 원고 없으면 잠금 유지, bundleOnly 는 호출 0회", async () => {
  const store = memoryStore();
  const w = fakeText("gemini");
  await runScriptStage(ctxOf(store, w), rawConcept());
  await reviewScript(store, 101, "approve", "t@x");
  const locked = await runScriptStage(ctxOf(store, w), rawConcept(), { force: true });
  assert.ok(locked.skippedLocked);
  const before = store.scripts.length;
  const r = await runScriptStage(ctxOf(store, w), rawConcept(), { manuscript: "다시", force: true });
  assert.ok(!r.skippedLocked);
  assert.equal(store.scripts.length, before + 1);
  assert.ok(r.status === "script_review" || r.status === "verify_failed");
  const w2 = fakeText("gemini");
  const b = await runScriptStage(ctxOf(memoryStore(), w2), rawConcept(), { bundleOnly: true, force: true, manuscript: "x" });
  assert.equal(w2.count, 0);
  assert.equal(b.apiCalls, 0);
});

test("게시 행의 bible_version: 합성이 기록한 바이블 버전(매니페스트)을 게시가 그대로 옮긴다", async () => {
  const store = memoryStore();
  const storage = memoryStorage();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: fakeImage(), storage });
  await toApproved(ctx);
  await runRender(ctx, 101);
  // 합성·게시는 시트 바이트 없이 승인된 바이블 버전만 안다(CLI·웹 합성)
  const c = await runCompose({ ...ctx, image: null, bibleVersion: 2 }, 101);
  assert.equal(c.manifest!.bibleVersion, 2);
  await reviewPublish(store, 101, "approve", "tester@x");
  const p = await runPublish({ ...ctx, image: null }, 101, "tester@x"); // 게시 쪽 ctx 에는 바이블 정보가 없다
  assert.equal(p.webtoon!.bibleVersion, 2);
});

test("원고 템플릿: 순서·열거 원고는 템플릿 beat 로 스크립트를 만들고, editScript 도 템플릿으로 검사한다", async () => {
  const { buildManuscript } = await import("./manuscript.ts");
  const { createMockText } = await import("./adapters/mock.ts");
  const cs = [{ title: "A", statement: "a" }, { title: "B", statement: "b" }, { title: "C", statement: "c" }];
  const steps = buildManuscript("steps", cs);
  const store = memoryStore();
  const w = fakeText("gemini");
  const r = await runScriptStage(ctxOf(store, w), rawConcept(), { manuscript: steps });
  assert.equal(r.status, "script_review");
  const s = store.scripts[0];
  assert.deepEqual(s.outline!.beats.map((b) => `${b.kind}${b.index ?? ""}`), ["situation", "overview", "step1", "step2", "step3", "recap"]);
  assert.ok(s.storyboard.episodes[0].panels.length >= 12);
  assert.deepEqual(s.verification!.issues, []);
  // step 2 패널을 모두 빼면 beat 오류
  const sb = structuredClone(s.storyboard);
  sb.episodes[0].panels = sb.episodes[0].panels.filter((p) => !(p.beat === "step" && p.index === 2));
  const e = await editScript(store, 101, sb, "tester@x");
  assert.ok(e.issues.some((i) => /beat_index/.test(i.detail)));
  // 열거, dev 모킹 어댑터
  const store2 = memoryStore();
  const m = createMockText();
  const r2 = await runScriptStage(ctxOf(store2, m, m), rawConcept(), { manuscript: buildManuscript("list", cs.slice(0, 2)) });
  assert.equal(r2.status, "script_review");
  assert.deepEqual(store2.scripts[0].outline!.beats.map((b) => b.kind), ["overview", "item", "item", "recap"]);
});
