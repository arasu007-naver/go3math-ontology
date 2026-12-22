"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { runInstagramCallback } from "@/lib/instagramPopupFlow";

export default function Carton2InstagramCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState<string>("");
  const [hasOpener, setHasOpener] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    // 주소창에 인가 코드가 남지 않도록 정리한다.
    const search = window.location.search;
    if (search) window.history.replaceState(null, "", window.location.pathname);

    void (async () => {
      await Promise.resolve();
      const out = await runInstagramCallback({
        search,
        exchange: (body) =>
          api("/api/instagram/auth/exchange", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }),
        opener: window.opener,
        origin: window.location.origin,
        close: () => window.close(),
      });
      setHasOpener(out.hasOpener);
      if (out.status === "error") setError(out.error);
      setStatus(out.status);
    })();
  }, []);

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

        {status === "success" && (
          <div className="space-y-3">
            <p data-testid="instagram-callback-success" className="text-xs text-emerald-400 font-semibold">
              {hasOpener ? "저장했습니다. 창을 닫는 중…" : "Instagram 토큰을 저장했습니다."}
            </p>
            {!hasOpener && (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white"
              >
                홈으로 이동
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
