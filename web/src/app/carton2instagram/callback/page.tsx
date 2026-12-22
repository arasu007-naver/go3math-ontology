"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy } from "lucide-react";
import { api } from "@/lib/api";
import {
  INSTAGRAM_OAUTH_MESSAGE_TYPE,
  type InstagramTokenResult,
} from "@/lib/instagramOAuthTypes";

export default function Carton2InstagramCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [token, setToken] = useState<InstagramTokenResult | null>(null);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [hasOpener, setHasOpener] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    const oauthError = params.get("error");
    const oauthErrorDesc = params.get("error_description") || params.get("error_reason");

    // 주소창에 인가 코드가 남지 않도록 정리한다.
    if (window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    const notifyOpener = (payload: { ok: true; token: InstagramTokenResult } | { ok: false; error: string }) => {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({ type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ...payload }, window.location.origin);
      }
    };

    void (async () => {
      await Promise.resolve();
      setHasOpener(Boolean(window.opener && !window.opener.closed));

      if (oauthError) {
        const msg = oauthErrorDesc ? `${oauthError}: ${oauthErrorDesc}` : oauthError;
        setError(`Instagram 로그인이 취소되었거나 실패했습니다 (${msg}).`);
        setStatus("error");
        notifyOpener({ ok: false, error: msg });
        return;
      }

      if (!code) {
        const msg = "인가 코드(code)가 없습니다. Chat Agent의 'instagram token' 버튼으로 다시 시도하세요.";
        setError(msg);
        setStatus("error");
        notifyOpener({ ok: false, error: msg });
        return;
      }

      try {
        const res = await api("/api/instagram/auth/exchange", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, state }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          token?: InstagramTokenResult;
          error?: string;
        };
        if (!res.ok || !data.token) {
          throw new Error(data.error || `토큰 발급 실패 (HTTP ${res.status})`);
        }
        setToken(data.token);
        setStatus("success");
        notifyOpener({ ok: true, token: data.token });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg);
        setStatus("error");
        notifyOpener({ ok: false, error: msg });
      }
    })();
  }, []);

  async function copyToken() {
    if (!token?.accessToken) return;
    await navigator.clipboard.writeText(token.accessToken);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="flex-1 flex items-center justify-center p-4 bg-[#0d0f14] text-gray-100">
      <div
        data-testid="carton2instagram-callback"
        className="w-full max-w-lg rounded-xl border border-white/10 bg-[#14161c] p-5 shadow-2xl space-y-4"
      >
        <div className="space-y-1">
          <h1 className="text-sm font-bold text-gray-100">Instagram Access Token Callback</h1>
          <p className="text-[11px] text-gray-400">/carton2instagram/callback</p>
        </div>

        {status === "loading" && (
          <p className="text-xs text-gray-300">Instagram 인가 코드를 액세스 토큰으로 교환하고 있습니다…</p>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <p data-testid="instagram-callback-error" className="text-xs text-red-400 break-words">
              {error}
            </p>
            <div className="flex gap-2">
              {hasOpener ? (
                <button
                  type="button"
                  onClick={() => window.close()}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-gray-200 hover:bg-white/10"
                >
                  창 닫기
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-gray-200 hover:bg-white/10"
                >
                  홈으로 이동
                </button>
              )}
            </div>
          </div>
        )}

        {status === "success" && token && (
          <div className="space-y-3">
            <p className="text-xs text-emerald-400 font-semibold">
              Instagram 액세스 토큰을 성공적으로 발급받아 저장했습니다.
            </p>

            {token.instagramAccounts && token.instagramAccounts.length > 0 && (
              <div className="rounded-lg border border-white/10 bg-black/30 p-2.5 text-xs space-y-1">
                <p className="text-[11px] font-semibold text-gray-300">연결된 Instagram 계정</p>
                {token.instagramAccounts.map((acc) => (
                  <p key={acc.id} className="text-[11px] text-sky-300">
                    {acc.username ? `@${acc.username}` : acc.name || acc.id} (ID: {acc.id})
                  </p>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-400">Access Token</span>
                <button
                  type="button"
                  onClick={copyToken}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-white/15 text-[11px] text-gray-200 hover:bg-white/10"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? "복사됨" : "복사"}
                </button>
              </div>
              <textarea
                readOnly
                value={token.accessToken}
                rows={3}
                data-testid="instagram-callback-token"
                className="w-full rounded-lg border border-white/10 bg-black/40 p-2 text-[11px] font-mono text-gray-200 break-all"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-gray-500">
                {token.expiresIn ? `만료: 약 ${Math.round(token.expiresIn / 3600)}시간` : "만료: 시스템 사용자 토큰(장기/무기한)"}
              </span>
              {hasOpener ? (
                <button
                  type="button"
                  onClick={() => window.close()}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white"
                >
                  창 닫기
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white"
                >
                  홈으로 이동
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
