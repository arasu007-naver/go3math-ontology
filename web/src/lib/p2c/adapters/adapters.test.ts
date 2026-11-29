/* eslint-disable @typescript-eslint/no-explicit-any -- 테스트에서 요청 본문을 자유롭게 들여다본다 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { HttpError } from "../../server/selectors/common.ts";
import { createClaudeExtractor, type ClaudeMessage } from "./claude.ts";
import { createGeminiExtractor } from "./gemini.ts";
import { createJevAdapter } from "./jev.ts";
import { maskJson, maskSecrets, createLogger } from "../mask.ts";
import { processProblem } from "../runner.ts";
import { OPTIONS, cand, ctxOf, memoryStore, prepared } from "../testkit.ts";

const input = { problem: prepared(1).input, candidates: OPTIONS, promptVersion: "p2c-extract-v1" };
const noSleep = async () => {};
const gem = (obj: unknown) => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }], usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 50 } });
const FAKE_KEY = "sk-test-FAKEKEY-1234567890abcdef";

test("Gemini: 정상 응답, 요청 본문(후보 enum, temperature 0, 1~3개)", async () => {
  const sent: { url: string; headers: Record<string, string>; body: any }[] = [];
  const a = createGeminiExtractor({ apiKey: FAKE_KEY, model: "gemini-x", post: async (url, headers, body) => (sent.push({ url, headers, body: body as any }), gem({ concepts: [{ id: "203", prob: 0.9, evidenceSteps: ["S1", "x"] }] })) });
  const o = await a.extract(input);
  assert.equal(o.error, undefined);
  assert.deepEqual(o.concepts, [{ id: "203", prob: 0.9, evidenceSteps: ["S1"] }]);
  const b = sent[0].body;
  assert.equal(b.generationConfig.temperature, 0);
  assert.equal(b.generationConfig.responseSchema.properties.concepts.maxItems, 3);
  assert.deepEqual(b.generationConfig.responseSchema.properties.concepts.items.properties.id.enum, OPTIONS.map((x) => x.id));
  assert.equal(o.usage?.inputTokens, 900);
});

test("Gemini: 429 는 재시도, 5회 넘으면 실패", async () => {
  let n = 0;
  const a = createGeminiExtractor({ apiKey: FAKE_KEY, sleep: noSleep, post: async () => (++n < 3 ? Promise.reject(new HttpError(429, 1, "HTTP 429")) : gem({ concepts: [{ id: "203", prob: 1, evidenceSteps: [] }] })) });
  assert.equal((await a.extract(input)).error, undefined);
  assert.equal(n, 3);
  let m = 0;
  const b = createGeminiExtractor({ apiKey: FAKE_KEY, sleep: noSleep, post: async () => (m++, Promise.reject(new HttpError(503, null, "HTTP 503"))) });
  assert.match((await b.extract(input)).error!, /HTTP 503/);
  assert.equal(m, 5);
});

test("Gemini: 스키마 위반·범위 밖 id → 오류 내용을 붙여 1회 재요청 → 다시 실패하면 실패", async () => {
  const bodies: any[] = [];
  const a = createGeminiExtractor({ apiKey: FAKE_KEY, post: async (_u, _h, body) => (bodies.push(body), gem({ concepts: [{ id: "777", prob: 1, evidenceSteps: [] }] })) });
  const o = await a.extract(input);
  assert.match(o.error!, /out_of_candidates:777/);
  assert.equal(bodies.length, 2);
  assert.match(JSON.stringify(bodies[1]), /이전 응답 오류/);
  assert.equal(o.attempt, 2);
  let k = 0;
  const b = createGeminiExtractor({ apiKey: FAKE_KEY, post: async () => (k++ === 0 ? gem({ concepts: [{ id: "1", prob: 1, evidenceSteps: [] }, { id: "2", prob: 1, evidenceSteps: [] }, { id: "3", prob: 1, evidenceSteps: [] }, { id: "4", prob: 1, evidenceSteps: [] }] }) : gem({ concepts: [{ id: "203", prob: 1, evidenceSteps: [] }] })) });
  assert.equal((await b.extract(input)).error, undefined);
});

test("미설정 → not_configured (호출 없음)", async () => {
  const saved = { g: process.env.GEMINI_API_KEY, j: process.env.JEV_API_KEY, k: process.env.JEV_KEY };
  delete process.env.GEMINI_API_KEY;
  delete process.env.JEV_API_KEY;
  delete process.env.JEV_KEY;
  try {
    let called = false;
    const g = createGeminiExtractor({ post: async () => ((called = true), {}) });
    assert.equal((await g.extract(input)).error, "not_configured");
    const j = createJevAdapter({ post: async () => ((called = true), {}) });
    assert.equal((await j.choose({ problem: input.problem, proposals: { A: { primary: OPTIONS[0], secondary: [] }, B: { primary: OPTIONS[1], secondary: [] } }, promptVersion: "v" })).error, "not_configured");
    assert.equal(called, false);
  } finally {
    if (saved.g) process.env.GEMINI_API_KEY = saved.g;
    if (saved.j) process.env.JEV_API_KEY = saved.j;
    if (saved.k) process.env.JEV_KEY = saved.k;
  }
});

test("Claude: 구조화 출력, 사용량(캐시 포함), cache_control 은 P2C_CLAUDE_CACHE=1 일 때만", async () => {
  const params: any[] = [];
  const msg: ClaudeMessage = {
    model: "claude-sonnet-5-5", stop_reason: "end_turn",
    content: [{ type: "text", text: JSON.stringify({ concepts: [{ id: "202", prob: 0.7, evidenceSteps: ["S2"], reason: "미분계수" }] }) }],
    usage: { input_tokens: 100, output_tokens: 80, cache_read_input_tokens: 900, cache_creation_input_tokens: 0 },
  };
  const a = createClaudeExtractor({ client: { messages: { create: async (p) => (params.push(p), msg) } } });
  const o = await a.extract(input);
  assert.deepEqual(o.concepts.map((c) => c.id), ["202"]);
  assert.equal(o.usage?.inputTokens, 1000);
  assert.equal(o.usage?.cachedInputTokens, 900);
  assert.equal(params[0].messages[0].content[0].cache_control, undefined);
  process.env.P2C_CLAUDE_CACHE = "1";
  try {
    await a.extract(input);
    assert.equal(params[1].messages[0].content[0].cache_control.type, "ephemeral");
  } finally {
    delete process.env.P2C_CLAUDE_CACHE;
  }
  assert.equal(params[0].output_config.format.type, "json_schema");
  // Claude 스키마에는 후보 enum 이 없어 문제마다 같다(문법 컴파일 한도)
  assert.equal(params[0].output_config.format.schema.properties.concepts.items.properties.id.enum, undefined);
  assert.equal(params[0].temperature, undefined);
});

test("Claude: max_tokens 로 잘린 응답은 1회 재요청", async () => {
  let n = 0;
  const a = createClaudeExtractor({
    client: { messages: { create: async () => (n++ === 0 ? { stop_reason: "max_tokens", content: [{ type: "text", text: '{"concepts":[' }] } : { stop_reason: "end_turn", content: [{ type: "text", text: '{"concepts":[{"id":"203","prob":1,"evidenceSteps":[]}]}' }] }) } },
  });
  const o = await a.extract(input);
  assert.equal(o.error, undefined);
  assert.equal(n, 2);
});

test("JEV: criteria A/B, 옵션 밖 choice 는 1회 재요청 → jev_invalid", async () => {
  const bodies: any[] = [];
  const proposals = { A: { primary: OPTIONS[3], secondary: [OPTIONS[2]] }, B: { primary: OPTIONS[4], secondary: [] } };
  const ok = createJevAdapter({ apiKey: FAKE_KEY, post: async (_u, h, b) => (bodies.push({ h, b }), { model: "jev-1.14.0", answers: { primary_concept: { choice: "B", confidence: 0.8, probabilities: { A: 0.2, B: 0.8 } } }, usage: { input_tokens: 700 } }) });
  const o = await ok.choose({ problem: input.problem, proposals, promptVersion: "p2c-jev-v1" });
  assert.equal(o.choice, "B");
  assert.equal(o.model, "jev-1.14.0");
  assert.deepEqual(Object.keys(bodies[0].b.questions.primary_concept.criteria), ["A", "B"]);
  assert.equal(bodies[0].b.questions.primary_concept.type, "choice");
  assert.match(bodies[0].b.questions.primary_concept.criteria.A, /주 개념: 개념203 \/ 보조: 개념202/);
  let n = 0;
  const bad = createJevAdapter({ apiKey: FAKE_KEY, post: async () => (n++, { answers: { primary_concept: { choice: "C", confidence: 0.9 } } }) });
  const o2 = await bad.choose({ problem: input.problem, proposals, promptVersion: "p2c-jev-v1" });
  assert.equal(o2.error, "jev_invalid");
  assert.equal(n, 2);
});

test("보안: 키는 로그·model_call 어디에도 남지 않는다", async () => {
  const secrets = [FAKE_KEY];
  assert.equal(maskSecrets(`Authorization: Bearer ${FAKE_KEY}`, secrets).includes(FAKE_KEY), false);
  assert.equal(maskSecrets(`{"x-goog-api-key":"AIzaSecretValue123"}`, []).includes("AIzaSecretValue123"), false);
  assert.equal(maskSecrets("https://x/y?key=AIzaSecretValue123&a=1", []).includes("AIzaSecretValue123"), false);
  assert.equal(maskSecrets("mysql://user:pa55word@host/db", []).includes("pa55word"), false);
  assert.match(maskSecrets(FAKE_KEY, secrets), /^sk-t\*\*\*\*$/);
  const lines: string[] = [];
  createLogger((l) => lines.push(l), true).error(`call failed Authorization: Bearer ${FAKE_KEY}`);
  assert.equal(lines.join("\n").includes(FAKE_KEY), false);

  // 응답에 키가 섞여 와도 raw_response 에는 마스킹돼 저장된다
  const prev = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = FAKE_KEY;
  try {
    const store = memoryStore();
    const g = createGeminiExtractor({ post: async () => ({ ...gem({ concepts: [{ id: "203", prob: 1, evidenceSteps: [] }] }), echo: FAKE_KEY }) });
    const c = createGeminiExtractor({ post: async () => Promise.reject(new Error(`boom ${FAKE_KEY}`)) });
    await processProblem(ctxOf(store, g, { ...c, name: "claude" }, null), prepared(1), cand());
    assert.equal(JSON.stringify(store.calls).includes(FAKE_KEY), false);
    assert.equal(JSON.stringify(maskJson({ a: FAKE_KEY })).includes(FAKE_KEY), false);
  } finally {
    if (prev) process.env.GEMINI_API_KEY = prev;
    else delete process.env.GEMINI_API_KEY;
  }
});
