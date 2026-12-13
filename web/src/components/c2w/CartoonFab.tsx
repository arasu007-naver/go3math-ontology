"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LayoutPanelLeft } from "lucide-react";
import { api } from "@/lib/api";

// 개념 목록의 카툰 FAB(수정 요청 버튼 왼쪽). 누르면 이 개념으로 c2w 를 시작하고(묶음 → 개요 → 스크립트 → 검증),
// script_review(사람 승인 대기)까지 진행 상태를 폴링해 보여 준 뒤 검토 화면 /concept2webtoon 으로 잇는다.

export const C2W_STATUS_LABEL: Record<string, string> = {
  none: "시작 전",
  pending: "대기",
  bundled: "묶음 완료",
  outlined: "개요 완료",
  scripted: "스크립트 완료",
  verify_failed: "검증 실패 · 사람 검토",
  script_review: "스크립트 승인 대기",
  script_approved: "스크립트 승인됨",
  rendered: "패널 생성 완료",
  composed: "합성 완료",
  qa_review: "게시 승인 대기",
  approved: "게시 승인됨",
  published: "게시 완료",
  rejected: "반려",
  error: "오류",
  skipped_no_content: "본문 없음(건너뜀)",
  paused: "일시정지(예산)",
};

type JobView = { conceptId: number; status: string; running: boolean; mode: string | null; error: string | null; reasons: string[] };
export type C2wJobState = { busy: boolean; job: JobView | null; msg: string | null; err: boolean };

export function useC2wJob(target: number | { conceptId: number }) {
  const body = JSON.stringify(typeof target === "number" ? { legacyId: target } : { conceptId: target.conceptId });
  const failLabel = typeof target === "number" ? "웹툰 시작 실패" : "웹툰 소스 추가 실패";
  const [s, setS] = useState<C2wJobState>({ busy: false, job: null, msg: null, err: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const poll = useCallback((conceptId: number) => {
    timer.current = setTimeout(async () => {
      try {
        const r = await api(`/api/c2w/jobs/${conceptId}`);
        const job = (await r.json()) as JobView;
        if (!r.ok) throw new Error((job as unknown as { error?: string }).error);
        setS((p) => ({ ...p, job, busy: job.running }));
        if (job.running) poll(conceptId);
      } catch (e) {
        setS((p) => ({ ...p, busy: false, err: true, msg: e instanceof Error && e.message ? e.message : "상태 조회 실패" }));
      }
    }, 1500);
  }, []);

  const start = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (s.busy) return;
      setS({ busy: true, job: null, msg: null, err: false });
      try {
        const r = await api("/api/c2w/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body });
        const d = (await r.json().catch(() => ({}))) as { job?: JobView; message?: string; error?: string };
        if (!r.ok || !d.job) {
          setS({ busy: false, job: null, msg: d.error || `${failLabel} (HTTP ${r.status})`, err: true });
          return;
        }
        setS({ busy: d.job.running, job: d.job, msg: d.message ?? null, err: false });
        if (d.job.running) poll(d.job.conceptId);
      } catch {
        setS({ busy: false, job: null, msg: `${failLabel} (네트워크 오류)`, err: true });
      }
    },
    [body, failLabel, poll, s.busy]
  );
  return { state: s, start };
}

export function CartoonFabButton({ state, onClick, className = "" }: { state: C2wJobState; onClick: (e: React.MouseEvent) => void; className?: string }) {
  const done = !!state.job && !state.job.running && !state.err;
  return (
    <button
      type="button"
      aria-label="개념 웹툰 만들기"
      title="개념 웹툰 만들기"
      data-testid="c2w-start"
      onClick={onClick}
      disabled={state.busy}
      className={`flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm shadow-orange-500/30 hover:bg-orange-400 disabled:opacity-50 ${state.busy ? "animate-pulse" : ""} ${className}`}
    >
      <LayoutPanelLeft size={18} strokeWidth={3} fill={done ? "currentColor" : "none"} />
    </button>
  );
}

export function C2wStatusLine({ state }: { state: C2wJobState }) {
  if (!state.job && !state.msg) return null;
  const j = state.job;
  const label = j ? C2W_STATUS_LABEL[j.status] ?? j.status : null;
  return (
    <p data-testid="c2w-status" className={`text-[10px] mt-1 ${state.err ? "text-red-400" : "text-sky-300"}`}>
      {j && (
        <>
          웹툰: {label}
          {j.running && " · 진행 중…"}
          {j.mode === "dry_run" && " (dry-run)"}
          {j.mode === "mock" && " (모킹)"}
          {j.error && ` · ${j.error}`}{" "}
          <Link href={`/concept2webtoon?concept=${j.conceptId}`} className="underline text-orange-300" onClick={(e) => e.stopPropagation()}>
            검토 화면 →
          </Link>
        </>
      )}
      {!j && state.msg}
      {j && state.msg && !j.running && <span className="text-gray-500"> {state.msg}</span>}
    </p>
  );
}
