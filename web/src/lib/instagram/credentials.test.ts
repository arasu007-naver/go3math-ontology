import { test } from "node:test";
import assert from "node:assert/strict";
import { pickAccount, resolveInstagramAuth, type IgLogin } from "./credentials.ts";

const NOW = 1_800_000_000_000;
const ENV = { INSTAGRAM_ACCESS_TOKEN: "env-token", INSTAGRAM_USER_ID: "111" };
const login = (over: Partial<IgLogin["token"]> = {}): IgLogin => ({
  graphVersion: "v22.0",
  token: { accessToken: "login-token", tokenType: "bearer", expiresIn: 3600, obtainedAt: NOW - 1000, instagramAccounts: [{ id: "222", username: "qoolla" }], ...over },
});

test("로그인 토큰이 .env 보다 먼저이고 graph.facebook.com 으로 보낸다", () => {
  assert.deepEqual(resolveInstagramAuth(ENV, login(), NOW), { ok: true, via: "login", token: "login-token", baseUrl: "https://graph.facebook.com/v22.0", accounts: [{ id: "222", label: "@qoolla" }] });
});

test("만료 시각이 없는 토큰(시스템 사용자)은 계속 쓴다", () => {
  const a = resolveInstagramAuth({}, login({ expiresIn: null, obtainedAt: 0 }), NOW);
  assert.ok(a.ok && a.via === "login");
});

test("로그인이 없거나 만료·연결 계정 없음이면 .env 로 돌아간다", () => {
  for (const l of [null, login({ obtainedAt: NOW - 3601_000 }), login({ instagramAccounts: [] })]) {
    const a = resolveInstagramAuth(ENV, l, NOW);
    assert.ok(a.ok && a.via === "env");
    assert.equal(a.token, "env-token");
    assert.equal(a.baseUrl, "https://graph.instagram.com/v24.0");
    assert.equal(a.accounts[0].id, "111");
  }
});

test("쓸 수 있는 자격 증명이 없으면 이유를 알려 준다", () => {
  const reason = (l: IgLogin | null) => { const a = resolveInstagramAuth({}, l, NOW); assert.ok(!a.ok); return a.reason; };
  assert.match(reason(null), /로그인을 먼저/);
  assert.match(reason(login({ obtainedAt: NOW - 3601_000 })), /만료/);
  assert.match(reason(login({ instagramAccounts: undefined })), /프로페셔널 계정이 없습니다/);
});

test("pickAccount: 하나면 생략 가능, 여러 개면 골라야 하고, 목록에 없는 계정은 거절", () => {
  const a = { id: "1", label: "@a" }, b = { id: "2", label: "@b" };
  assert.equal(pickAccount([a]), a);
  assert.equal(pickAccount([a, b]), null);
  assert.equal(pickAccount([a, b], "2"), b);
  assert.equal(pickAccount([a, b], "3"), null);
});
