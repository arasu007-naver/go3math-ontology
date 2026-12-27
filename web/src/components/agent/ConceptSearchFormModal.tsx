"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import MathView from "@/components/MathView";
import UnitChanger from "@/components/graph/UnitChanger";
import { api } from "@/lib/api";
import {
  TRACK_META,
  type ChapterConceptsResponse,
  type OntologyChapterDTO,
  type OntologyConceptDTO,
  type OntologyTrackId,
  type OntologyTreeResponse,
} from "@/lib/mathOntology";

// Module-level cache for `/api/math-ontology/tree` so repeated opens are instant.
let cachedTree: OntologyTreeResponse | null = null;
let inflightTree: Promise<OntologyTreeResponse> | null = null;

async function fetchTreeCached(): Promise<OntologyTreeResponse> {
  if (cachedTree) return cachedTree;
  if (!inflightTree) {
    inflightTree = api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<OntologyTreeResponse> & { error?: string };
        if (!res.ok || !Array.isArray(data.tracks)) {
          throw new Error(data.error || `온톨로지 트리 조회 실패 (HTTP ${res.status})`);
        }
        cachedTree = data as OntologyTreeResponse;
        return cachedTree;
      })
      .finally(() => {
        inflightTree = null;
      });
  }
  return inflightTree;
}

const chipCls = (active: boolean) =>
  `px-2.5 py-1 rounded-full border text-[11px] ${
    active
      ? "border-sky-400 bg-sky-500/20 text-sky-200"
      : "border-white/15 text-gray-300 hover:bg-white/10"
  }`;

type ConceptItem = {
  id: string;
  nodeType: string;
  title: string;
  subtitle: string;
  unitId?: string;
  unitName?: string;
};

export default function ConceptSearchFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <ConceptSearchFormModalInner onClose={onClose} />;
}

function ConceptSearchFormModalInner({ onClose }: { onClose: () => void }) {
  const [input, setInput] = useState("");
  const [items, setItems] = useState<ConceptItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastQuery = useRef("");
  const reqSeq = useRef(0);

  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [trackId, setTrackId] = useState<OntologyTrackId | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [chapter, setChapter] = useState<OntologyChapterDTO | null>(null);
  const [concepts, setConcepts] = useState<OntologyConceptDTO[] | null>(null);
  const [chLoading, setChLoading] = useState(false);
  const [chError, setChError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [view, setView] = useState<"search" | "chapter">("search");
  const chSeq = useRef(0);

  useEffect(() => {
    let alive = true;
    fetchTreeCached()
      .then((t) => alive && setTree(t))
      .catch((e) => alive && setTreeError(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
  }, []);

  const track = useMemo(() => tree?.tracks.find((t) => t.id === trackId) ?? null, [tree, trackId]);
  const subjects = useMemo(
    () => (track ? [...track.subjects].sort((a, b) => a.order - b.order) : []),
    [track],
  );
  const subject = subjects.find((s) => s.id === subjectId) ?? null;
  const chapters = useMemo(
    () => (subject ? [...subject.chapters].sort((a, b) => a.order - b.order) : []),
    [subject],
  );

  function resetChapter() {
    chSeq.current++;
    setChapter(null);
    setConcepts(null);
    setChError(null);
    setChLoading(false);
    setExpandedId(null);
    setView("search");
  }

  function pickTrack(id: OntologyTrackId) {
    if (id === trackId) return;
    resetChapter();
    setSubjectId(null);
    setTrackId(id);
  }

  function pickSubject(id: string) {
    if (id === subjectId) return;
    resetChapter();
    setSubjectId(id);
  }

  async function loadChapter(ch: OntologyChapterDTO, tid: OntologyTrackId, refresh = false) {
    const seq = ++chSeq.current;
    setChLoading(true);
    setChError(null);
    try {
      const r = await api(
        `/api/math-ontology/chapter-concepts?unitId=${encodeURIComponent(ch.unitId)}&track=${tid}${refresh ? "&refresh=1" : ""}`,
      );
      const d = (await r.json().catch(() => ({}))) as Partial<ChapterConceptsResponse> & { error?: string };
      if (!r.ok) throw new Error(d.error ?? `개념 조회 실패 (HTTP ${r.status})`);
      if (seq !== chSeq.current) return;
      setConcepts(d.concepts ?? []);
    } catch (e) {
      if (seq !== chSeq.current) return;
      setChError(e instanceof Error ? e.message : String(e));
    } finally {
      if (seq === chSeq.current) setChLoading(false);
    }
  }

  function pickChapter(ch: OntologyChapterDTO) {
    if (!trackId) return;
    if (chapter?.id === ch.id && view === "search") {
      setView("chapter");
      return;
    }
    setChapter(ch);
    setConcepts(null);
    setExpandedId(null);
    setView("chapter");
    void loadChapter(ch, trackId);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
    setView("search");
    void search(q);
  }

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
          <div className="space-y-1.5">
            {!tree && !treeError && <p className="text-xs text-gray-400">과정 불러오는 중…</p>}
            {treeError && <p className="text-xs text-red-400">{treeError}</p>}
            {tree && (
              <div role="radiogroup" aria-label="과정" data-testid="concept-search-track-group" className="flex flex-wrap gap-1.5">
                {tree.tracks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={t.id === trackId}
                    data-testid={`concept-search-track-${t.id}`}
                    onClick={() => pickTrack(t.id)}
                    className={chipCls(t.id === trackId)}
                  >
                    {TRACK_META[t.id]?.name ?? t.name}
                  </button>
                ))}
              </div>
            )}
            {track && (
              <div className="flex flex-wrap gap-1.5">
                {subjects.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === subjectId}
                    data-testid={`concept-search-subject-${s.id}`}
                    onClick={() => pickSubject(s.id)}
                    className={chipCls(s.id === subjectId)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}
            {subject && (
              <div className="flex flex-wrap gap-1.5">
                {chapters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={c.id === chapter?.id && view === "chapter"}
                    data-testid={`concept-search-chapter-${c.unitId}`}
                    onClick={() => pickChapter(c)}
                    className={chipCls(c.id === chapter?.id && view === "chapter")}
                  >
                    {c.name}
                    <span className="ml-1 text-[9px] text-gray-500">{c.conceptCount}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-2">
            {view === "chapter" && chapter && (
              <>
                {chLoading && <p className="text-xs text-gray-400">불러오는 중…</p>}
                {chError && <p className="text-xs text-red-400">{chError}</p>}
                {!chLoading && !chError && concepts?.length === 0 && (
                  <p className="text-xs text-gray-400">이 단원에 개념이 없습니다</p>
                )}
                {!chError &&
                  concepts?.map((c) => {
                    const expanded = expandedId === c.id;
                    const html = c.statementHtml || "";
                    return (
                      <div
                        key={c.id}
                        data-testid="concept-search-chapter-concept"
                        className="rounded-lg border border-white/10 bg-black/30"
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          data-testid={`concept-search-chapter-concept-toggle-${c.id}`}
                          onClick={() => setExpandedId(expanded ? null : c.id)}
                          className="w-full flex items-center justify-between gap-2 p-2.5 text-left"
                        >
                          <MathView text={c.title} className="text-xs text-gray-100 break-words" />
                          <span className="shrink-0 text-[10px] text-gray-500">예제 {c.exampleCount}개</span>
                        </button>
                        {expanded && (
                          <div
                            data-testid={`concept-search-chapter-concept-detail-${c.id}`}
                            className="border-t border-white/10 p-2.5 space-y-2"
                          >
                            {html ? (
                              <MathView text={html} html className="text-xs text-gray-200" />
                            ) : c.statementPreview ? (
                              <MathView text={c.statementPreview} className="text-xs text-gray-200" />
                            ) : (
                              <p className="text-xs text-gray-500">개념 설명이 등록되어 있지 않습니다.</p>
                            )}
                            <UnitChanger
                              conceptId={c.id}
                              currentUnitId={c.unitId}
                              onChanged={() => (trackId ? loadChapter(chapter, trackId, true) : Promise.resolve())}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
              </>
            )}
            {view === "search" && loading && <p className="text-xs text-gray-400">검색 중…</p>}
            {view === "search" && error && <p className="text-xs text-red-400">{error}</p>}
            {view === "search" && !loading && !error && items === null && (
              <p className="text-xs text-gray-500">개념 제목이나 #원본번호로 검색하세요.</p>
            )}
            {view === "search" && !loading && !error && items?.length === 0 && (
              <p className="text-xs text-gray-400">검색 결과가 없습니다</p>
            )}
            {view === "search" && items?.map((it) => (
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
