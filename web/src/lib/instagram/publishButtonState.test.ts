import { test } from "node:test";
import assert from "node:assert/strict";
import { buttonState, notConfiguredText, withHasToken } from "./publishButtonState.ts";
import { INSTAGRAM_TOKEN_CHANGED_EVENT } from "../instagramOAuthTypes.ts";

const base = { configured: false, hasToken: false, notConfiguredReason: "먼저 로그인" };

test("토큰 없고 미설정이면 비활성 + 사유 title", () => {
  assert.deepEqual(buttonState({ st: base, publishing: false, done: false }), { disabled: true, title: "먼저 로그인" });
});
test("만료·계정 없음이어도 토큰이 있으면 활성", () => {
  assert.equal(buttonState({ st: { ...base, hasToken: true }, publishing: false, done: false }).disabled, false);
});
test("configured 이면 토큰 없어도 활성", () => {
  assert.equal(buttonState({ st: { ...base, configured: true }, publishing: false, done: false }).disabled, false);
});
test("done·publishing·disabled·상태 없음이면 비활성, done title", () => {
  const st = { ...base, hasToken: true };
  assert.deepEqual(buttonState({ st, publishing: false, done: true }), { disabled: true, title: "이 버전은 이미 게시했습니다" });
  assert.equal(buttonState({ st, publishing: true, done: false }).disabled, true);
  assert.equal(buttonState({ st, disabled: true, publishing: false, done: false }).disabled, true);
  assert.equal(buttonState({ st: null, publishing: false, done: false }).disabled, true);
});
test("확인 창 경고 문구", () => {
  assert.equal(notConfiguredText({ ...base, configured: true }), null);
  assert.equal(notConfiguredText(base), "먼저 로그인");
  assert.equal(notConfiguredText({ ...base, notConfiguredReason: null }), "지금은 게시할 수 없습니다.");
});
test("hasToken 은 저장 로그인 존재만 반영하고 토큰 값을 싣지 않는다", () => {
  const login = { accessToken: "SECRET", obtainedAt: 0, expiresIn: 1 };
  const r = withHasToken({ configured: false }, login);
  assert.equal(r.hasToken, true);
  assert.ok(!JSON.stringify(r).includes("SECRET"));
  assert.equal(withHasToken({ configured: false }, null).hasToken, false);
});
test("이벤트 이름", () => assert.equal(INSTAGRAM_TOKEN_CHANGED_EVENT, "instagram-token-changed"));
