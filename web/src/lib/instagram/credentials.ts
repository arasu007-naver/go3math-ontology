import type { InstagramTokenResult } from "../instagramOAuthTypes.ts";

// 게시에 쓸 자격 증명 고르기(순수). Meta 로그인 토큰이 먼저, 없으면 .env 의 INSTAGRAM_ACCESS_TOKEN·INSTAGRAM_USER_ID.
// 로그인 토큰은 Facebook 토큰이라 graph.facebook.com 으로 보낸다. 토큰은 서버 안에서만 쓰고 응답에는 accounts(id·이름)만 싣는다.
export type IgAccount = { id: string; label: string };
export type IgLogin = { token: InstagramTokenResult; graphVersion: string };
export type IgAuth =
  | { ok: true; via: "login" | "env"; token: string; baseUrl: string; accounts: IgAccount[] }
  | { ok: false; reason: string };

type Env = Record<string, string | undefined>;

export function resolveInstagramAuth(env: Env, login: IgLogin | null, now = Date.now()): IgAuth {
  const t = login?.token;
  const live = !!t && (!t.expiresIn || t.obtainedAt + t.expiresIn * 1000 > now);
  const accounts = live ? (t.instagramAccounts ?? []).map((a) => ({ id: a.id, label: a.username ? `@${a.username}` : a.name || a.id })) : [];
  if (live && accounts.length) return { ok: true, via: "login", token: t.accessToken, baseUrl: `https://graph.facebook.com/${login!.graphVersion}`, accounts };
  if (env.INSTAGRAM_ACCESS_TOKEN && env.INSTAGRAM_USER_ID) {
    return { ok: true, via: "env", token: env.INSTAGRAM_ACCESS_TOKEN, baseUrl: env.INSTAGRAM_GRAPH_BASE || "https://graph.instagram.com/v24.0", accounts: [{ id: env.INSTAGRAM_USER_ID, label: `서버 설정 계정(${env.INSTAGRAM_USER_ID})` }] };
  }
  if (live) return { ok: false, reason: "로그인한 Meta 계정에 연결된 인스타그램 프로페셔널 계정이 없습니다." };
  return { ok: false, reason: t ? "Instagram 로그인이 만료되었습니다. Chat Agent에서 다시 로그인하세요." : "Chat Agent에서 Instagram 로그인을 먼저 하세요." };
}

// 올릴 계정: 하나뿐이면 생략할 수 있고, 여러 개면 반드시 골라야 한다. 목록에 없는 id 는 거절(null).
export function pickAccount(accounts: IgAccount[], id?: string): IgAccount | null {
  if (id === undefined) return accounts.length === 1 ? accounts[0] : null;
  return accounts.find((a) => a.id === id) ?? null;
}
