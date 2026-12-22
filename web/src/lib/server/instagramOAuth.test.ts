import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  buildInstagramAuthUrl,
  createOAuthState,
  DEFAULT_META_APP_ID,
  DEFAULT_META_INSTAGRAM_CONFIG_ID,
  exchangeInstagramCode,
  fetchInstagramAccounts,
  getInstagramOAuthConfig,
  INSTAGRAM_CALLBACK_PATH,
  openInstagramToken,
  resolveInstagramRedirectUri,
  sealInstagramToken,
  verifyOAuthState,
} from "./instagramOAuth.ts";

beforeEach(() => {
  process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";
});

test("buildInstagramAuthUrl builds Unified Login OAuth URL with config_id and callback", () => {
  const url = new URL(
    buildInstagramAuthUrl({
      appId: "1232343922460124",
      configId: "1125774627156799",
      redirectUri: "https://example.com/carton2instagram/callback",
      state: "nonce-123",
      graphVersion: "v22.0",
    }),
  );

  assert.equal(url.origin, "https://www.facebook.com");
  assert.equal(url.pathname, "/dialog/oauth");
  assert.equal(url.searchParams.get("client_id"), "1232343922460124");
  assert.equal(url.searchParams.get("config_id"), "1125774627156799");
  assert.equal(url.searchParams.get("redirect_uri"), "https://example.com/carton2instagram/callback");
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("override_default_response_type"), "true");
  assert.equal(url.searchParams.get("state"), "nonce-123");
  assert.equal(url.searchParams.get("display"), "popup");
  assert.equal(url.searchParams.get("prompt"), "login");
});

test("resolveInstagramRedirectUri prefers env override, then x-forwarded headers, then request origin", () => {
  const req = new Request("http://localhost:3310/api/instagram/auth/start", {
    headers: {
      "x-forwarded-proto": "https",
      "x-forwarded-host": "ontology.go3math.com",
    },
  });

  assert.equal(
    resolveInstagramRedirectUri(req, { META_INSTAGRAM_REDIRECT_URI: "https://custom.example/carton2instagram/callback" }),
    "https://custom.example/carton2instagram/callback",
  );
  assert.equal(resolveInstagramRedirectUri(req, {}), `https://ontology.go3math.com${INSTAGRAM_CALLBACK_PATH}`);

  const plainReq = new Request("http://localhost:3310/api/instagram/auth/start");
  assert.equal(resolveInstagramRedirectUri(plainReq, {}), `http://localhost:3310${INSTAGRAM_CALLBACK_PATH}`);
});

test("getInstagramOAuthConfig falls back to Go3 Math Cartoon Publisher app defaults", () => {
  const cfg = getInstagramOAuthConfig(new Request("http://localhost:3310/api/instagram/auth/start"), {});
  assert.equal(cfg.appId, DEFAULT_META_APP_ID);
  assert.equal(cfg.configId, DEFAULT_META_INSTAGRAM_CONFIG_ID);
  assert.equal(cfg.appSecret, "");
  assert.equal(cfg.redirectUri, "http://localhost:3310/carton2instagram/callback");
});

test("createOAuthState and verifyOAuthState validate nonce, expiry, and return redirectUri", () => {
  const now = 1_700_000_000;
  const { state, cookieValue } = createOAuthState("https://example.com/carton2instagram/callback", now);

  assert.deepEqual(verifyOAuthState(cookieValue, state, now + 10), {
    redirectUri: "https://example.com/carton2instagram/callback",
  });
  assert.equal(verifyOAuthState(cookieValue, "wrong-state", now + 10), null);
  assert.equal(verifyOAuthState(cookieValue, state, now + 700), null);
  assert.equal(verifyOAuthState("tampered", state, now + 10), null);
});

test("sealInstagramToken and openInstagramToken roundtrip token payload", () => {
  const sealed = sealInstagramToken({
    accessToken: "EAAG_test_token",
    tokenType: "bearer",
    expiresIn: null,
    obtainedAt: 1234567890,
    metaUser: { id: "100", name: "Go3" },
    instagramAccounts: [{ id: "ig-1", username: "pijaeseong24" }],
  });

  const opened = openInstagramToken(sealed);
  assert.equal(opened?.accessToken, "EAAG_test_token");
  assert.equal(opened?.instagramAccounts?.[0]?.username, "pijaeseong24");
  assert.equal(openInstagramToken("invalid"), null);
});

test("exchangeInstagramCode exchanges code via POST and fetches optional account info", async () => {
  const calls: Array<{ url: string; method?: string; body?: string; auth?: string | null }> = [];
  const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const headers = new Headers(init?.headers);
    calls.push({ url, method: init?.method, body: typeof init?.body === "string" ? init.body : undefined, auth: headers.get("authorization") });

    if (url.includes("/oauth/access_token")) {
      return new Response(JSON.stringify({ access_token: "SUAT_TOKEN_123", token_type: "bearer" }), { status: 200 });
    }
    if (url.includes("/me?fields=id,name")) {
      return new Response(JSON.stringify({ id: "u-1", name: "Go3 System User" }), { status: 200 });
    }
    if (url.includes("/me/accounts")) {
      return new Response(
        JSON.stringify({
          data: [{ id: "p-1", name: "Go3 Math", instagram_business_account: { id: "ig-99", username: "pijaeseong24" } }],
        }),
        { status: 200 },
      );
    }
    return new Response("{}", { status: 404 });
  }) as typeof fetch;

  const result = await exchangeInstagramCode({
    code: "auth-code-xyz",
    redirectUri: "https://example.com/carton2instagram/callback",
    appId: "1232343922460124",
    appSecret: "secret-abc",
    graphVersion: "v22.0",
    fetchImpl: mockFetch,
  });

  assert.equal(result.accessToken, "SUAT_TOKEN_123");
  assert.equal(result.tokenType, "bearer");
  assert.equal(result.metaUser?.id, "u-1");
  assert.equal(result.instagramAccounts?.[0]?.username, "pijaeseong24");

  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].url, "https://graph.facebook.com/v22.0/oauth/access_token");
  const sent = new URLSearchParams(calls[0].body);
  assert.equal(sent.get("client_id"), "1232343922460124");
  assert.equal(sent.get("client_secret"), "secret-abc");
  assert.equal(sent.get("code"), "auth-code-xyz");
  assert.equal(sent.get("redirect_uri"), "https://example.com/carton2instagram/callback");
  assert.equal(calls[1].auth, "Bearer SUAT_TOKEN_123");
});

test("fetchInstagramAccounts merges page-linked and directly assigned accounts, tolerating failures", async () => {
  const mock = (pages: Response, assigned: Response) =>
    (async (u: string) => (u.includes("/me/accounts") ? pages : assigned)) as unknown as typeof fetch;
  const json = (data: unknown) => new Response(JSON.stringify({ data }), { status: 200 });
  const page = { id: "p1", name: "P", instagram_business_account: { id: "1", username: "a" } };

  assert.deepEqual(await fetchInstagramAccounts("T", "v22.0", mock(json([]), json([{ id: "2", username: "b" }]))), [{ id: "2", username: "b" }]);
  const both = await fetchInstagramAccounts("T", "v22.0", mock(json([page]), json([{ id: "1", username: "a" }, { id: "2", username: "b" }])));
  assert.deepEqual(both.map((a) => [a.id, a.pageId]), [["1", "p1"], ["2", undefined]]);
  assert.deepEqual(await fetchInstagramAccounts("T", "v22.0", mock(json([page]), new Response("{}", { status: 400 }))).then((r) => r.length), 1);
  assert.deepEqual(await fetchInstagramAccounts("T", "v22.0", (async () => { throw new Error("down"); }) as typeof fetch), []);
});

test("exchangeInstagramCode throws a clear error when appSecret is missing", async () => {
  await assert.rejects(
    () =>
      exchangeInstagramCode({
        code: "abc",
        redirectUri: "https://example.com/carton2instagram/callback",
        appId: "1232343922460124",
        appSecret: "",
      }),
    /META_APP_SECRET/,
  );
});
