import type { InstagramOAuthMessage, InstagramTokenResult } from "./instagramOAuthTypes.ts";
import { INSTAGRAM_OAUTH_MESSAGE_TYPE } from "./instagramOAuthTypes.ts";

// 콜백 페이지: 교환 결과에 따라 opener 알림·자동 닫기를 결정한다(UI 와 분리해 테스트한다).
export type CallbackOutcome = { status: "success"; hasOpener: boolean } | { status: "error"; error: string; hasOpener: boolean };

export async function runInstagramCallback(p: {
  search: string;
  exchange: (body: { code: string; state: string | null }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
  opener: { closed: boolean; postMessage: (m: unknown, origin: string) => void } | null;
  origin: string;
  close: () => void;
}): Promise<CallbackOutcome> {
  const params = new URLSearchParams(p.search);
  const code = params.get("code");
  const state = params.get("state");
  const oauthError = params.get("error");
  const desc = params.get("error_description") || params.get("error_reason");
  const hasOpener = Boolean(p.opener && !p.opener.closed);
  const notify = (payload: { ok: true; token: InstagramTokenResult } | { ok: false; error: string }) => {
    if (p.opener && !p.opener.closed) p.opener.postMessage({ type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ...payload }, p.origin);
  };
  const fail = (error: string, notifyMsg = error): CallbackOutcome => {
    notify({ ok: false, error: notifyMsg });
    return { status: "error", error, hasOpener };
  };
  if (oauthError) {
    const msg = desc ? `${oauthError}: ${desc}` : oauthError;
    return fail(`Instagram 로그인이 취소되었거나 실패했습니다 (${msg}).`, msg);
  }
  if (!code) return fail("인가 코드(code)가 없습니다. Chat Agent의 'instagram token' 버튼으로 다시 시도하세요.");
  try {
    const res = await p.exchange({ code, state });
    const data = (await res.json().catch(() => ({}))) as { token?: InstagramTokenResult; error?: string };
    if (!res.ok || !data.token) throw new Error(data.error || `토큰 발급 실패 (HTTP ${res.status})`);
    notify({ ok: true, token: data.token });
    if (hasOpener) p.close();
    return { status: "success", hasOpener };
  } catch (err) {
    return fail(err instanceof Error ? err.message : String(err));
  }
}

// ChatAgentModal: 팝업에서 온 메시지 처리. 성공이면 아직 열린 팝업을 닫는다.
export type PopupMessageResult =
  | { kind: "ignore" }
  | { kind: "success"; token: InstagramTokenResult }
  | { kind: "error"; error: string };

export function handleInstagramMessage(data: InstagramOAuthMessage | null, popup: { closed: boolean; close: () => void } | null): PopupMessageResult {
  if (!data || data.type !== INSTAGRAM_OAUTH_MESSAGE_TYPE) return { kind: "ignore" };
  if (data.ok) {
    if (popup && !popup.closed) popup.close();
    return { kind: "success", token: data.token };
  }
  return { kind: "error", error: data.error || "Instagram 로그인에 실패했습니다." };
}
