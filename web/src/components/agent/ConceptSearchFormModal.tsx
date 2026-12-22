"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import MathView from "@/components/MathView";
import UnitChanger from "@/components/graph/UnitChanger";
import { api } from "@/lib/api";

type ConceptItem = {
  id: string;
  nodeType: string;
  title: string;
  subtitle: string;
  unitId?: string;
  unitName?: string;
};

export default function ConceptSearchFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [items, setItems] = useState<ConceptItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastQuery = useRef("");
  const reqSeq = useRef(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function search(q: string) {
    const seq = ++reqSeq.current;
    setLoading(true);
    setError(null);
    try {
      const r = await api(`/api/graph/search?q=${encodeURIComponent(q)}&limit=100`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? `검색 실패 (HTTP ${r.status})`);
      if (seq !== reqSeq.current) return;
      setItems(((d.items ?? []) as ConceptItem[]).filter((i) => i.nodeType === "concept"));
    } catch (e) {
      if (seq !== reqSeq.current) return;
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    lastQuery.current = q;
    void search(q);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        data-testid="concept-search-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-[min(640px,92vw)] max-h-[80vh] flex flex-col rounded-xl border border-white/10 bg-[#14161c] shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
          <h2 className="text-sm font-bold text-gray-100">개념 검색</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-col min-h-0 p-3 gap-3">
          <form onSubmit={onSubmit} className="flex items-center gap-2">
            <input
              data-testid="concept-search-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="개념 제목 또는 #원본번호"
              className="flex-1 rounded bg-black/40 border border-white/10 px-2.5 py-1.5 text-xs text-gray-200"
            />
            <button
              type="submit"
              data-testid="concept-search-submit"
              aria-label="검색"
              disabled={loading}
              className="p-1.5 rounded border border-white/15 text-gray-200 hover:bg-white/10 disabled:opacity-40"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-2">
            {loading && <p className="text-xs text-gray-400">검색 중…</p>}
            {error && <p className="text-xs text-red-400">{error}</p>}
            {!loading && !error && items === null && (
              <p className="text-xs text-gray-500">개념 제목이나 #원본번호로 검색하세요.</p>
            )}
            {!loading && !error && items?.length === 0 && (
              <p className="text-xs text-gray-400">검색 결과가 없습니다</p>
            )}
            {items?.map((it) => (
              <div
                key={it.id}
                data-testid="concept-search-item"
                className="rounded-lg border border-white/10 bg-black/30 p-2.5 space-y-1"
              >
                <MathView text={it.title} className="text-xs text-gray-100 break-words" />
                <p className="text-[10px] text-gray-500">{it.subtitle.split(" · ")[0].split(" → ")[0]}</p>
                <div className="flex items-center justify-between gap-2">
                  <span data-testid="concept-search-unit" className="text-[11px] text-sky-300">
                    {it.unitName ?? it.unitId ?? "단원 없음"}
                  </span>
                </div>
                <UnitChanger
                  className="-mt-5"
                  conceptId={Number(it.id.replace(/^concept:/, ""))}
                  currentUnitId={it.unitId ?? null}
                  onChanged={() => search(lastQuery.current)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
