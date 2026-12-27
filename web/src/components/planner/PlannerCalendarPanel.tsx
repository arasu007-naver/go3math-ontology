"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, Copy } from "lucide-react";
import { api } from "@/lib/api";
import type { CalendarFeedDTO } from "@/lib/planner/plan";

const BUTTON =
  "rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-gray-200 hover:bg-white/10 disabled:opacity-50";

async function requestFeed(method: string, body?: unknown): Promise<CalendarFeedDTO> {
  const res = await api("/api/planner/calendar", {
    method,
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const data = (await res.json().catch(() => ({}))) as { feed?: CalendarFeedDTO; error?: string };
  if (!res.ok) throw new Error(data.error ?? "캘린더 요청을 처리하지 못했습니다.");
  return data.feed ?? null;
}

export default function PlannerCalendarPanel() {
  const [feed, setFeed] = useState<CalendarFeedDTO | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState<"POST" | "DELETE" | null>(null);

  useEffect(() => {
    let cancelled = false;
    requestFeed("GET")
      .then((f) => !cancelled && setFeed(f))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  const run = async (method: string, body?: unknown) => {
    setBusy(true);
    setError(null);
    setCopied(false);
    setConfirming(null);
    try {
      setFeed(await requestFeed(method, body));
    } catch (e) {
      setError(e instanceof Error ? e.message : "캘린더 요청을 처리하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const url = feed ? `${window.location.origin}${feed.path}` : "";
  const webcal = url.replace(/^https?:/, "webcal:");
  const reachable = url.startsWith("https://");
  const outlook = (host: string) =>
    `https://${host}/calendar/0/addfromweb?url=${encodeURIComponent(url)}&name=${encodeURIComponent("수학 플래너")}`;
  const services = [
    { id: "google", label: "구글 캘린더", href: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}` },
    { id: "apple", label: "애플 캘린더", href: webcal },
    { id: "outlook", label: "Outlook(개인)", href: outlook("outlook.live.com") },
    { id: "office", label: "Outlook(회사·학교)", href: outlook("outlook.office.com") },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("주소를 복사하지 못했습니다. 주소를 직접 선택해 복사해 주세요.");
    }
  };

  return (
    <section
      data-testid="planner-calendar"
      className="glass rounded-2xl border border-white/10 bg-[#121824]/70 p-4 sm:p-5 space-y-3 text-xs text-gray-300"
    >
      <h2 className="flex items-center gap-2 text-sm font-bold text-white">
        <CalendarDays className="w-4 h-4 text-orange-400" />
        캘린더에서 보기
      </h2>
      {error && (
        <p role="alert" className="text-rose-300">
          {error}
        </p>
      )}
      {feed === null && (
        <div className="space-y-2">
          <p>내 일정을 구글, 애플, Microsoft 캘린더에서 볼 수 있습니다. 한 번 연결하면 새로 만들거나 바꾼 일정도 따라갑니다.</p>
          <button
            type="button"
            data-testid="planner-calendar-create"
            disabled={busy}
            onClick={() => run("POST")}
            className="rounded-lg bg-orange-500 px-3 py-2 font-bold text-white hover:bg-orange-400 disabled:opacity-50"
          >
            캘린더 연결하기
          </button>
        </div>
      )}
      {feed && (
        <>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noreferrer" data-testid={`planner-calendar-${s.id}`} className={BUTTON}>
                {s.label}
              </a>
            ))}
          </div>
          {!reachable && (
            <p className="text-amber-200">지금 주소는 https가 아니어서 캘린더 서비스가 읽지 못할 수 있습니다. 운영 주소에서 연결해 주세요.</p>
          )}
          <div className="flex items-center gap-2">
            <input
              readOnly
              aria-label="캘린더 구독 주소"
              data-testid="planner-calendar-url"
              value={url}
              onFocus={(e) => e.target.select()}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0f19] px-2.5 py-1.5 font-mono text-[11px] text-gray-300"
            />
            <button type="button" onClick={copy} className={`${BUTTON} inline-flex items-center gap-1`}>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "복사됨" : "주소 복사"}
            </button>
          </div>
          <label className="flex flex-wrap items-center gap-2">
            공부 시작 시각
            <input
              type="time"
              data-testid="planner-calendar-time"
              value={feed.startTime ?? ""}
              disabled={busy}
              onChange={(e) => run("PATCH", { startTime: e.target.value || null })}
              className="rounded-lg border border-white/10 bg-[#0b0f19] px-2 py-1 text-white [color-scheme:dark]"
            />
            <span className="text-gray-400">비워 두면 종일 일정으로 들어갑니다.</span>
          </label>
          <p className="text-gray-400">
            바뀐 일정은 캘린더 서비스가 주소를 다시 읽을 때 보입니다. 구글과 Outlook은 몇 시간에서 하루 넘게 걸릴 수 있습니다.
            완료 표시는 플래너에서만 할 수 있습니다. 이 주소를 아는 사람은 누구나 일정을 볼 수 있으니 공유하지 마세요.
          </p>
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {confirming === "POST"
                  ? "주소를 바꾸면 이미 연결한 캘린더는 다시 연결해야 합니다."
                  : "연결을 끊으면 캘린더에서 일정이 더 이상 갱신되지 않습니다."}
              </span>
              <button type="button" disabled={busy} data-testid="planner-calendar-confirm" onClick={() => run(confirming)} className={BUTTON}>
                {confirming === "POST" ? "주소 바꾸기" : "연결 끊기"}
              </button>
              <button type="button" onClick={() => setConfirming(null)} className={BUTTON}>
                취소
              </button>
            </div>
          ) : (
            <div className="flex gap-3 text-[11px] text-gray-500">
              <button type="button" onClick={() => setConfirming("POST")} className="hover:text-white">
                새 주소로 바꾸기
              </button>
              <button type="button" data-testid="planner-calendar-remove" onClick={() => setConfirming("DELETE")} className="hover:text-rose-300">
                연결 끊기
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
