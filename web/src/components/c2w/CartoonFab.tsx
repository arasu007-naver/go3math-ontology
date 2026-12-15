"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { LayoutPanelLeft } from "lucide-react";
import { api } from "@/lib/api";

// 개념 목록의 카툰 FAB(수정 요청 버튼 왼쪽). 누르면 이 개념을 concept2webtoon 목록(c2w.concept_job pending)에 추가만 하고
// 작업은 시작하지 않는다. 결과와 검토 화면 /concept2webtoon 링크를 보여 준다.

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

type QueueItem = { conceptId: number; legacyId: number | null; title: string | null; status: string };
export type C2wAddState = { busy: boolean; item: QueueItem | null; added: boolean; msg: string | null; err: boolean };

export function useC2wAdd(target: number | { conceptId: number }) {
  const body = JSON.stringify(typeof target === "number" ? { legacyId: target } : { conceptId: target.conceptId });
  const [s, setS] = useState<C2wAddState>({ busy: false, item: null, added: false, msg: null, err: false });
  const busyRef = useRef(false);

  const start = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (busyRef.current) return;
      busyRef.current = true;
      setS({ busy: true, item: null, added: false, msg: null, err: false });
      try {
        const r = await api("/api/c2w/queue", { method: "POST", headers: { "Content-Type": "application/json" }, body });
        const d = (await r.json().catch(() => ({}))) as { item?: QueueItem; added?: boolean; message?: string; error?: string };
        if (!r.ok || !d.item) {
          setS({ busy: false, item: null, added: false, msg: d.error || `목록 추가 실패 (HTTP ${r.status})`, err: true });
          return;
        }
        setS({ busy: false, item: d.item, added: !!d.added, msg: d.message ?? null, err: false });
      } catch {
        setS({ busy: false, item: null, added: false, msg: "목록 추가 실패 (네트워크 오류)", err: true });
      } finally {
        busyRef.current = false;
      }
    },
    [body]
  );
  return { state: s, start };
}

export function CartoonFabButton({ state, onClick, className = "" }: { state: C2wAddState; onClick: (e: React.MouseEvent) => void; className?: string }) {
  const done = !!state.item && !state.err;
  return (
    <button
      type="button"
      aria-label="웹툰 목록에 추가"
      title="웹툰 목록에 추가"
      data-testid="c2w-start"
      onClick={onClick}
      disabled={state.busy}
      className={`flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm shadow-orange-500/30 hover:bg-orange-400 disabled:opacity-50 ${state.busy ? "animate-pulse" : ""} ${className}`}
    >
      <LayoutPanelLeft size={18} strokeWidth={3} fill={done ? "currentColor" : "none"} />
    </button>
  );
}

export function C2wStatusLine({ state }: { state: C2wAddState }) {
  if (!state.item && !(state.err && state.msg)) return null;
  const it = state.item;
  return (
    <p data-testid="c2w-status" className={`text-[10px] mt-1 ${state.err ? "text-red-400" : "text-sky-300"}`}>
      {it ? (
        <>
          웹툰 목록: {state.added ? "추가됨" : `이미 있음 (${C2W_STATUS_LABEL[it.status] ?? it.status})`}{" "}
          <Link href={`/concept2webtoon?concept=${it.conceptId}`} className="underline text-orange-300" onClick={(e) => e.stopPropagation()}>
            검토 화면 →
          </Link>
        </>
      ) : (
        state.msg
      )}
    </p>
  );
}
