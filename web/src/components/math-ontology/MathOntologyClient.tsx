"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import RadialOntologyChart, {
  type ConceptFixStatus,
} from "@/components/math-ontology/RadialOntologyChart";
import ChapterNavigateModal, {
  type ChapterNavigateTarget,
} from "@/components/math-ontology/ChapterNavigateModal";
import ConceptCardStack, {
  type StackedConceptItem,
} from "@/components/math-ontology/ConceptCardStack";
import QuestionListDock from "@/components/math-ontology/QuestionListDock";
import type { ProblemTransferSuccessPayload } from "@/components/math-ontology/ProblemConceptTransferPanel";
import type {
  ChapterConceptsResponse,
  OntologyChapterDTO,
  OntologyConceptDTO,
  OntologySearchItem,
  OntologySearchResponse,
  OntologySubjectDTO,
  OntologyTrackDTO,
  OntologyTrackId,
  OntologyTreeResponse,
} from "@/lib/mathOntology";

const SEARCH_SCOPE_OPTIONS: readonly {
  value: OntologyTrackId | "all";
  label: string;
}[] = [
  { value: "basic", label: "기본 과정 (고등 제외)" },
  { value: "high", label: "고등학교 과정" },
  { value: "all", label: "전체" },
];

export default function MathOntologyClient() {
  const router = useRouter();

  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const [treeLoading, setTreeLoading] = useState(true);
  const [treeError, setTreeError] = useState<string | null>(null);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(["root:go3-math"])
  );
  const [loadingIds, setLoadingIds] = useState<Set<string>>(() => new Set());
  const [chapterConceptsMap, setChapterConceptsMap] = useState<
    Record<string, OntologyConceptDTO[]>
  >({});
  const [conceptFixStates, setConceptFixStates] = useState<
    Record<number, ConceptFixStatus>
  >({});
  const [fixToast, setFixToast] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [focusTargetId, setFocusTargetId] = useState<string | null>(null);
  const [focusToken, setFocusToken] = useState(0);

  // Modals & Modeless Overlays: Chapter navigation modal, left ConceptCardStack, right QuestionListDock
  const [navigateTarget, setNavigateTarget] =
    useState<ChapterNavigateTarget | null>(null);
  const [openConceptCards, setOpenConceptCards] = useState<
    StackedConceptItem[]
  >([]);
  const [highlightedConceptId, setHighlightedConceptId] = useState<
    number | null
  >(null);
  const [dockConcept, setDockConcept] = useState<{
    id: number;
    title: string;
  } | null>(null);

  // Concept search bar state
  const [searchScope, setSearchScope] = useState<OntologyTrackId | "all">("basic");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<OntologySearchItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs to avoid stale closure duplicates for lazy fetches and stable callbacks
  const chapterConceptsRef = useRef(chapterConceptsMap);
  const expandedIdsRef = useRef(expandedIds);

  useEffect(() => {
    chapterConceptsRef.current = chapterConceptsMap;
  }, [chapterConceptsMap]);

  useEffect(() => {
    expandedIdsRef.current = expandedIds;
  }, [expandedIds]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string, isError = false) => {
    setFixToast({ text, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setFixToast(null), 4000);
  }, []);

  // Load initial ontology tree
  useEffect(() => {
    let cancelled = false;
    api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `트리 조회 실패 (HTTP ${res.status})`);
        }
        if (!cancelled) setTree(data as OntologyTreeResponse);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setTreeError(
            err instanceof Error ? err.message : "온톨로지 트리를 불러오지 못했습니다."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setTreeLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close search dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!searchBoxRef.current?.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Debounced concept search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const params = new URLSearchParams({
          q: trimmed,
          track: searchScope,
          limit: "20",
        });
        const res = await api(`/api/math-ontology/search?${params.toString()}`);
        const data = (await res.json().catch(() => ({}))) as Partial<OntologySearchResponse> & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || `검색 실패 (HTTP ${res.status})`);
        }
        if (!cancelled) {
          setSearchResults(data.items ?? []);
          setSearchOpen(true);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setSearchError(
            err instanceof Error ? err.message : "개념 검색 중 오류가 발생했습니다."
          );
          setSearchResults([]);
        }
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, searchScope]);

  const setNodeLoading = useCallback((nodeId: string, loading: boolean) => {
    setLoadingIds((prev) => {
      const next = new Set(prev);
      if (loading) next.add(nodeId);
      else next.delete(nodeId);
      return next;
    });
  }, []);

  const ensureChapterConcepts = useCallback(
    async (chapter: OntologyChapterDTO): Promise<OntologyConceptDTO[]> => {
      const cached = chapterConceptsRef.current[chapter.unitId];
      if (cached) return cached;

      const nodeId = `chapter:${chapter.id}`;
      setNodeLoading(nodeId, true);
      try {
        const params = new URLSearchParams({
          unitId: chapter.unitId,
          track: chapter.trackId,
        });
        const res = await api(`/api/math-ontology/chapter-concepts?${params.toString()}`);
        const data = (await res.json().catch(() => ({}))) as Partial<ChapterConceptsResponse>;
        const concepts = res.ok && Array.isArray(data.concepts) ? data.concepts : [];
        setChapterConceptsMap((prev) => ({
          ...prev,
          [chapter.unitId]: concepts,
        }));
        return concepts;
      } catch {
        return [];
      } finally {
        setNodeLoading(nodeId, false);
      }
    },
    [setNodeLoading]
  );

  const handleToggleTrack = useCallback((track: OntologyTrackDTO) => {
    const nodeId = `track:${track.id}`;
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const handleToggleSubject = useCallback((subject: OntologySubjectDTO) => {
    const nodeId = `subject:${subject.id}`;
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const handleToggleChapter = useCallback(
    async (chapter: OntologyChapterDTO) => {
      const nodeId = `chapter:${chapter.id}`;
      if (expandedIdsRef.current.has(nodeId)) {
        setExpandedIds((prev) => {
          const next = new Set(prev);
          next.delete(nodeId);
          return next;
        });
        return;
      }
      await ensureChapterConcepts(chapter);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(nodeId);
        return next;
      });
    },
    [ensureChapterConcepts]
  );

  const handleToggleChapterSync = useCallback(
    (chapter: OntologyChapterDTO) => {
      void handleToggleChapter(chapter);
    },
    [handleToggleChapter]
  );

  const handleRequestConceptFix = useCallback(
    async (concept: OntologyConceptDTO) => {
      const legacyId = concept.sourceId;
      if (!Number.isInteger(legacyId) || legacyId <= 0) {
        showToast("원본 개념 ID가 없어 수정 요청을 보낼 수 없습니다.", true);
        return;
      }
      setConceptFixStates((prev) => ({
        ...prev,
        [concept.id]: { ...prev[concept.id], busy: true },
      }));
      try {
        const res = await api("/api/l2o/fix-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ legacyId }),
        });
        if (res.ok) {
          setConceptFixStates((prev) => ({
            ...prev,
            [concept.id]: { ok: true, msg: "수정 요청을 보냈습니다" },
          }));
          showToast(`"${concept.title}" (#${legacyId}) 수정 요청을 보냈습니다.`);
        } else {
          const errBody = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          const msg = errBody?.error || `수정 요청 실패 (HTTP ${res.status})`;
          setConceptFixStates((prev) => ({
            ...prev,
            [concept.id]: { err: true, msg },
          }));
          showToast(msg, true);
        }
      } catch {
        const msg = "수정 요청 실패 (네트워크 오류)";
        setConceptFixStates((prev) => ({
          ...prev,
          [concept.id]: { err: true, msg },
        }));
        showToast(msg, true);
      }
    },
    [showToast]
  );

  const handleRequestConceptFixSync = useCallback(
    (concept: OntologyConceptDTO) => {
      void handleRequestConceptFix(concept);
    },
    [handleRequestConceptFix]
  );

  const handleOpenConceptCard = useCallback(
    (
      concept: OntologyConceptDTO,
      chapter: OntologyChapterDTO,
      subject: OntologySubjectDTO,
      track: OntologyTrackDTO
    ) => {
      setSelectedNodeId(`concept:${concept.id}`);
      setOpenConceptCards((prev) => {
        if (prev.some((item) => item.concept.id === concept.id)) {
          return prev;
        }
        return [
          ...prev,
          {
            concept,
            trackId: track.id,
            subjectName: subject.name,
            chapterName: chapter.name,
          },
        ];
      });
      setHighlightedConceptId(concept.id);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => {
        setHighlightedConceptId((cur) => (cur === concept.id ? null : cur));
      }, 1600);
    },
    []
  );

  const handleCloseConceptCard = useCallback((conceptId: number) => {
    setOpenConceptCards((prev) =>
      prev.filter((item) => item.concept.id !== conceptId)
    );
    setHighlightedConceptId((cur) => (cur === conceptId ? null : cur));
  }, []);

  const handleClearAllConceptCards = useCallback(() => {
    setOpenConceptCards([]);
    setHighlightedConceptId(null);
  }, []);

  const handleOpenQuestionDock = useCallback((concept: OntologyConceptDTO) => {
    setSelectedNodeId(`concept:${concept.id}`);
    setDockConcept({
      id: concept.id,
      title: concept.title,
    });
  }, []);

  const handleProblemTransferred = useCallback(
    (result: ProblemTransferSuccessPayload) => {
      setChapterConceptsMap((prev) => {
        let changed = false;
        const next: Record<string, OntologyConceptDTO[]> = {};
        for (const [unitId, concepts] of Object.entries(prev)) {
          let arrChanged = false;
          const updated = concepts.map((c) => {
            if (c.id === result.fromConceptId) {
              arrChanged = true;
              return { ...c, exampleCount: result.fromConceptExampleCount };
            }
            if (c.id === result.toConceptId) {
              arrChanged = true;
              return { ...c, exampleCount: result.toConceptExampleCount };
            }
            return c;
          });
          if (arrChanged) changed = true;
          next[unitId] = arrChanged ? updated : concepts;
        }
        return changed ? next : prev;
      });

      setOpenConceptCards((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          if (item.concept.id === result.fromConceptId) {
            changed = true;
            return {
              ...item,
              concept: {
                ...item.concept,
                exampleCount: result.fromConceptExampleCount,
              },
            };
          }
          if (item.concept.id === result.toConceptId) {
            changed = true;
            return {
              ...item,
              concept: {
                ...item.concept,
                exampleCount: result.toConceptExampleCount,
              },
            };
          }
          return item;
        });
        return changed ? next : prev;
      });

      setSearchResults((prev) => {
        if (prev.length === 0) return prev;
        let changed = false;
        const next = prev.map((item) => {
          if (item.conceptId === result.fromConceptId) {
            changed = true;
            return { ...item, exampleCount: result.fromConceptExampleCount };
          }
          if (item.conceptId === result.toConceptId) {
            changed = true;
            return { ...item, exampleCount: result.toConceptExampleCount };
          }
          return item;
        });
        return changed ? next : prev;
      });

      showToast(
        `${result.externalId} 예제를 '${result.toConceptTitle}' 개념으로 전이했습니다.`
      );
    },
    [showToast]
  );

  const handleSwitchDockConcept = useCallback(
    (concept: { id: number; title: string }) => {
      setDockConcept({ id: concept.id, title: concept.title });
      setSelectedNodeId(`concept:${concept.id}`);
    },
    []
  );

  const handleClickChapterProblems = useCallback(
    (
      chapter: OntologyChapterDTO,
      subject: OntologySubjectDTO,
      track: OntologyTrackDTO
    ) => {
      setNavigateTarget({ track, subject, chapter });
    },
    []
  );

  const handleConfirmNavigate = useCallback(
    (target: ChapterNavigateTarget) => {
      setNavigateTarget(null);
      router.push(`/chapter-questions?unitId=${encodeURIComponent(target.chapter.unitId)}`);
    },
    [router]
  );

  const handleResetExpansion = useCallback(() => {
    setExpandedIds(new Set(["root:go3-math"]));
    setSelectedNodeId(null);
    setFocusTargetId(null);
  }, []);

  const handleSelectSearchResult = useCallback(
    async (item: OntologySearchItem) => {
      setSearchOpen(false);
      if (!tree) return;

      const track = tree.tracks.find((t) => t.id === item.trackId);
      const subject = track?.subjects.find((s) => s.id === item.subjectId);
      const chapter = subject?.chapters.find(
        (c) => c.id === item.chapterId || c.unitId === item.chapterId
      );
      if (!track || !subject || !chapter) return;

      await ensureChapterConcepts(chapter);
      const conceptNodeId = `concept:${item.conceptId}`;
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(tree.root.id);
        next.add(`track:${track.id}`);
        next.add(`subject:${subject.id}`);
        next.add(`chapter:${chapter.id}`);
        return next;
      });
      setSelectedNodeId(conceptNodeId);
      setFocusTargetId(conceptNodeId);
      setFocusToken((t) => t + 1);
    },
    [tree, ensureChapterConcepts]
  );

  return (
    <main className="flex-1 min-h-0 flex flex-col w-full px-4 sm:px-6 py-3 gap-3 overflow-hidden">
      {/* Top Search & Curriculum Summary Bar */}
      <section className="glass rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shrink-0 relative z-30">
        {/* Search Input + Scope Filter */}
        <div
          ref={searchBoxRef}
          className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 relative"
        >
          {/* Scope Chips */}
          <div
            role="radiogroup"
            aria-label="개념 검색 과정 범위"
            className="inline-flex items-center rounded-xl bg-black/30 border border-white/10 p-0.5 shrink-0"
          >
            {SEARCH_SCOPE_OPTIONS.map((opt) => {
              const active = searchScope === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  data-testid={`search-scope-${opt.value}`}
                  onClick={() => setSearchScope(opt.value)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    active
                      ? opt.value === "basic"
                        ? "bg-sky-500/25 text-sky-200 border border-sky-400/40"
                        : opt.value === "high"
                        ? "bg-orange-500/25 text-orange-200 border border-orange-400/40"
                        : "bg-white/15 text-white border border-white/25"
                      : "text-gray-400 hover:text-gray-200 border border-transparent"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-testid="ontology-concept-search-input"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim()) {
                  setSearchOpen(true);
                } else {
                  setSearchResults([]);
                  setSearchError(null);
                  setSearchLoading(false);
                  setSearchOpen(false);
                }
              }}
              onFocus={() => {
                if (searchQuery.trim()) setSearchOpen(true);
              }}
              placeholder={
                searchScope === "basic"
                  ? "기본 과정(중1~3) 개념 검색... (예: 소인수분해, 일차함수, 피타고라스)"
                  : searchScope === "high"
                  ? "고등학교 과정 개념 검색... (예: 다항식, 미분계수, 확률분포)"
                  : "전체 과정 개념 검색..."
              }
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-[#0d1117]/90 border border-white/12 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-orange-400/60 transition-colors"
            />
            {searchLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-orange-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            ) : (
              searchQuery && (
                <button
                  type="button"
                  aria-label="검색어 지우기"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )
            )}

            {/* Search Results Dropdown */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div
                data-testid="ontology-search-results"
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-xl border border-white/15 bg-[#121824]/98 backdrop-blur-xl shadow-2xl shadow-black/80 max-h-[380px] overflow-y-auto divide-y divide-white/5"
              >
                {searchError ? (
                  <div className="p-3 text-xs text-red-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{searchError}</span>
                  </div>
                ) : searchLoading && searchResults.length === 0 ? (
                  <div className="p-4 text-xs text-gray-400 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-orange-400" />
                    <span>개념을 검색하는 중...</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-4 text-xs text-gray-400 text-center">
                    &ldquo;{searchQuery.trim()}&rdquo;에 해당하는 개념이 없습니다.
                  </div>
                ) : (
                  searchResults.map((item) => {
                    const isBasic = item.trackId === "basic";
                    return (
                      <button
                        key={`${item.trackId}-${item.chapterId}-${item.conceptId}`}
                        type="button"
                        data-testid={`search-result-concept-${item.conceptId}`}
                        onClick={() => void handleSelectSearchResult(item)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-white/[0.06] transition-colors space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">
                            {item.title}
                          </span>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              isBasic
                                ? "border-sky-400/35 bg-sky-500/15 text-sky-200"
                                : "border-orange-400/35 bg-orange-500/15 text-orange-200"
                            }`}
                          >
                            예제 {item.exampleCount}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 truncate">
                          <span className={isBasic ? "text-sky-300" : "text-orange-300"}>
                            {item.trackName}
                          </span>
                          <ChevronRight className="w-3 h-3 shrink-0 text-gray-600" />
                          <span>{item.subjectName}</span>
                          <ChevronRight className="w-3 h-3 shrink-0 text-gray-600" />
                          <span className="truncate">{item.chapterName}</span>
                        </div>
                        {item.statementPreview && (
                          <p className="text-[11px] text-gray-400 line-clamp-1">
                            {item.statementPreview}
                          </p>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Curriculum Summary Pills */}
        {tree && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 rounded-xl border border-sky-500/25 bg-sky-500/10 text-[10px] text-sky-200 font-medium">
              기본 과정 <span className="font-bold text-white">{tree.stats.basicSubjects}</span>과목 ·{" "}
              <span className="font-bold text-white">{tree.stats.basicChapters}</span>단원 ·{" "}
              <span className="font-bold text-white">{tree.stats.basicConcepts}</span>개념
            </div>
            <div className="px-2.5 py-1 rounded-xl border border-orange-500/25 bg-orange-500/10 text-[10px] text-orange-200 font-medium">
              고등학교 <span className="font-bold text-white">{tree.stats.highSubjects}</span>과목 ·{" "}
              <span className="font-bold text-white">{tree.stats.highChapters}</span>단원 ·{" "}
              <span className="font-bold text-white">{tree.stats.highConcepts}</span>개념
            </div>
          </div>
        )}
      </section>

      {/* Full-Height (100%) Hierarchical Radial Chart */}
      <section
        aria-label="Go3 Math 계층형 방사형 차트"
        className="flex-1 min-h-0 w-full relative"
      >
        {treeLoading ? (
          <div className="h-full rounded-2xl border border-white/10 bg-[#0d1117] flex flex-col items-center justify-center gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
            <p className="text-xs font-medium">Go3 Math 온톨로지 트리를 불러오는 중...</p>
          </div>
        ) : treeError || !tree ? (
          <div className="h-full rounded-2xl border border-red-500/30 bg-red-500/5 flex flex-col items-center justify-center gap-3 text-red-200 p-6 text-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <p className="text-sm font-semibold">온톨로지 데이터를 불러오지 못했습니다</p>
            <p className="text-xs text-red-300/80">{treeError || "알 수 없는 오류"}</p>
          </div>
        ) : (
          <RadialOntologyChart
            tree={tree}
            expandedIds={expandedIds}
            loadingIds={loadingIds}
            chapterConceptsMap={chapterConceptsMap}
            conceptFixStates={conceptFixStates}
            selectedNodeId={selectedNodeId}
            focusTargetId={focusTargetId}
            focusToken={focusToken}
            onToggleTrack={handleToggleTrack}
            onToggleSubject={handleToggleSubject}
            onToggleChapter={handleToggleChapterSync}
            onOpenConceptCard={handleOpenConceptCard}
            onRequestConceptFix={handleRequestConceptFixSync}
            onOpenQuestionDock={handleOpenQuestionDock}
            onClickChapterProblems={handleClickChapterProblems}
            onResetExpansion={handleResetExpansion}
          />
        )}

        {/* Left Modeless Stacked Concept Cards */}
        <ConceptCardStack
          items={openConceptCards}
          highlightedConceptId={highlightedConceptId}
          fixStates={conceptFixStates}
          onCloseCard={handleCloseConceptCard}
          onClearAll={handleClearAllConceptCards}
          onRequestFix={(concept) => void handleRequestConceptFix(concept)}
          onOpenExamples={handleOpenQuestionDock}
        />

        {/* Right Modeless Concept Examples Dock */}
        {dockConcept && (
          <QuestionListDock
            conceptId={dockConcept.id}
            conceptTitle={dockConcept.title}
            onClose={() => setDockConcept(null)}
            onProblemTransferred={handleProblemTransferred}
            onSwitchConcept={handleSwitchDockConcept}
          />
        )}

        {/* Fix Request Feedback Toast */}
        {fixToast && (
          <div
            role="status"
            data-testid="concept-fix-toast"
            className={`absolute bottom-3.5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2 rounded-xl border backdrop-blur-md shadow-xl text-xs font-semibold ${
              fixToast.isError
                ? "border-red-500/40 bg-red-950/90 text-red-200"
                : "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
            }`}
          >
            {fixToast.isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            )}
            <span>{fixToast.text}</span>
            <button
              type="button"
              onClick={() => setFixToast(null)}
              aria-label="알림 닫기"
              className="ml-1 opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Chapter Questions Navigation Confirmation Modal */}
      <ChapterNavigateModal
        target={navigateTarget}
        onCancel={() => setNavigateTarget(null)}
        onConfirm={handleConfirmNavigate}
      />
    </main>
  );
}
