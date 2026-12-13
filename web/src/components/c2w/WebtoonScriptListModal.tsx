"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

export type ManuscriptItem = {
  scriptId: number;
  conceptId: number;
  conceptTitle: string;
  version: number;
  manuscriptTitle: string;
  manuscript: string;
  scriptTitle: string | null;
  episodeCount: number;
  panelCount: number;
  manualEdit: boolean;
  isCurrent: boolean;
  createdAt: string;
};

const PAGE_SIZE = 10;
const plain = (s: string | null | undefined) => (s ?? "").replace(/<[^>]*>/g, "").trim();

// 이전 작업(원고 스크립트 + 생성된 스크립트) 목록 모달
export default function WebtoonScriptListModal({ onClose, onPick }: { onClose: () => void; onPick: (item: ManuscriptItem) => void }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: ManuscriptItem[]; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api(`/api/c2w/manuscripts?page=${p}&pageSize=${PAGE_SIZE}`);
      const body = (await res.json().catch(() => null)) as { items?: ManuscriptItem[]; total?: number; error?: string } | null;
      if (!res.ok || !body?.items) {
        setError(body?.error ?? `목록을 불러오지 못했습니다 (HTTP ${res.status})`);
        return;
      }
      setData({ items: body.items, total: body.total ?? 0 });
      setPage(p);
    } catch {
      setError("목록을 불러오지 못했습니다 (네트워크 오류)");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1); // eslint-disable-line react-hooks/set-state-in-effect -- 열리면 첫 페이지를 읽는다
  }, [load]);

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));
  const btn = "px-2 py-0.5 rounded border border-white/10 text-[11px] text-gray-300 hover:bg-white/10 disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={onClose} data-testid="c2w-script-list-modal">
      <div className="glass bg-[#0f1420] rounded-2xl w-full max-w-3xl p-5 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-200">이전 작업 목록</h2>
          <button type="button" onClick={onClose} data-testid="c2w-script-list-close" className={btn}>
            닫기
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-end gap-1" data-testid="c2w-script-list-pager">
            <button type="button" disabled={loading || page <= 1} onClick={() => void load(page - 1)} data-testid="c2w-script-list-prev" className={btn}>
              이전
            </button>
            <span className="text-[11px] text-gray-300" data-testid="c2w-script-list-page">{page} / {totalPages}</span>
            <button type="button" disabled={loading || page >= totalPages} onClick={() => void load(page + 1)} data-testid="c2w-script-list-next" className={btn}>
              다음
            </button>
          </div>
          {error && <p className="text-[12px] text-red-400">{error}</p>}
          <ul className="max-h-[60vh] overflow-y-auto divide-y divide-white/5" data-testid="c2w-script-list">
            {data && data.items.length === 0 && <li className="p-3 text-xs text-gray-500">저장된 원고 작업이 없습니다.</li>}
            {data?.items.map((it) => (
              <li key={it.scriptId}>
                <button type="button" onClick={() => onPick(it)} data-testid="c2w-script-list-item" data-script-id={it.scriptId} className="w-full text-left grid grid-cols-2 gap-2 px-2 py-2 hover:bg-white/5">
                  <div className="min-w-0" data-testid="c2w-script-list-manuscript">
                    <p className="text-xs font-bold text-gray-100 truncate">{it.manuscriptTitle}</p>
                    <p className="text-[10px] text-gray-400 truncate">#{it.conceptId} {plain(it.conceptTitle)}</p>
                    <p className="text-[10px] text-gray-500">{new Date(it.createdAt).toLocaleString("ko-KR")}</p>
                  </div>
                  <div className="min-w-0" data-testid="c2w-script-list-script">
                    <p className="text-xs text-gray-200 truncate">{it.scriptTitle ?? "제목 없음"} <span className="text-gray-500 font-mono">v{it.version}</span></p>
                    <p className="text-[10px] text-gray-400">
                      에피소드 {it.episodeCount}개 · 패널 {it.panelCount}장
                      {it.manualEdit && <span className="ml-1 text-amber-300">(사람 수정)</span>}
                      {it.isCurrent && <span className="ml-1 text-emerald-300">현재</span>}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
