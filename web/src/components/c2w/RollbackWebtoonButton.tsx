"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

// 뷰어에서 이전 게시 버전을 보고 있을 때: 이 버전을 새 버전으로 다시 게시(현재 버전은 내려감). 끝나면 현재 게시본으로 이동
export default function RollbackWebtoonButton({ conceptId, version, current }: { conceptId: number; version: number; current: number | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    if (!confirm(`v${version} 의 내용을 새 버전으로 다시 게시합니다.${current ? ` 현재 v${current} 는 내려갑니다(삭제되지 않음).` : ""} 계속할까요?`)) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await api(`/api/c2w/jobs/${conceptId}/rollback`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version }) });
      if (!res.ok) {
        setErr(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `HTTP ${res.status}`);
        return;
      }
      router.push(`/concept2webtoon/view/${conceptId}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" data-testid="c2w-rollback" disabled={busy} onClick={() => void run()} className="rounded-full bg-amber-500 px-2 py-0.5 font-semibold text-gray-900 hover:bg-amber-400 disabled:opacity-50">
        {busy ? "되돌리는 중…" : "이 버전으로 되돌리기"}
      </button>
      {err && <span className="text-red-400" data-testid="c2w-rollback-error">{err}</span>}
    </>
  );
}
