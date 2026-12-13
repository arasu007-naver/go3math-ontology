import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { buildDetectBody, createGeminiDetector, createMockDetector, DETECT_PROMPT, toDetection } from "./adapters/detect.ts";
import { DEFAULT_BIBLE } from "./bible.ts";
import { memoryBibleStore, runBible } from "./bibleRunner.ts";
import { visionImage } from "./raster.ts";
import { reviewScript, runRender, runScriptStage } from "./runner.ts";
import { memoryStorage } from "./server/s3.ts";
import { textDetector } from "./server/models.ts";
import { checkText, detectHash } from "./textCheck.ts";
import { ctxOf, fakeImage, fakeText, memoryStore, rawConcept, TINY_PNG } from "./testkit.ts";
import type { TextDetection, TextDetector } from "./types.ts";

// 이미지 안 글자 검출. HTTP·모델은 가짜(유료 호출 0).
const reply = (json: unknown, usage = { promptTokenCount: 300, candidatesTokenCount: 20 }) => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(json) }] } }], usageMetadata: usage, modelVersion: "gemini-test" });
const noSleep = async () => {};

function scripted(answers: ((n: number) => Partial<TextDetection>)): TextDetector & { calls: number } {
  const d = {
    provider: "gemini" as const, model: "det", promptVersion: "v1", calls: 0,
    async detect(): Promise<TextDetection> {
      const n = d.calls++;
      return { hasText: false, confidence: 0.9, items: [], provider: "gemini", model: "det", latencyMs: 1, usage: { inputTokens: 300, outputTokens: 20 }, ...answers(n) };
    },
  };
  return d;
}
const hit = (text = "A"): Partial<TextDetection> => ({ hasText: true, items: [{ text, kind: "letters" }] });

test("검출 요청: 그림 + 판정 지시 + JSON 스키마, 키는 헤더로만", async () => {
  const body = buildDetectBody({ mimeType: "image/jpeg", data: new Uint8Array([1, 2, 3]) }) as { contents: { parts: Record<string, unknown>[] }[]; generationConfig: Record<string, unknown> };
  const parts = body.contents[0].parts;
  assert.deepEqual(parts[0], { inlineData: { mimeType: "image/jpeg", data: "AQID" } });
  assert.equal(parts[1].text, DETECT_PROMPT);
  assert.equal(body.generationConfig.responseMimeType, "application/json");
  assert.match(JSON.stringify(body.generationConfig.responseSchema), /"has_text":\{"type":"BOOLEAN"\}/);
  let seen: { url: string; headers: Record<string, string>; body: unknown } | null = null;
  const d = createGeminiDetector({ apiKey: "AIzaTEST", model: "gemini-test", sleep: noSleep, post: async (url, headers, b) => ((seen = { url, headers, body: b }), reply({ has_text: true, confidence: 0.8, items: [{ text: "x=2", kind: "math" }] })) });
  const r = await d.detect(TINY_PNG);
  assert.equal(r.hasText, true);
  assert.deepEqual(r.items, [{ text: "x=2", kind: "math" }]);
  assert.equal(r.usage?.inputTokens, 300);
  assert.match(seen!.url, /models\/gemini-test:generateContent$/);
  assert.equal(seen!.headers["x-goog-api-key"], "AIzaTEST");
  assert.ok(!JSON.stringify(seen!.body).includes("AIzaTEST"));
});

test("판정 규칙: 확신도 기준 미만은 글자 없음, 항목이 있으면 글자 있음, 형식 오류·키 없음·HTTP 오류는 error", async () => {
  const base = { provider: "gemini", model: "m", latencyMs: 0 };
  assert.equal(toDetection({ has_text: true, confidence: 0.3, items: [] }, base, 0.5).hasText, false);
  assert.equal(toDetection({ has_text: false, confidence: 0.7, items: [{ text: "?", kind: "nonsense" }] }, base, 0.5).hasText, true);
  assert.equal(toDetection({ has_text: false, confidence: 0.7, items: [{ text: "?", kind: "nonsense" }] }, base, 0.5).items[0].kind, "other");
  assert.equal(toDetection({ has_text: "yes" }, base).error, "schema");
  const saved = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  assert.equal((await createGeminiDetector({ post: async () => assert.fail("호출하면 안 됨") }).detect(TINY_PNG)).error, "not_configured");
  if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
  const bad = createGeminiDetector({ apiKey: "k", sleep: noSleep, post: async () => ({ candidates: [{ content: { parts: [{ text: "{oops" }] } }] }) });
  assert.equal((await bad.detect(TINY_PNG)).error, "invalid_json");
  const down = createGeminiDetector({ apiKey: "k", sleep: noSleep, post: async () => { throw Object.assign(new Error("HTTP 400 bad"), { status: 400 }); } });
  const e = await down.detect(TINY_PNG);
  assert.ok(e.error && !e.hasText);
});

test("검출용 축소본: 긴 변 1,536px JPEG, 작은 그림은 키우지 않는다", async () => {
  const big = new Uint8Array(await sharp({ create: { width: 3072, height: 2048, channels: 3, background: "#ffffff" } }).png().toBuffer());
  const v = await visionImage(big);
  assert.equal(v.mimeType, "image/jpeg");
  const m = await sharp(v.data).metadata();
  assert.deepEqual([m.width, m.height, m.format], [1536, 1024, "jpeg"]);
  assert.equal((await sharp((await visionImage(TINY_PNG)).data).metadata()).width, 1);
});

test("검출 기록: qa_vision 호출로 남기고, 같은 그림은 기록을 다시 써 호출 0", async () => {
  const store = memoryStore();
  const d = scripted(() => hit("가"));
  const ctx = { detectText: d, jobRunId: "j", pricing: ctxOf().pricing, store };
  const a = await checkText(ctx, { conceptId: 101, panelId: "e1p01" }, TINY_PNG, 1);
  const b = await checkText(ctx, { conceptId: 101, panelId: "e1p01" }, TINY_PNG, 2);
  assert.equal(d.calls, 1);
  assert.ok(a && !a.cached && a.costUsd > 0 && b?.cached && b.detection.hasText);
  const c = store.calls[0];
  assert.equal(c.stage, "qa_vision");
  assert.equal(c.inputHash, detectHash(TINY_PNG, d));
  assert.equal((c.output as TextDetection).items[0].text, "가");
  assert.equal(await checkText({ ...ctx, detectText: null }, { conceptId: 1, panelId: "x" }, TINY_PNG, 1), null);
});

test("렌더: 글자가 있으면 재생성하고, 다음 그림이 깨끗하면 통과", async () => {
  let n = 0;
  const img = fakeImage(() => ({ png: new Uint8Array([137, 80, n & 255, n++ >> 8]) })); // 호출마다 다른 그림
  const d = scripted((k) => (k === 0 ? hit("SALE") : {})); // 첫 판정만 글자 있음
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, detectText: d });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  const r = await runRender(ctx, 101);
  assert.equal(r.status, "rendered");
  assert.equal(r.imageCalls, 15); // 14컷 + 첫 컷 재생성 1
  assert.equal(r.detectCalls, 15);
  assert.equal(r.textFlagged.length, 0);
  assert.equal(store.calls.filter((c) => c.stage === "qa_vision").length, 15);
});

test("렌더: 3번 모두 글자면 그 컷은 실패·사람 확인, 검출기 오류면 그림은 두고 human_review", async () => {
  const img = fakeImage((_r, k) => ({ png: new Uint8Array([137, 80, k & 255, k >> 8]) }));
  const d = scripted((k) => (k < 3 ? hit("3") : k === 3 ? { error: "HTTP 503" } : {}));
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, detectText: d });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  const r = await runRender(ctx, 101);
  assert.deepEqual(r.textFlagged, ["e1p01"]);
  assert.match(r.failedPanels[0].error, /^text_in_image: letters「3」/);
  assert.deepEqual(r.detectFailed, [{ panelId: "e1p02", error: "HTTP 503" }]);
  assert.ok(store.assets.some((a) => a.panelId === "e1p02")); // 판정 못 한 그림은 보존
  assert.ok(r.reasons.includes("text_in_image") && r.reasons.includes("human_review"));
  assert.equal(r.status, "script_approved"); // 실패 컷이 있으면 rendered 로 넘어가지 않는다
});

test("바이블 시트에도 같은 검사: 글자면 다시 그리고, 판정 못 하면 needsReview", async () => {
  const d = scripted((k) => (k === 0 ? hit("이름") : k === 1 ? { error: "schema" } : {}));
  const store = memoryBibleStore();
  const img = fakeImage((_r, k) => ({ png: new Uint8Array([137, 80, k & 255, k >> 8]) }));
  const r = await runBible({ jobRunId: "b", env: "dev", store, image: img, storage: memoryStorage(), detectText: d, pricing: ctxOf().pricing }, DEFAULT_BIBLE);
  assert.equal(r.failed.length, 0);
  assert.deepEqual(r.needsReview, [{ key: "seoyeon:front", error: "schema" }]);
  assert.equal(img.count, 20); // 19장 + 첫 시트 재생성 1
  assert.ok(store.calls.some((c) => c.stage === "qa_vision" && c.panelId === "bible:seoyeon:front"));
});

test("어댑터 선택: 모킹이면 항상 글자 없음, off 면 끔, 기본은 Gemini 비전", async () => {
  assert.equal(textDetector({ C2W_MOCK_MODELS: "1" })!.provider, "mock");
  assert.equal((await createMockDetector().detect(TINY_PNG)).hasText, false);
  assert.equal(textDetector({ C2W_TEXT_DETECT: "off" }), null);
  assert.equal(textDetector({})!.provider, "gemini");
});
