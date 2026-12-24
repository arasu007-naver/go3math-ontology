"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CAPTION_MAX, validateCaption } from "@/lib/instagram/carousel";
import { slideSummary } from "@/lib/instagram/labels";
import { buttonState, isReady, notConfiguredText } from "@/lib/instagram/publishButtonState";
import { INSTAGRAM_OAUTH_MESSAGE_TYPE, INSTAGRAM_TOKEN_CHANGED_EVENT } from "@/lib/instagramOAuthTypes";

type Post = { id: number; version: number; status: "publishing" | "published" | "failed"; permalink: string | null; error: string | null; createdAt: string; currentVersion: boolean };
type State = {
  configured: boolean;
  hasToken?: boolean;
  notConfiguredReason: string | null;
  accounts: { id: string; label: string }[];
  item: { title: string; version: number; panelCount: number; slideCount: number; panelsPerSlide: number; blocked: string | null; blockedMessage?: string | null };
  defaultCaption: string;
  latest: Post | null;
  published: { version: number; permalink: string | null }[];
};

// 게시된 카툰 한 편을 인스타그램 캐러셀로 올리는 공용 버튼 + 확인 창(c2w 뷰어·md 카툰 보기가 함께 쓴다)
export default function InstagramPublishButton({ source, itemId, testId, disabled, label = "instagram" }: { source: "c2w" | "md2cartoon"; itemId: number; testId: string; disabled?: boolean; label?: string }) {
  const [st, setSt] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [accountId, setAccountId] = useState("");
  const [license, setLicense] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const alive = useRef(true);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/instagram/posts?source=${source}&id=${itemId}`);
      const j = await r.json();
      if (!alive.current) return null;
      if (!r.ok) { setSt(null); return null; }
      setSt(j as State);
      return j as State;
    } catch {
      return null;
    }
  }, [source, itemId]);

  useEffect(() => {
    alive.current = true;
    const t = setTimeout(() => void load(), 0);
    return () => { alive.current = false; clearTimeout(t); };
  }, [load]);

  // Chat Agent 에서 Instagram 로그인이 끝나면 버튼 상태를 다시 읽는다
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === INSTAGRAM_OAUTH_MESSAGE_TYPE && e.data.ok) void load();
    };
    const onChanged = () => void load();
    window.addEventListener("message", onMessage);
    window.addEventListener(INSTAGRAM_TOKEN_CHANGED_EVENT, onChanged);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener(INSTAGRAM_TOKEN_CHANGED_EVENT, onChanged);
    };
  }, [load]);

  const publishing = st?.latest?.status === "publishing";
  useEffect(() => {
    if (!publishing) return;
    const t = setInterval(() => void load(), 2000);
    return () => clearInterval(t);
  }, [publishing, load]);

  const latest = st?.latest ?? null;
  const done = latest?.status === "published" && latest.currentVersion;
  const prev = st?.published.find((p) => p.version !== st.item.version) ?? null;
  const prevOnly = !!prev && !(latest?.status === "published" && latest.currentVersion);
  const blocked = st ? !!st.item.blocked || st.item.slideCount === 0 : false;
  const capOk = validateCaption(caption).ok;

  const openDialog = async () => {
    const s = await load(); // 그사이 로그인 계정이 바뀌었거나 해제됐을 수 있다
    if (!s || !isReady(s)) return;
    setCaption(s.defaultCaption);
    setAccountId(s.accounts.length === 1 ? s.accounts[0].id : "");
    setLicense(false);
    setErr(null);
    setOpen(true);
  };
  const confirm = async () => {
    if (!st) return;
    setSending(true);
    setErr(null);
    try {
      const r = await fetch("/api/instagram/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, id: itemId, caption, licenseConfirmed: license, allowRepost: prevOnly, ...(accountId ? { accountId } : {}) }),
      });
      const j = await r.json();
      if (r.status === 202) { setOpen(false); await load(); } else setErr(String(j.error ?? "게시하지 못했습니다."));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "게시하지 못했습니다.");
    } finally {
      setSending(false);
    }
  };

  const { disabled: btnDisabled, title } = buttonState({ st, disabled, publishing, done: !!done });

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" data-testid={testId} disabled={btnDisabled} title={title} onClick={() => void openDialog()} className="shrink-0 rounded border border-white/20 px-2 py-0.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-40">
        {label}
      </button>
      {publishing && <span data-testid="ig-status" role="status" className="text-xs text-gray-300">인스타그램에 게시 중…</span>}
      {done && (
        <span data-testid="ig-status" role="status" className="text-xs text-gray-300">
          인스타그램에 게시됨{" "}
          {latest?.permalink && <a data-testid="ig-permalink" href={latest.permalink} target="_blank" rel="noopener noreferrer" className="text-sky-300 underline">링크</a>}
        </span>
      )}
      {latest?.status === "failed" && <span data-testid="ig-status" role="alert" className="text-xs text-red-300">지난 게시 실패({new Date(latest.createdAt).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" })}): {latest.error ?? "알 수 없는 오류"} · 버튼을 눌러 다시 게시할 수 있습니다</span>}
      {open && st && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div role="dialog" aria-modal="true" aria-label="인스타그램 게시" data-testid="ig-dialog" className="w-full max-w-lg space-y-3 rounded-lg border border-white/20 bg-gray-900 p-4 text-sm text-gray-100">
            <h2 className="font-semibold">인스타그램에 게시</h2>
            <p>{st.item.title} <span className="text-xs text-gray-400">v{st.item.version}</span></p>
            <p className="text-xs text-gray-300">
              {slideSummary(st.item.panelCount, st.item.slideCount)}
              {st.item.panelsPerSlide > 1 && ` · 패널 ${st.item.panelsPerSlide}개씩 한 장에 묶습니다`}
            </p>
            {notConfiguredText(st) && <p data-testid="ig-not-configured" role="alert" className="text-xs text-amber-300">{notConfiguredText(st)}</p>}
            {blocked && <p className="text-xs text-red-300" role="alert">{st.item.blockedMessage || "게시할 슬라이드가 없습니다."}</p>}
            {st.accounts.length > 0 && (
              <label className="block text-xs text-gray-300">
                게시할 계정
                <select data-testid="ig-account" value={accountId} onChange={(e) => setAccountId(e.target.value)} className="mt-1 w-full rounded border border-white/20 bg-gray-800 p-2 text-sm text-gray-100">
                  {st.accounts.length > 1 && <option value="">계정을 선택하세요</option>}
                  {st.accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </select>
              </label>
            )}
            <label className="block text-xs text-gray-300">
              캡션
              <textarea data-testid="ig-caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={5} className="mt-1 w-full rounded border border-white/20 bg-gray-800 p-2 text-sm text-gray-100" />
            </label>
            <p className={`text-xs ${capOk ? "text-gray-400" : "text-red-300"}`}>{caption.trim().length} / {CAPTION_MAX}자{!capOk && ` · ${validateCaption(caption).error}`}</p>
            <label className="flex items-start gap-2 text-xs">
              <input type="checkbox" data-testid="ig-license-check" checked={license} onChange={(e) => setLicense(e.target.checked)} className="mt-0.5" />
              <span>docs/c2w-licensing.md의 &apos;확인 필요&apos; 항목(생성 이미지 상업적 이용·글꼴·기출문제)을 확인했습니다</span>
            </label>
            {prevOnly && prev && (
              <p className="text-xs text-amber-300">
                v{prev.version}이(가) 이미 게시되어 있습니다
                {prev.permalink && <>(<a href={prev.permalink} target="_blank" rel="noopener noreferrer" className="underline">링크</a>)</>}. 새 게시물로 올립니다
              </p>
            )}
            {err && <p className="text-xs text-red-300" role="alert">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" data-testid="ig-cancel" onClick={() => setOpen(false)} className="rounded border border-white/20 px-3 py-1 text-xs hover:bg-white/10">취소</button>
              <button type="button" data-testid="ig-confirm" disabled={!st.configured || !license || (st.accounts.length > 0 && !accountId) || !capOk || blocked || sending} onClick={() => void confirm()} className="rounded bg-sky-600 px-3 py-1 text-xs text-white disabled:opacity-40">게시</button>
            </div>
          </div>
        </div>
      )}
    </span>
  );
}
