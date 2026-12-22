import crypto from "node:crypto";

export const INSTAGRAM_CALLBACK_PATH = "/carton2instagram/callback";
export const INSTAGRAM_STATE_COOKIE = "g3o_ig_oauth_state";
export const INSTAGRAM_TOKEN_COOKIE = "g3o_ig_token";

export const DEFAULT_META_APP_ID = "1232343922460124";
export const DEFAULT_META_INSTAGRAM_CONFIG_ID = "1125774627156799";
export const DEFAULT_META_GRAPH_VERSION = "v22.0";

const OAUTH_STATE_TTL_SECONDS = 10 * 60;
const DEFAULT_TOKEN_COOKIE_TTL_SECONDS = 60 * 24 * 3600; // 60 days

export type InstagramOAuthConfig = {
  appId: string;
  appSecret: string;
  configId: string;
  graphVersion: string;
  redirectUri: string;
};

export type InstagramAccountInfo = {
  id: string;
  username?: string;
  name?: string;
  pageId?: string;
  pageName?: string;
};

export type StoredInstagramToken = {
  accessToken: string;
  tokenType: string;
  expiresIn: number | null;
  obtainedAt: number; // epoch ms
  metaUser?: { id: string; name?: string } | null;
  instagramAccounts?: InstagramAccountInfo[];
};

type OAuthStatePayload = {
  state: string;
  redirectUri: string;
  exp: number; // epoch seconds
};

function cipherKey(): Buffer {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET(32자 이상)이 설정되지 않았습니다.");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

function sealJson<T>(payload: T): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", cipherKey(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

function openJson<T>(value: string | undefined): T | null {
  if (!value) return null;
  try {
    const raw = Buffer.from(value, "base64url");
    if (raw.length <= 28) return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", cipherKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function normalizeGraphVersion(raw: string | undefined): string {
  const trimmed = raw?.trim() ?? "";
  return /^v\d+\.\d+$/.test(trimmed) ? trimmed : DEFAULT_META_GRAPH_VERSION;
}

export function resolveRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedHost) {
    const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : "https";
    return `${proto}://${forwardedHost}`;
  }
  const url = new URL(request.url);
  return url.origin;
}

export function resolveInstagramRedirectUri(
  request?: Request,
  env: Record<string, string | undefined> = process.env,
): string {
  const explicit = env.META_INSTAGRAM_REDIRECT_URI?.trim();
  if (explicit) return explicit;
  if (request) return `${resolveRequestOrigin(request)}${INSTAGRAM_CALLBACK_PATH}`;
  const port = env.PORT?.trim() || "3310";
  return `http://localhost:${port}${INSTAGRAM_CALLBACK_PATH}`;
}

export function getInstagramOAuthConfig(
  request?: Request,
  env: Record<string, string | undefined> = process.env,
): InstagramOAuthConfig {
  return {
    appId: env.META_APP_ID?.trim() || DEFAULT_META_APP_ID,
    appSecret: env.META_APP_SECRET?.trim() || "",
    configId: env.META_INSTAGRAM_CONFIG_ID?.trim() || DEFAULT_META_INSTAGRAM_CONFIG_ID,
    graphVersion: normalizeGraphVersion(env.META_GRAPH_API_VERSION),
    redirectUri: resolveInstagramRedirectUri(request, env),
  };
}

export function buildInstagramAuthUrl(params: {
  appId: string;
  configId: string;
  redirectUri: string;
  state: string;
  graphVersion?: string;
}): string {
  const url = new URL("https://www.facebook.com/dialog/oauth");
  url.searchParams.set("client_id", params.appId);
  url.searchParams.set("config_id", params.configId);
  url.searchParams.set("display", "popup");
  url.searchParams.set("override_default_response_type", "true");
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", params.state);
  url.searchParams.set("prompt", "login");
  return url.toString();
}

export function createOAuthState(redirectUri: string, nowSec = Math.floor(Date.now() / 1000)): {
  state: string;
  cookieValue: string;
  exp: number;
} {
  const state = crypto.randomBytes(24).toString("base64url");
  const exp = nowSec + OAUTH_STATE_TTL_SECONDS;
  return {
    state,
    cookieValue: sealJson<OAuthStatePayload>({ state, redirectUri, exp }),
    exp,
  };
}

export function verifyOAuthState(
  cookieValue: string | undefined,
  receivedState: string | null | undefined,
  nowSec = Math.floor(Date.now() / 1000),
): { redirectUri: string } | null {
  if (!receivedState) return null;
  const payload = openJson<OAuthStatePayload>(cookieValue);
  if (!payload || typeof payload.state !== "string" || typeof payload.redirectUri !== "string" || typeof payload.exp !== "number") {
    return null;
  }
  if (payload.exp <= nowSec) return null;
  const expectedBuf = Buffer.from(payload.state, "utf8");
  const receivedBuf = Buffer.from(receivedState, "utf8");
  if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
    return null;
  }
  return { redirectUri: payload.redirectUri };
}

export function sealInstagramToken(token: StoredInstagramToken): string {
  return sealJson<StoredInstagramToken>(token);
}

export function openInstagramToken(cookieValue: string | undefined): StoredInstagramToken | null {
  const payload = openJson<StoredInstagramToken>(cookieValue);
  if (!payload || typeof payload.accessToken !== "string" || !payload.accessToken) return null;
  return payload;
}

export function oauthCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function tokenCookieOptions(expiresIn?: number | null) {
  const ttl = typeof expiresIn === "number" && expiresIn > 0 ? expiresIn : DEFAULT_TOKEN_COOKIE_TTL_SECONDS;
  return oauthCookieOptions(ttl);
}

// 토큰으로 게시할 수 있는 인스타그램 계정. Facebook 페이지에 연결된 계정과, 페이지 없이 토큰(비즈니스 통합 시스템 사용자)에 바로 배정된 계정을 합친다.
// 조회에 실패한 쪽은 빈 목록으로 본다.
export async function fetchInstagramAccounts(
  accessToken: string,
  graphVersion?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<InstagramAccountInfo[]> {
  const version = normalizeGraphVersion(graphVersion);
  const list = async <T>(path: string): Promise<T[]> => {
    try {
      const res = await fetchImpl(`https://graph.facebook.com/${version}/${path}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      if (!res.ok) return [];
      return ((await res.json()) as { data?: T[] }).data ?? [];
    } catch {
      return [];
    }
  };
  type Ig = { id?: string; username?: string; name?: string };
  const [pages, assigned] = await Promise.all([
    list<{ id?: string; name?: string; instagram_business_account?: Ig }>("me/accounts?fields=id,name,instagram_business_account{id,username,name}"),
    list<Ig>("me/assigned_instagram_accounts?fields=id,username"),
  ]);
  const found = new Map<string, InstagramAccountInfo>();
  for (const page of pages) {
    const ig = page.instagram_business_account;
    if (ig?.id) found.set(ig.id, { id: ig.id, username: ig.username, name: ig.name, pageId: page.id, pageName: page.name });
  }
  for (const ig of assigned) {
    if (ig.id && !found.has(ig.id)) found.set(ig.id, { id: ig.id, username: ig.username });
  }
  return [...found.values()];
}

export async function exchangeInstagramCode(params: {
  code: string;
  redirectUri: string;
  appId: string;
  appSecret: string;
  graphVersion?: string;
  fetchImpl?: typeof fetch;
}): Promise<StoredInstagramToken> {
  if (!params.appSecret) {
    throw new Error("META_APP_SECRET 환경 변수가 설정되지 않았습니다. Meta 앱 설정 → 기본 설정의 앱 시크릿 코드를 web/.env.local에 추가하세요.");
  }

  const version = normalizeGraphVersion(params.graphVersion);
  const doFetch = params.fetchImpl ?? fetch;

  const body = new URLSearchParams({
    client_id: params.appId,
    client_secret: params.appSecret,
    redirect_uri: params.redirectUri,
    code: params.code,
  });

  const tokenRes = await doFetch(`https://graph.facebook.com/${version}/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  const tokenData = (await tokenRes.json().catch(() => ({}))) as {
    access_token?: string;
    token_type?: string;
    expires_in?: number;
    error?: { message?: string; type?: string; code?: number };
  };

  if (!tokenRes.ok || !tokenData.access_token) {
    const detail = tokenData.error?.message || `HTTP ${tokenRes.status}`;
    throw new Error(`Instagram 액세스 토큰 교환 실패: ${detail}`);
  }

  const accessToken = tokenData.access_token;
  const tokenType = tokenData.token_type || "bearer";
  const expiresIn = typeof tokenData.expires_in === "number" ? tokenData.expires_in : null;

  // Best-effort lookup of Meta user and linked Instagram business accounts (never fails token exchange)
  let metaUser: { id: string; name?: string } | null = null;

  try {
    const meRes = await doFetch(`https://graph.facebook.com/${version}/me?fields=id,name`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (meRes.ok) {
      const me = (await meRes.json().catch(() => null)) as { id?: string; name?: string } | null;
      if (me?.id) metaUser = { id: me.id, name: me.name };
    }
  } catch {
    // ignore metadata lookup failure
  }

  const instagramAccounts = await fetchInstagramAccounts(accessToken, version, doFetch);

  return {
    accessToken,
    tokenType,
    expiresIn,
    obtainedAt: Date.now(),
    metaUser,
    instagramAccounts,
  };
}
