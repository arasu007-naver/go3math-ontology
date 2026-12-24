"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Copy, Eye, EyeOff, MessageCircle, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { INSTAGRAM_TOKEN_CHANGED_EVENT } from "@/lib/instagramOAuthTypes";
import { handleInstagramMessage } from "@/lib/instagramPopupFlow";
import {
  type InstagramOAuthMessage,
  type InstagramTokenResult,
} from "@/lib/instagramOAuthTypes";
import ConceptSearchFormModal from "./ConceptSearchFormModal";

type InstagramTokenStatusResponse = {
  connected?: boolean;
  token?: InstagramTokenResult | null;
  config?: {
    appId?: string;
    configId?: string;
    redirectUri?: string;
    hasAppSecret?: boolean;
  };
};

function maskToken(token: string): string {
  if (token.length <= 16) return "••••••••";
  return `${token.slice(0, 10)}••••••••${token.slice(-6)}`;
}

export default function ChatAgentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [igToken, setIgToken] = useState<InstagramTokenResult | null>(null);
  const [igRedirectUri, setIgRedirectUri] = useState<string>("");
  const [hasAppSecret, setHasAppSecret] = useState<boolean>(true);
  const [igLoading, setIgLoading] = useState(false);
  const [igError, setIgError] = useState<string | null>(null);
  const [showRawToken, setShowRawToken] = useState(false);
  const [copied, setCopied] = useState(false);
  const popupTimerRef = useRef<number | null>(null);
  const popupRef = useRef<Window | null>(null);

  if (!open && searchOpen) setSearchOpen(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await api("/api/instagram/auth/token");
        if (!res.ok || cancelled) return;
        const data = (await res.json().catch(() => ({}))) as InstagramTokenStatusResponse;
        if (cancelled) return;
        setIgToken(data.token ?? null);
        setIgRedirectUri(data.config?.redirectUri ?? "");
        setHasAppSecret(data.config?.hasAppSecret ?? true);
      } catch {
        // ignore initial status fetch failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const r = handleInstagramMessage(event.data as InstagramOAuthMessage | null, popupRef.current);
      if (r.kind === "ignore") return;

      if (popupTimerRef.current !== null) {
        window.clearInterval(popupTimerRef.current);
        popupTimerRef.current = null;
      }
      setIgLoading(false);
      if (r.kind === "success") {
        popupRef.current = null;
        setIgToken(r.token);
        window.dispatchEvent(new CustomEvent(INSTAGRAM_TOKEN_CHANGED_EVENT));
        setIgError(null);
      } else {
        setIgError(r.error);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      if (popupTimerRef.current !== null) {
        window.clearInterval(popupTimerRef.current);
        popupTimerRef.current = null;
      }
    };
  }, []);

  function handleInstagramLogin() {
    setIgError(null);
    setIgLoading(true);
    const startUrl = new URL("/api/instagram/auth/start", window.location.origin).toString();
    const popup = window.open(startUrl, "instagram-oauth", "width=600,height=760,scrollbars=yes,resizable=yes");
    popupRef.current = popup;
    if (!popup) {
      window.location.assign(startUrl);
      return;
    }
    if (popupTimerRef.current !== null) {
      window.clearInterval(popupTimerRef.current);
    }
    popupTimerRef.current = window.setInterval(() => {
      if (popup.closed) {
        if (popupTimerRef.current !== null) {
          window.clearInterval(popupTimerRef.current);
          popupTimerRef.current = null;
        }
        setIgLoading(false);
      }
    }, 500);
  }

  async function handleCopyToken() {
    if (!igToken?.accessToken) return;
    await navigator.clipboard.writeText(igToken.accessToken);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function handleClearToken() {
    try {
      await api("/api/instagram/auth/token", { method: "DELETE" });
      setIgToken(null);
      window.dispatchEvent(new CustomEvent(INSTAGRAM_TOKEN_CHANGED_EVENT));
    } finally {
      setIgToken(null);
      setShowRawToken(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <div
        data-testid="chat-agent-modal"
        className="fixed bottom-20 right-6 z-[60] w-80 max-h-[70vh] flex flex-col rounded-xl border border-white/10 bg-[#14161c] shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
          <h2 className="text-sm font-bold text-gray-100">Chat Agent</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3 space-y-3 overflow-y-auto">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              data-testid="chat-agent-concept-search"
              onClick={() => setSearchOpen((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                searchOpen
                  ? "bg-orange-500/30 border-orange-500/50 text-orange-100"
                  : "border-white/15 text-gray-300 hover:bg-white/10"
              }`}
            >
              개념 검색
            </button>
            <button
              type="button"
              data-testid="chat-agent-instagram-token"
              onClick={handleInstagramLogin}
              disabled={igLoading}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                igToken
                  ? "bg-pink-500/20 border-pink-500/50 text-pink-100 hover:bg-pink-500/30"
                  : "border-white/15 text-gray-300 hover:bg-white/10"
              } disabled:opacity-50`}
            >
              {igLoading ? "instagram 로그인 중…" : "instagram token"}
            </button>
          </div>

          {!hasAppSecret && (
            <p className="text-[11px] text-amber-300/90 leading-relaxed">
              <code>META_APP_SECRET</code>이 <code>web/.env.local</code>에 설정되어 있어야 토큰 교환이 완료됩니다.
            </p>
          )}

          {igError && (
            <p data-testid="chat-agent-instagram-error" className="text-[11px] text-red-400 break-words">
              {igError}
            </p>
          )}

          {igToken ? (
            <div
              data-testid="chat-agent-instagram-token-box"
              className="rounded-lg border border-white/10 bg-black/35 p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-emerald-400">Instagram Access Token</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowRawToken((v) => !v)}
                    aria-label={showRawToken ? "토큰 숨기기" : "토큰 보기"}
                    className="p-1 rounded border border-white/10 text-gray-300 hover:bg-white/10"
                  >
                    {showRawToken ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyToken}
                    aria-label="토큰 복사"
                    className="p-1 rounded border border-white/10 text-gray-300 hover:bg-white/10"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearToken}
                    aria-label="토큰 삭제"
                    className="p-1 rounded border border-white/10 text-gray-400 hover:text-red-300 hover:bg-white/10"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-[10px] font-mono text-gray-200 break-all select-all">
                {showRawToken ? igToken.accessToken : maskToken(igToken.accessToken)}
              </p>
              {igToken.instagramAccounts && igToken.instagramAccounts.length > 0 && (
                <div className="space-y-0.5">
                  {igToken.instagramAccounts.map((acc) => (
                    <p key={acc.id} className="text-[10px] text-sky-300">
                      {acc.username ? `@${acc.username}` : acc.name || acc.id}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-500">도구를 고르세요.</p>
          )}

          {igRedirectUri && (
            <p className="text-[10px] text-gray-500 break-all">
              Redirect URL: <span className="font-mono text-gray-400">{igRedirectUri}</span>
            </p>
          )}
        </div>
      </div>
      <ConceptSearchFormModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function ChatAgentFab() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname?.startsWith("/login") || pathname?.startsWith("/carton2instagram/callback")) return null;
  return (
    <>
      <ChatAgentModal open={open} onClose={() => setOpen(false)} />
      <button
        type="button"
        data-testid="chat-agent-fab"
        aria-label="Chat Agent 열기"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-[60] w-12 h-12 rounded-full bg-orange-500 text-white shadow-lg flex items-center justify-center hover:bg-orange-400"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </>
  );
}
