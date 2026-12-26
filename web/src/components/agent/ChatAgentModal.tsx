"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Copy, Database, Eye, EyeOff, Loader2, MessageCircle, Trash2, X } from "lucide-react";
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

type KgCacheWarmSummary = {
  ok: true;
  backend: "redis" | "memory";
  redisReachable: boolean;
  version: number;
  warmedAt: string;
  durationMs: number;
  ttlSec: number;
  prunedKeys?: number;
  counts: {
    tree: number;
    chapterConcepts: number;
    chapterQuestions: number;
    conceptProblems: number;
    totalKeys: number;
  };
};

type KgCacheStatusPayload = {
  backend: "redis" | "memory";
  redisReachable: boolean;
  pingLatencyMs: number;
  pingError?: string;
  version: number;
  lastWarm: KgCacheWarmSummary | null;
};

function formatTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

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
  const [cacheBusy, setCacheBusy] = useState(false);
  const [cacheError, setCacheError] = useState<string | null>(null);
  const [cacheStatus, setCacheStatus] = useState<KgCacheStatusPayload | null>(null);
  const [lastWarm, setLastWarm] = useState<KgCacheWarmSummary | null>(null);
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
    void (async () => {
      try {
        const res = await api("/api/math-ontology/cache-warm");
        if (!res.ok || cancelled) return;
        const data = (await res.json().catch(() => null)) as KgCacheStatusPayload | null;
        if (cancelled || !data) return;
        setCacheStatus(data);
        if (data.lastWarm) setLastWarm(data.lastWarm);
      } catch {
        // ignore initial cache status fetch failure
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

  async function handleCacheKg() {
    if (cacheBusy) return;
    setCacheBusy(true);
    setCacheError(null);
    try {
      const res = await api("/api/math-ontology/cache-warm", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as
        | KgCacheWarmSummary
        | { error?: string };
      if (!res.ok || !("ok" in data)) {
        setCacheError(
          ("error" in data && data.error) || `KG 캐싱 실패 (HTTP ${res.status})`
        );
      } else {
        setLastWarm(data);
        setCacheStatus((prev) => ({
          backend: data.backend,
          redisReachable: data.redisReachable,
          pingLatencyMs: prev?.pingLatencyMs ?? 0,
          version: data.version,
          lastWarm: data,
        }));
      }
    } catch {
      setCacheError("KG 캐싱 실패 (네트워크 오류)");
    } finally {
      setCacheBusy(false);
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
            <button
              type="button"
              data-testid="chat-agent-cache-kg"
              onClick={() => void handleCacheKg()}
              disabled={cacheBusy}
              title="Knowledge Graph DB 전체를 Redis에 덮어써서 캐싱합니다 (TTL 없음)"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                lastWarm?.redisReachable
                  ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-100 hover:bg-emerald-500/30"
                  : "border-sky-500/40 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25"
              } disabled:opacity-50`}
            >
              {cacheBusy ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Database className="w-3 h-3" />
              )}
              <span>{cacheBusy ? "Cache KG 중…" : "Cache KG"}</span>
            </button>
          </div>

          {cacheError && (
            <p data-testid="chat-agent-cache-kg-error" className="text-[11px] text-red-400 break-words">
              {cacheError}
            </p>
          )}

          {(lastWarm || cacheStatus) && (
            <div
              data-testid="chat-agent-cache-kg-box"
              className="rounded-lg border border-white/10 bg-black/35 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-sky-300 flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  <span>KG Redis Cache</span>
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    (lastWarm?.redisReachable ?? cacheStatus?.redisReachable)
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  }`}
                >
                  {(lastWarm?.redisReachable ?? cacheStatus?.redisReachable)
                    ? `REDIS v${lastWarm?.version ?? cacheStatus?.version ?? 0}`
                    : `MEMORY v${lastWarm?.version ?? cacheStatus?.version ?? 0}`}
                </span>
              </div>
              {lastWarm ? (
                <>
                  <p className="text-[10px] text-gray-200 leading-relaxed">
                    총 <strong className="text-white">{lastWarm.counts.totalKeys.toLocaleString()}</strong>개 키 덮어쓰기 완료{" "}
                    <span className="text-gray-400">
                      ({(lastWarm.durationMs / 1000).toFixed(2)}s · {formatTimeShort(lastWarm.warmedAt)} · TTL 없음)
                    </span>
                  </p>
                  <p className="text-[10px] text-gray-400">
                    트리 {lastWarm.counts.tree} · 단원개념 {lastWarm.counts.chapterConcepts} · 단원문제{" "}
                    {lastWarm.counts.chapterQuestions} · 개념예제 {lastWarm.counts.conceptProblems}
                  </p>
                </>
              ) : (
                <p className="text-[10px] text-gray-400">
                  {cacheStatus?.redisReachable
                    ? `Redis 연결됨 (${cacheStatus.pingLatencyMs}ms) · Cache KG 버튼으로 전체 적재`
                    : `Redis 미연결${cacheStatus?.pingError ? ` (${cacheStatus.pingError})` : ""} · 인메모리 폴백`}
                </p>
              )}
            </div>
          )}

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
