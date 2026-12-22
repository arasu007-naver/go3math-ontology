import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createOAuthState, INSTAGRAM_TOKEN_COOKIE, type StoredInstagramToken } from "./instagramOAuth.ts";
import { loadUserInstagramToken, memoryInstagramTokenStore, saveUserInstagramToken } from "./instagramTokenStore.ts";
import {
  handleInstagramExchange,
  handleInstagramTokenDelete,
  handleInstagramTokenGet,
  instagramLoginOf,
} from "./instagramAuthHandlers.ts";

beforeEach(() => {
  process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";
});

const tok = (accessToken: string): StoredInstagramToken => ({ accessToken, tokenType: "bearer", expiresIn: null, obtainedAt: 1 });
const req = new Request("http://localhost:3000/api/instagram/auth/exchange");

function exchangeFor(userId: string, store: ReturnType<typeof memoryInstagramTokenStore>, access: string | Error) {
  const st = createOAuthState("http://localhost:3000/carton2instagram/callback");
  return handleInstagramExchange({
    userId,
    request: req,
    body: { code: "c", state: st.state },
    stateCookie: st.cookieValue,
    store,
    exchange: async () => {
      if (access instanceof Error) throw access;
      return tok(access);
    },
  });
}

test("exchange saves per-user sealed row, no token cookie set, overwrite keeps one row", async () => {
  const s = memoryInstagramTokenStore();
  const r = await exchangeFor("A", s, "SECRET-1");
  assert.equal(r.status, 200);
  assert.equal(s.rows.size, 1);
  assert.ok(!s.rows.get("A")!.includes("SECRET-1"));
  assert.ok(r.deleteCookies.includes(INSTAGRAM_TOKEN_COOKIE));
  await exchangeFor("A", s, "SECRET-2");
  assert.equal(s.rows.size, 1);
  assert.equal((await loadUserInstagramToken("A", s))?.accessToken, "SECRET-2");
});

test("exchange rejects bad state and missing code", async () => {
  const s = memoryInstagramTokenStore();
  const bad = await handleInstagramExchange({ userId: "A", request: req, body: { code: "c", state: "x" }, stateCookie: undefined, store: s });
  assert.equal(bad.status, 400);
  const none = await handleInstagramExchange({ userId: "A", request: req, body: {}, stateCookie: undefined, store: s });
  assert.equal(none.status, 400);
  assert.equal(s.rows.size, 0);
});

test("save failure -> 502 without token in response", async () => {
  const s = memoryInstagramTokenStore();
  s.save = async () => {
    throw new Error("db down SECRET-X");
  };
  const r = await exchangeFor("A", s, "SECRET-X");
  assert.equal(r.status, 502);
  assert.ok(!JSON.stringify(r.body).includes("SECRET-X"));
});

test("exchange failure -> 502 without token", async () => {
  const r = await exchangeFor("A", memoryInstagramTokenStore(), new Error("graph error"));
  assert.equal(r.status, 502);
  assert.deepEqual(r.body, { error: "graph error" });
});

test("GET is per user; DELETE removes only current user; logout-independent", async () => {
  const s = memoryInstagramTokenStore();
  await saveUserInstagramToken("A", tok("a"), s);
  await saveUserInstagramToken("B", tok("b"), s);
  const a = await handleInstagramTokenGet({ userId: "A", request: req, store: s });
  assert.equal((a.body as { connected: boolean }).connected, true);
  assert.equal((a.body as { token: StoredInstagramToken }).token.accessToken, "a");
  const c = await handleInstagramTokenGet({ userId: "C", request: req, store: s });
  assert.deepEqual({ ...(c.body as object) }, { ...(c.body as object), connected: false, token: null });
  const d = await handleInstagramTokenDelete({ userId: "A", store: s });
  assert.equal(d.status, 200);
  assert.equal(((await handleInstagramTokenGet({ userId: "A", request: req, store: s })).body as { connected: boolean }).connected, false);
  assert.equal((await loadUserInstagramToken("B", s))?.accessToken, "b");
});

test("instagramLoginOf uses only the user's stored token", async () => {
  const s = memoryInstagramTokenStore();
  await saveUserInstagramToken("A", tok("a"), s);
  const la = await instagramLoginOf("A", "v22.0", s, async () => []);
  assert.equal(la?.token.accessToken, "a");
  assert.equal(la?.graphVersion, "v22.0");
  assert.equal(await instagramLoginOf("B", "v22.0", s), null);
});

test("instagramLoginOf looks accounts up only when the stored token has none", async () => {
  const s = memoryInstagramTokenStore();
  const seen: string[] = [];
  const lookup = async (t: string) => {
    seen.push(t);
    return [{ id: "ig2", username: "found" }];
  };
  await saveUserInstagramToken("A", { ...tok("a"), instagramAccounts: [] }, s);
  await saveUserInstagramToken("B", { ...tok("b"), instagramAccounts: [{ id: "ig1" }] }, s);
  assert.deepEqual((await instagramLoginOf("A", "v22.0", s, lookup))?.token.instagramAccounts, [{ id: "ig2", username: "found" }]);
  assert.deepEqual((await instagramLoginOf("B", "v22.0", s, lookup))?.token.instagramAccounts, [{ id: "ig1" }]);
  assert.deepEqual(seen, ["a"]);
});

test("posts credentials: A gets own accounts, B (no token) not configured, request cookie ignored", async () => {
  const { resolveInstagramAuth } = await import("../instagram/credentials.ts");
  const s = memoryInstagramTokenStore();
  await saveUserInstagramToken("A", { ...tok("A-TOKEN"), instagramAccounts: [{ id: "ig1", username: "a" }] }, s);
  const a = resolveInstagramAuth({}, (await instagramLoginOf("A", "v21.0", s)) ?? null);
  assert.ok(a.ok && a.token === "A-TOKEN" && a.accounts[0].id === "ig1");
  const b = resolveInstagramAuth({}, (await instagramLoginOf("B", "v21.0", s)) ?? null);
  assert.deepEqual(b, { ok: false, reason: "Chat Agent에서 Instagram 로그인을 먼저 하세요." });
});
