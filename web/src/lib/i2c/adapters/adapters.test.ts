/* eslint-disable @typescript-eslint/no-explicit-any -- 테스트에서 요청 본문을 자유롭게 들여다본다 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { HttpError } from "../../server/selectors/common.ts";
import { createGeminiBinder } from "./gemini.ts";
import { createClaudeBinder, buildClaudeParams } from "./claude.ts";
import { createJevAdapter } from "./jev.ts";
import { createJevAdapter as createP2cJev } from "../../p2c/adapters/jev.ts";
import { maskSecrets } from "../../p2c/mask.ts";
import { processIndex } from "../runner.ts";
import { OPTIONS, cand, ctxOf, memoryStore, prepared } from "../testkit.ts";
import { assignAB } from "../decide.ts";
import type { ClaudeMessage } from "../../p2c/adapters/claude.ts";

const input = { item: prepared(1).input, candidates: OPTIONS, promptVersion: "i2c-bind-v1" };
const noSleep = async () => {};
const gem = (obj: unknown) => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }], usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 50 } });
const pk = (id: string, ev: string[] = ["INDEX"]) => ({ id, prob: 0.9, evidence: ev, reason: "r" });
const FAKE_KEY = "sk-test-FAKEKEY-1234567890abcdef";
const claudeMsg = (obj: unknown): ClaudeMessage => ({ stop_reason: "end_turn", model: "claude-x", content: [{ type: "text", text: JSON.stringify(obj) }], usage: { input_tokens: 800, output_tokens: 40 } });

test("Gemini: 정상 응답, 요청 본문(후보·temperature 0·primary nullable·관련 2개)", async () => {
  const sent: { url: string; headers: Record<string, string>; body: any }[] = [];
  const a = createGeminiBinder({ apiKey: FAKE_KEY, model: "gemini-x", post: async (url, headers, body) => (sent.push({ url, headers, body: body as any }), gem({ primary: pk("203"), secondary: [pk("101", ["FC1"])] })) });
  const o = await a.bind(input);
  assert.equal(o.error, undefined);
  assert.equal(o.primary?.id, "203");
  assert.deepEqual(o.secondary.map((s) => s.id), ["101"]);
  const b = sent[0].body;
  assert.equal(b.generationConfig.temperature, 0);
  assert.equal(b.generationConfig.responseSchema.properties.primary.nullable, true);
  assert.equal(b.generationConfig.responseSchema.properties.secondary.maxItems, 2);
  assert.match(JSON.stringify(b), /극댓값/); // 색인 묶음이 프롬프트에 들어간다
  assert.match(JSON.stringify(b), /\[FC1\]/);
  assert.equal(sent[0].headers["x-goog-api-key"], FAKE_KEY);
  assert.equal(o.usage?.inputTokens, 900);
  assert.equal((await createGeminiBinder({ apiKey: FAKE_KEY, post: async () => gem({ primary: null, secondary: [] }) }).bind(input)).primary, null);
});

test("Gemini: 429 는 재시도, 5회 넘으면 실패", async () => {
  let n = 0;
  const a = createGeminiBinder({ apiKey: FAKE_KEY, sleep: noSleep, post: async () => (++n < 3 ? Promise.reject(new HttpError(429, 1, "HTTP 429")) : gem({ primary: pk("203"), secondary: [] })) });
  assert.equal((await a.bind(input)).error, undefined);
  assert.equal(n, 3);
  let m = 0;
  const b = createGeminiBinder({ apiKey: FAKE_KEY, sleep: noSleep, post: async () => (m++, Promise.reject(new HttpError(429, null, "HTTP 429"))) });
  assert.match((await b.bind(input)).error!, /HTTP 429/);
  assert.equal(m, 5);
});

test("Gemini: 스키마 위반·범위 밖 id → 오류 내용을 붙여 1회 재요청 → 다시 실패하면 실패", async () => {
  const bodies: any[] = [];
  const a = createGeminiBinder({ apiKey: FAKE_KEY, post: async (_u, _h, body) => (bodies.push(body), gem({ primary: pk("777"), secondary: [] })) });
  const o = await a.bind(input);
  assert.match(o.error!, /out_of_candidates:777/);
  assert.equal(bodies.length, 2);
  assert.match(JSON.stringify(bodies[1]), /이전 응답 오류/);
  assert.equal(o.attempt, 2);
  let k = 0;
  const b = createGeminiBinder({ apiKey: FAKE_KEY, post: async () => (k++ === 0 ? gem({ primary: pk("101"), secondary: [pk("201"), pk("202"), pk("203")] }) : gem({ primary: pk("101"), secondary: [pk("201")] })) });
  assert.equal((await b.bind(input)).error, undefined); // 1회 재요청으로 복구
  const c = createGeminiBinder({ apiKey: FAKE_KEY, post: async () => gem({ primary: pk("101", ["page 3"]), secondary: [] }) });
  assert.match((await c.bind(input)).error!, /evidence/);
});

test("Claude: 같은 후보·같은 시스템 프롬프트, json_schema(enum 없음), 정상·미설정", async () => {
  const calls: any[] = [];
  const a = createClaudeBinder({ model: "claude-x", client: { messages: { create: async (p) => (calls.push(p), claudeMsg({ primary: pk("203"), secondary: [] })) } } });
  const o = await a.bind(input);
  assert.equal(o.primary?.id, "203");
  assert.equal(o.usage?.inputTokens, 800);
  assert.equal(calls[0].output_config.format.type, "json_schema");
  assert.ok(!JSON.stringify(calls[0].output_config).includes('"enum"'));
  const g: any[] = [];
  await createGeminiBinder({ apiKey: FAKE_KEY, post: async (_u, _h, body) => (g.push(body), gem({ primary: null, secondary: [] })) }).bind(input);
  const candText = (s: string) => s.match(/\[후보 개념\][\s\S]*$/)?.[0];
  assert.equal(candText(g[0].contents[0].parts[0].text), candText(buildClaudeParams(input, "m").messages ? (buildClaudeParams(input, "m") as any).messages[0].content[0].text : ""));
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  try {
    const n = await createClaudeBinder({ model: "claude-x" }).bind(input);
    assert.equal(n.error, "not_configured");
  } finally {
    if (saved) process.env.ANTHROPIC_API_KEY = saved;
  }
});

test("JEV: 요청 본문은 i2c(색인 묶음·A/B 제안), 옵션 밖 choice 는 1회 재요청 후 jev_invalid, 429 재시도, 미설정", async () => {
  const proposals = { A: { primary: { id: "203", text: "개념203" }, secondary: [] }, B: { primary: null, secondary: [] } };
  const ji = { item: prepared(1).input, proposals, promptVersion: "i2c-jev-v1" };
  const sent: any[] = [];
  const ok = createJevAdapter({ apiKey: FAKE_KEY, post: async (_u, h, body) => (sent.push({ h, body }), { answers: { primary_concept: { choice: "B", confidence: 0.8, probabilities: { A: 0.2, B: 0.8 } } }, usage: { input_tokens: 500 } }) });
  const o = await ok.choose(ji);
  assert.equal(o.choice, "B");
  assert.equal(sent[0].body.questions.primary_concept.criteria.B, "해당 개념 없음(주 개념 없음)");
  assert.match(sent[0].body.state, /극댓값/);
  assert.match(sent[0].body.questions.primary_concept.instructions, /두 분류기/);
  assert.match(sent[0].h.Authorization, /^Bearer /);
  let n = 0;
  const bad = createJevAdapter({ apiKey: FAKE_KEY, post: async () => (n++, { answers: { primary_concept: { choice: "C", confidence: 0.9 } } }) });
  const b = await bad.choose(ji);
  assert.equal(b.error, "jev_invalid");
  assert.equal(n, 2);
  let m = 0;
  const retry = createJevAdapter({ apiKey: FAKE_KEY, sleep: noSleep, post: async () => (++m < 2 ? Promise.reject(new HttpError(429, 1, "HTTP 429")) : { answers: { primary_concept: { choice: "A", confidence: 0.7 } } }) });
  assert.equal((await retry.choose(ji)).choice, "A");
  const savedK = [process.env.JEV_API_KEY, process.env.JEV_KEY];
  delete process.env.JEV_API_KEY;
  delete process.env.JEV_KEY;
  try {
    assert.equal((await createJevAdapter({ post: async () => ({}) }).choose(ji)).error, "not_configured");
  } finally {
    if (savedK[0]) process.env.JEV_API_KEY = savedK[0];
    if (savedK[1]) process.env.JEV_KEY = savedK[1];
  }
  // p2c JEV 어댑터 기본 동작은 그대로(p2c 본문)
  const p2cSent: any[] = [];
  await createP2cJev({ apiKey: FAKE_KEY, post: async (_u, _h, body) => (p2cSent.push(body), { answers: { primary_concept: { choice: "A", confidence: 1 } } }) }).choose({
    problem: { problemId: 1, meta: {}, problemText: "P", solutionText: "S", steps: ["S1: x"], legacyHints: [], truncated: false, inputHash: "h" },
    proposals: { A: { primary: { id: "1", text: "a" }, secondary: [] }, B: { primary: { id: "2", text: "b" }, secondary: [] } }, promptVersion: "p2c-jev-v1",
  });
  assert.match(p2cSent[0].questions.primary_concept.instructions, /교육과정상 가장 마지막/);
});

test("통합: 정상·429·스키마 위반·범위 밖·미설정의 상태와 사유, 키는 어디에도 남지 않는다", async () => {
  const savedKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = FAKE_KEY; // .env 에 있는 키는 마스킹 대상(앞 4자 + ****)
  try {
    await integration();
  } finally {
    if (savedKey) process.env.GEMINI_API_KEY = savedKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

async function integration() {
  const mk = (post: (url: string, h: Record<string, string>, body: unknown) => Promise<unknown>) => createGeminiBinder({ apiKey: FAKE_KEY, sleep: noSleep, post: post as any });
  const claudeOk = (primary: string | null) => createClaudeBinder({ model: "c", client: { messages: { create: async () => claudeMsg({ primary: primary ? pk(primary) : null, secondary: [] }) } } });
  const jev = createJevAdapter({ apiKey: FAKE_KEY, post: async () => ({ answers: { primary_concept: { choice: assignAB(30).A === "claude" ? "A" : "B", confidence: 0.9 } }, usage: { input_tokens: 10 } }) });

  // 정상(일치)
  let store = memoryStore();
  let r = (await processIndex(ctxOf(store, mk(async () => gem({ primary: pk("203"), secondary: [] })), claudeOk("203"), jev), prepared(20), cand())).result;
  assert.equal(r.status, "auto_confirmed");
  // 정상(불일치 → JEV)
  store = memoryStore();
  r = (await processIndex(ctxOf(store, mk(async () => gem({ primary: pk("204"), secondary: [] })), claudeOk("203"), jev), prepared(30), cand())).result;
  assert.equal(r.status, "reviewed");
  assert.equal(r.primaryConceptId, "203");
  // 429 계속 → pending, 한도 후 human_review/model_failed
  store = memoryStore();
  const ctx429 = ctxOf(store, mk(async () => Promise.reject(new HttpError(429, null, `HTTP 429 key=${FAKE_KEY}`))), claudeOk("203"), jev);
  assert.equal((await processIndex(ctx429, prepared(21), cand())).result.status, "pending");
  const h = (await processIndex(ctx429, prepared(21), cand())).result;
  assert.deepEqual([h.status, h.reviewReasons], ["human_review", ["model_failed"]]);
  // 스키마 위반
  store = memoryStore();
  const ctxBad = ctxOf(store, mk(async () => ({ candidates: [{ content: { parts: [{ text: "{}" }] } }] })), claudeOk("203"), jev);
  assert.equal((await processIndex(ctxBad, prepared(22), cand())).result.status, "pending");
  // 후보 범위 밖
  store = memoryStore();
  const ctxOut = ctxOf(store, mk(async () => gem({ primary: pk("777"), secondary: [] })), claudeOk("203"), jev);
  const out = await processIndex(ctxOut, prepared(23), cand());
  assert.equal(out.result.status, "pending");
  assert.match(store.calls.find((c) => c.error)!.error!, /out_of_candidates/);
  // 미설정
  store = memoryStore();
  delete process.env.GEMINI_API_KEY;
  const un = await processIndex(ctxOf(store, createGeminiBinder({ post: async () => ({}) }), claudeOk("203"), jev), prepared(24), cand());
  assert.equal(un.result.status, "pending");
  assert.equal(store.calls.find((c) => c.modelName === "gemini")!.error, "not_configured");
  process.env.GEMINI_API_KEY = FAKE_KEY;
  // 키 미검출
  const all = JSON.stringify(ctx429.store && (ctx429.store as ReturnType<typeof memoryStore>).calls);
  assert.ok(!all.includes(FAKE_KEY), "model_call 에 키가 남음");
  assert.ok(!maskSecrets(`Authorization: Bearer ${FAKE_KEY}`).includes(FAKE_KEY));
}
