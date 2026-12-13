import { test } from "node:test";
import assert from "node:assert/strict";
import { HttpError } from "../../server/selectors/common.ts";
import { buildOpenAIBody, createOpenAIImage, MAX_REFERENCES, openaiSize } from "./openaiImage.ts";
import { NO_TEXT } from "./image.ts";
import { imageModel } from "../server/models.ts";
import { defaultConfig } from "../server/store.ts";
import { imagePricingKey, reviewScript, runRender, runScriptStage } from "../runner.ts";
import { ctxOf, fakeText, memoryStore, rawConcept, TINY_PNG } from "../testkit.ts";
import type { ImageRequest } from "../types.ts";

// OpenAI GPT Image 어댑터. HTTP 는 가짜(유료 호출 0).
const PNG_B64 = Buffer.from(TINY_PNG).toString("base64");
const ok = { created: 1, model: "gpt-image-2.5-sunburst", data: [{ b64_json: PNG_B64 }], usage: { input_tokens: 1200, output_tokens: 4000, input_tokens_details: { image_tokens: 1000, text_tokens: 200 } } };
const req = (over: Partial<ImageRequest> = {}): ImageRequest => ({ panelId: "e1p01", prompt: "교실에서 질문하는 서연", aspect: "4:3", referenceHashes: [], ...over });
const noSleep = async () => {};
const sizeOf = (s: string) => s.split("x").map(Number);

test("크기: 비율 유지, 16의 배수, 1:3~3:1, 긴 변 ≤ 3840, 픽셀 655,360~8,294,400", () => {
  assert.equal(openaiSize("4:3", "2K"), "2048x1536");
  assert.equal(openaiSize("1:1", "1K"), "1024x1024");
  assert.equal(openaiSize("9:16", "2K"), "1152x2048");
  assert.equal(openaiSize("4:1", "2K"), "2048x688"); // 3:1 로 자름
  for (const a of ["1:1", "4:3", "3:4", "16:9", "9:16", "2:3", "3:2", "4:1", "1:8", "21:9", "bad"]) {
    for (const z of ["1K", "2K", "4K"]) {
      const [w, h] = sizeOf(openaiSize(a, z));
      assert.ok(w % 16 === 0 && h % 16 === 0, `${a} ${z}`);
      assert.ok(Math.max(w, h) <= 3840 && w * h >= 655360 && w * h <= 8294400, `${a} ${z} ${w}x${h}`);
      assert.ok(Math.max(w / h, h / w) <= 3, `${a} ${z} ${w}x${h}`);
    }
  }
});

test("요청: 참조 없으면 generations, 있으면 edits 에 base64 data URL(최대 16장), 글자 금지 문구", () => {
  const g = buildOpenAIBody(req(), "gpt-image-2.5-sunburst", "[화풍] 셀 채색");
  assert.equal(g.endpoint, "generations");
  assert.equal(g.body.model, "gpt-image-2.5-sunburst");
  assert.equal(g.body.output_format, "png");
  assert.equal(g.body.n, 1);
  assert.match(String(g.body.prompt), /^\[화풍\] 셀 채색\n교실에서/);
  assert.ok(String(g.body.prompt).endsWith(NO_TEXT));
  assert.equal(g.body.images, undefined);
  const refs = Array.from({ length: 20 }, (_, i) => ({ mimeType: "image/png", data: new Uint8Array([i]) }));
  const e = buildOpenAIBody(req({ references: refs }), "m");
  assert.equal(e.endpoint, "edits");
  const images = e.body.images as { image_url: string }[];
  assert.equal(images.length, MAX_REFERENCES);
  assert.equal(images[1].image_url, "data:image/png;base64,AQ==");
});

test("생성: b64_json → PNG, 사용량, 키는 Authorization 헤더로만", async () => {
  let seen: { url: string; headers: Record<string, string>; body: unknown } | null = null;
  const m = createOpenAIImage({ apiKey: "sk-test-1234567890", sleep: noSleep, post: async (url, headers, body) => ((seen = { url, headers, body }), ok) });
  const o = await m.generate(req());
  assert.deepEqual(o.png, TINY_PNG);
  assert.deepEqual(o.usage, { inputTokens: 1200, outputTokens: 4000 });
  assert.equal(m.provider, "openai");
  assert.equal(seen!.url, "https://api.openai.com/v1/images/generations");
  assert.equal(seen!.headers.Authorization, "Bearer sk-test-1234567890");
  assert.ok(!JSON.stringify(seen!.body).includes("sk-test"));
  const e = await createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async (url) => ((seen = { url, headers: {}, body: null }), ok) }).generate(req({ references: [{ mimeType: "image/png", data: TINY_PNG }] }));
  assert.ok(e.png);
  assert.equal(seen!.url, "https://api.openai.com/v1/images/edits");
});

test("오류: 키 없음 not_configured(호출 0), moderation_blocked → safety_block, 429 는 재시도, 키는 마스킹", async () => {
  const saved = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  assert.equal((await createOpenAIImage({ post: async () => assert.fail("호출하면 안 됨") }).generate(req())).error, "not_configured");
  if (saved !== undefined) process.env.OPENAI_API_KEY = saved;
  const blocked = createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async () => { throw new HttpError(400, null, "HTTP 400 moderation_blocked: {...}"); } });
  assert.equal((await blocked.generate(req())).error, "safety_block");
  let n = 0;
  const flaky = createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async () => { if (n++ < 2) throw new HttpError(429, null, "HTTP 429"); return ok; } });
  assert.ok((await flaky.generate(req())).png);
  assert.equal(n, 3);
  const leak = createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async () => { throw new HttpError(401, null, "HTTP 401: Incorrect API key provided: sk-proj-ABCDEFGHIJKLMNOP"); } });
  const err = (await leak.generate(req())).error!;
  assert.ok(!err.includes("ABCDEFGHIJ") && err.includes("sk-p****"));
  assert.equal((await createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async () => ({ data: [] }) }).generate(req())).error, "no_image");
});

test("공급자 선택·단가: C2W_IMAGE_PROVIDER=openai 면 OpenAI, 비용은 openai_image 단가", async () => {
  const m = imageModel({ C2W_IMAGE_PROVIDER: "openai", C2W_IMAGE_MODEL: "gpt-image-2.5-flare" });
  assert.deepEqual([m.provider, m.model], ["openai", "gpt-image-2.5-flare"]);
  assert.equal(imageModel({}).provider, "gemini");
  assert.throws(() => imageModel({ C2W_IMAGE_PROVIDER: "dalle" }), /gemini 또는 openai/);
  const pricing = defaultConfig().pricing;
  assert.equal(imagePricingKey("openai", pricing), "openai_image");
  assert.equal(imagePricingKey("gemini", pricing), "gemini_image");

  // 렌더 1회: 14컷 × (입력 1200 × $8 + 출력 4000 × $30)/1M
  const image = createOpenAIImage({ apiKey: "k", sleep: noSleep, post: async () => ok });
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image, pricing });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  const r = await runRender(ctx, 101);
  assert.equal(r.status, "rendered");
  const per = (1200 * 8 + 4000 * 30) / 1e6;
  assert.ok(Math.abs(r.costUsd - 14 * per) < 1e-9, String(r.costUsd));
  assert.ok(store.calls.filter((c) => c.stage === "image").every((c) => c.provider === "openai"));
});
