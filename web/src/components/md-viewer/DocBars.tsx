"use client";

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

// md-viewer·md2cartoon 공용: 상단 문서 목록 / 직접 로드한 파일 Pagination 영역
export type DocEntry = { id: string; name: string; main_stem: string; status: string };
export type DirectEntry = { key: string; name: string; updated_at: string; size_bytes: number };

const chipClass = (active: boolean) =>
  `flex items-center gap-1 text-xs font-semibold border rounded-full px-3 py-1 shadow-sm transition-colors ${
    active ? "border-orange-500 bg-orange-500/20 text-orange-300 font-bold" : "border-white/10 bg-white/5 text-gray-300 hover:border-white/30 hover:text-orange-400"
  }`;

function Pager({ page, totalPages, loading, onPage, testIdPrefix }: { page: number; totalPages: number; loading: boolean; onPage: (p: number) => void; testIdPrefix?: string }) {
  return (
    <div className="flex items-center border-2 border-white/30 rounded-lg overflow-hidden">
      <button
        type="button"
        data-testid={testIdPrefix ? `${testIdPrefix}-prev` : undefined}
        onClick={() => page > 1 && onPage(page - 1)}
        disabled={page <= 1 || loading}
        className="p-1.5 hover:bg-white/10 transition-colors disabled:opacity-40 border-r border-white/30 text-blue-400"
        title="이전 페이지"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        data-testid={testIdPrefix ? `${testIdPrefix}-next` : undefined}
        onClick={() => page < totalPages && onPage(page + 1)}
        disabled={page >= totalPages || loading}
        className="p-1.5 hover:bg-white/10 transition-colors disabled:opacity-40 text-blue-400"
        title="다음 페이지"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export function DocListBar(p: {
  entries: DocEntry[]; loading: boolean; selectedId: string | null; chipLoadingId: string | null; onSelect: (e: DocEntry) => void;
  showKinds: boolean; docKind: "main" | "commentary"; kindLoading: "main" | "commentary" | null; onSelectKind: (k: "main" | "commentary") => void;
  totalItems: number; currentPage: number; totalPages: number; onPage: (page: number) => void;
}) {
  return (
    <header className="glass px-4 py-3 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shrink-0 shadow-lg">
      <div className="flex flex-col gap-2 max-w-[70%]">
        <div className="flex flex-wrap items-center gap-2">
          {p.loading ? (
            <div className="flex items-center gap-2 text-gray-400 text-xs py-1">
              <Loader2 size={14} className="animate-spin" />
              로딩 중...
            </div>
          ) : p.entries.length === 0 ? (
            <div className="text-gray-400 text-xs py-1">등록된 문서가 없습니다.</div>
          ) : (
            p.entries.map((entry) => (
              <button key={entry.id} type="button" aria-pressed={p.selectedId === entry.id} onClick={() => p.onSelect(entry)} className={chipClass(p.selectedId === entry.id)} title={entry.name}>
                {p.chipLoadingId === entry.id && <Loader2 size={12} className="animate-spin shrink-0" />}
                {entry.main_stem || entry.name}
              </button>
            ))
          )}
        </div>
        {p.showKinds && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["main", "본문 문서"],
                ["commentary", "해설 문서"],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                data-testid={`md-doc-kind-${kind}`}
                aria-pressed={p.docKind === kind}
                disabled={!!p.chipLoadingId || !!p.kindLoading}
                onClick={() => p.onSelectKind(kind)}
                className={`${chipClass(p.docKind === kind)} disabled:opacity-60`}
              >
                {p.kindLoading === kind && <Loader2 size={12} className="animate-spin shrink-0" />}
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
        <span className="text-xs text-gray-400 font-medium">
          전체 {p.totalItems}개 ({p.currentPage}/{p.totalPages || 1} 페이지)
        </span>
        <Pager page={p.currentPage} totalPages={p.totalPages} loading={p.loading} onPage={p.onPage} />
      </div>
    </header>
  );
}

export function DirectFilesBar(p: {
  entries: DirectEntry[]; loading: boolean; selectedKey: string | null; chipLoadingKey: string | null; onSelect: (e: DirectEntry) => void;
  total: number; page: number; totalPages: number; onPage: (page: number) => void;
}) {
  return (
    <div data-testid="md-direct-files" className="glass px-4 py-3 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shrink-0 shadow-lg">
      <div className="flex flex-wrap items-center gap-2 max-w-[70%]">
        <span className="text-[11px] text-gray-400 font-semibold">직접 로드한 파일</span>
        {p.loading ? (
          <div className="flex items-center gap-2 text-gray-400 text-xs py-1">
            <Loader2 size={14} className="animate-spin" />
            로딩 중...
          </div>
        ) : p.entries.length === 0 ? (
          <div className="text-gray-400 text-xs py-1">직접 로드한 파일이 없습니다.</div>
        ) : (
          p.entries.map((entry) => (
            <button
              key={entry.key}
              type="button"
              data-testid="md-direct-file-chip"
              data-key={entry.key}
              aria-pressed={p.selectedKey === entry.key}
              onClick={() => p.onSelect(entry)}
              className={chipClass(p.selectedKey === entry.key)}
              title={`${entry.name} · ${new Date(entry.updated_at).toLocaleString()}`}
            >
              {p.chipLoadingKey === entry.key && <Loader2 size={12} className="animate-spin shrink-0" />}
              {entry.name}
            </button>
          ))
        )}
      </div>
      <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
        <span data-testid="md-direct-files-pageinfo" className="text-xs text-gray-400 font-medium">
          전체 {p.total}개 ({p.page}/{p.totalPages || 1} 페이지)
        </span>
        <Pager page={p.page} totalPages={p.totalPages} loading={p.loading} onPage={p.onPage} testIdPrefix="md-direct-files" />
      </div>
    </div>
  );
}
