import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLegacyId, parseProblemId, requestFix } from "./fixRequest.ts";

test("parseProblemId: 양의 정수만 허용", () => {
  assert.equal(parseProblemId({ problemId: 5 }), 5);
  for (const v of [null, {}, { problemId: 0 }, { problemId: "5" }, { problemId: 1.5 }, { problemId: -1 }]) assert.equal(parseProblemId(v), null);
});

test("requestFix: 201 → 200 ok", async () => {
  let call: { url: string; init: RequestInit } | undefined;
  const f = (async (url: string, init: RequestInit) => {
    call = { url, init };
    return new Response(JSON.stringify({ id: 7, unitModelId: 9 }), { status: 201 });
  }) as unknown as typeof fetch;
  const r = await requestFix(12, "tok", "https://x.test", f);
  assert.deepEqual(r, { status: 200, body: { ok: true, id: 7, unitModelId: 9 } });
  assert.equal(call!.url, "https://x.test/api/unit-fix-requests");
  assert.equal((call!.init.headers as Record<string, string>).Authorization, "Bearer tok");
  assert.deepEqual(JSON.parse(call!.init.body as string), { sourceType: "UNIT", sourceId: 12 });
});

test("requestFix: 500 → 502, 401 → 토큰 거부 문구, 연결 실패 → 502", async () => {
  const mk = (s: number) => (async () => new Response("x", { status: s })) as unknown as typeof fetch;
  assert.deepEqual(await requestFix(1, "t", "https://x.test", mk(500)), { status: 502, body: { error: "apiv3 응답 오류 (HTTP 500)" } });
  assert.deepEqual(await requestFix(1, "t", "https://x.test", mk(401)), { status: 502, body: { error: "apiv3 가 로그인 토큰을 거부했습니다 (HTTP 401)" } });
  const boom = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
  assert.deepEqual(await requestFix(1, "t", "https://x.test", boom), { status: 502, body: { error: "apiv3(https://x.test) 에 연결할 수 없습니다." } });
});

test("requestFix: sourceType 지정 시 그대로 전송", async () => {
  let body = "";
  const f = (async (_u: string, init: RequestInit) => {
    body = init.body as string;
    return new Response("{}", { status: 201 });
  }) as unknown as typeof fetch;
  await requestFix(3, "t", "https://x.test", f, "MATH_CONCEPT");
  assert.deepEqual(JSON.parse(body), { sourceType: "MATH_CONCEPT", sourceId: 3 });
});

test("parseLegacyId: 양의 정수만 허용", () => {
  assert.equal(parseLegacyId({ legacyId: 5 }), 5);
  for (const v of [null, {}, { legacyId: 0 }, { legacyId: "5" }, { legacyId: 1.5 }, { legacyId: -1 }]) assert.equal(parseLegacyId(v), null);
});
