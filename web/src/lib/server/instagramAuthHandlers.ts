import {
  exchangeInstagramCode,
  fetchInstagramAccounts,
  getInstagramOAuthConfig,
  INSTAGRAM_STATE_COOKIE,
  INSTAGRAM_TOKEN_COOKIE,
  verifyOAuthState,
  type StoredInstagramToken,
} from "./instagramOAuth.ts";
import {
  deleteUserInstagramToken,
  loadUserInstagramToken,
  saveUserInstagramToken,
  type InstagramTokenStore,
} from "./instagramTokenStore.ts";

// 라우트에서 next/headers·"@/" 에 기대지 않고 테스트할 수 있도록 분리한 순수 핸들러.
export type HandlerResult = { status: number; body: unknown; deleteCookies: string[] };

const result = (status: number, body: unknown, deleteCookies: string[] = []): HandlerResult => ({ status, body, deleteCookies });

export async function handleInstagramExchange(p: {
  userId: string;
  request: Request;
  body: { code?: string; state?: string };
  stateCookie: string | undefined;
  store?: InstagramTokenStore;
  exchange?: typeof exchangeInstagramCode;
}): Promise<HandlerResult> {
  const code = p.body.code?.trim();
  const state = p.body.state?.trim();
  if (!code) return result(400, { error: "인가 코드(code)가 전달되지 않았습니다." });

  const verified = verifyOAuthState(p.stateCookie, state);
  if (!verified) {
    return result(400, { error: "OAuth 상태(state) 검증에 실패했거나 만료되었습니다. 다시 시도하세요." }, [INSTAGRAM_STATE_COOKIE]);
  }

  const cfg = getInstagramOAuthConfig(p.request);
  let token: StoredInstagramToken;
  try {
    token = await (p.exchange ?? exchangeInstagramCode)({
      code,
      redirectUri: verified.redirectUri,
      appId: cfg.appId,
      appSecret: cfg.appSecret,
      graphVersion: cfg.graphVersion,
    });
  } catch (err) {
    return result(502, { error: err instanceof Error ? err.message : String(err) }, [INSTAGRAM_STATE_COOKIE]);
  }
  try {
    await saveUserInstagramToken(p.userId, token, p.store);
  } catch (saveErr) {
    console.error("instagram token save failed:", saveErr instanceof Error ? saveErr.name : "error");
    return result(502, { error: "Instagram 토큰을 저장하지 못했습니다." }, [INSTAGRAM_STATE_COOKIE]);
  }
  return result(200, { ok: true, token, redirectUri: verified.redirectUri }, [INSTAGRAM_STATE_COOKIE, INSTAGRAM_TOKEN_COOKIE]);
}

export async function handleInstagramTokenGet(p: { userId: string; request: Request; store?: InstagramTokenStore }): Promise<HandlerResult> {
  const token = await loadUserInstagramToken(p.userId, p.store);
  const cfg = getInstagramOAuthConfig(p.request);
  return result(200, {
    connected: Boolean(token),
    token,
    config: { appId: cfg.appId, configId: cfg.configId, redirectUri: cfg.redirectUri, hasAppSecret: Boolean(cfg.appSecret) },
  });
}

export async function handleInstagramTokenDelete(p: { userId: string; store?: InstagramTokenStore }): Promise<HandlerResult> {
  try {
    await deleteUserInstagramToken(p.userId, p.store);
  } catch {
    return result(502, { error: "Instagram 토큰을 삭제하지 못했습니다." });
  }
  return result(200, { ok: true }, [INSTAGRAM_TOKEN_COOKIE]);
}

// 게시용 자격 증명: 요청 쿠키는 보지 않고 현재 사용자의 저장 토큰만 쓴다.
// 저장할 때 계정을 찾지 못한 토큰은 지금 다시 찾아본다(재로그인 없이 쓸 수 있게).
export async function instagramLoginOf(userId: string, graphVersion: string, store?: InstagramTokenStore, lookup = fetchInstagramAccounts) {
  const token = await loadUserInstagramToken(userId, store);
  if (!token) return null;
  const instagramAccounts = token.instagramAccounts?.length ? token.instagramAccounts : await lookup(token.accessToken, graphVersion);
  return { token: { ...token, instagramAccounts }, graphVersion };
}
