import { test } from "node:test";
import assert from "node:assert/strict";
import { createClaudeText, buildClaudeParams } from "./claude.ts";
import { buildGeminiBody } from "./gemini.ts";
import { buildImageBody, createGeminiImage, NO_TEXT } from "./image.ts";
import { toGeminiSchema } from "./parse.ts";
import { STORYBOARD_SCHEMA, verifyRequest } from "../prompt.ts";
import { buildBundle } from "../bundle.ts";
import { mockStoryboard, rawConcept } from "../testkit.ts";
import { validateVerification } from "../validate.ts";

const req = verifyRequest(buildBundle(rawConcept()).bundle, mockStoryboard("t", 101));

test("Claude 검증: json_schema 구조화 출력, 키는 요청 본문에 없음", async () => {
  const p = buildClaudeParams(req, "claude-test");
  assert.equal((p.output_config as { format: { type: string } }).format.type, "json_schema");
  assert.ok(!JSON.stringify(p).includes("sk-"));
  let n = 0;
  const client = { messages: { async create() { n++; return { stop_reason: "end_turn", model: "claude-test", content: [{ type: "text", text: n === 1 ? "{bad" : JSON.stringify({ verdict: "pass", issues: [] }) }], usage: { input_tokens: 10, output_tokens: 5 } }; } } };
  const out = await createClaudeText({ client, model: "claude-test" }).generate(req, validateVerification);
  assert.equal(n, 2); // invalid_json → 1회 재요청
  assert.deepEqual(out.json, { verdict: "pass", issues: [] });
  assert.equal(out.usage?.inputTokens, 20);
});

test("Gemini 스키마 변환: nullable·대문자 type·additionalProperties 제거", () => {
  const s = JSON.stringify(toGeminiSchema(STORYBOARD_SCHEMA));
  assert.ok(!s.includes("additionalProperties"));
  assert.match(s, /"narration":\{"type":"STRING","nullable":true\}/);
  const body = buildGeminiBody(req, "schema:verdict");
  assert.match(JSON.stringify(body), /이전 응답 오류/);
});

test("이미지 요청: 글자·수식 금지 지시, 참조 이미지 최대 4장, 키 없으면 not_configured(호출 0)", async () => {
  const refs = Array.from({ length: 6 }, () => ({ mimeType: "image/png", data: new Uint8Array([1, 2, 3]) }));
  const body = buildImageBody({ panelId: "e1p01", prompt: "교실", aspect: "4:3", referenceHashes: [], references: refs }, "스타일");
  const parts = (body.contents as { parts: unknown[] }[])[0].parts;
  assert.equal(parts.length, 5);
  assert.ok(JSON.stringify(parts).includes(NO_TEXT));
  let posted = 0;
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const out = await createGeminiImage({ apiKey: "", post: async () => (posted++, {}) }).generate({ panelId: "x", prompt: "p", aspect: "1:1", referenceHashes: [] });
    assert.equal(out.error, "not_configured");
    assert.equal(posted, 0);
  } finally {
    if (prev != null) process.env.GEMINI_API_KEY = prev;
  }
  const blocked = await createGeminiImage({ apiKey: "k-000000000", post: async () => ({ promptFeedback: { blockReason: "SAFETY" } }) }).generate({ panelId: "x", prompt: "p", aspect: "1:1", referenceHashes: [] });
  assert.equal(blocked.error, "safety_block");
});
