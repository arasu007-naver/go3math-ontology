"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import { getSectionLabel } from "@/lib/mathOntology";
import {
  filterConceptsByOwner,
  togglePicked,
  type ExampleOwnerFilter,
  buildConceptExamplesPrompt,
} from "@/lib/conceptExamples";
import type {
  ChapterConceptsResponse,
  ChapterQuestionsResponse,
  OntologyChapterDTO,
  OntologyConceptDTO,
  OntologyProblemDTO,
  OntologySubjectDTO,
  OntologyTrackDTO,
  OntologyTrackId,
  OntologyTreeResponse,
} from "@/lib/mathOntology";
import type { ConceptProblemDTO } from "@/lib/server/kgGraphQueries";
import {
  ConceptUnitTransferPanel,
  type ConceptUnitTransferResult,
} from "./ConceptUnitTransferPanel";

type SelectedConcept = {
  concept: OntologyConceptDTO;
  trackId: OntologyTrackId;
  subjectName: string;
  chapterName: string;
  chapterUnitId: string;
};

type FixState = { busy?: boolean; ok?: boolean; err?: boolean; msg?: string };

const HTML_CLASS =
  "break-words space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5";

const FILTERS: { value: ExampleOwnerFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "with", label: "예제 있음" },
  { value: "without", label: "예제 없음" },
];

function CenterProblemCard({ problem, index }: { problem: ConceptProblemDTO; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <article
      data-testid={`center-problem-card-${problem.id}`}
      className="rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-2"
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="px-1.5 rounded bg-sky-500/20 border border-sky-500/40 font-bold text-sky-200">#{index + 1}</span>
        <span className="font-mono text-gray-400">{problem.externalId}</span>
        <span className="text-gray-300">{getSectionLabel(problem.sectionType, problem.sectionLabel)}</span>
      </div>
      <div className="text-xs text-gray-100">
        <MathView text={problem.problemHtml} html className={HTML_CLASS} />
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-[11px] font-semibold text-sky-300 hover:text-sky-200"
      >
        {open ? "해답 접기" : "해답 펼치기"}
      </button>
      {open && (
        <div className="space-y-2 border-t border-white/10 pt-2 text-xs text-gray-200">
          {problem.answerHtml?.trim() && (
            <div>
              <div className="text-[10px] font-bold text-emerald-300">정답</div>
              <MathView text={problem.answerHtml} html className={HTML_CLASS} />
            </div>
          )}
          {problem.solutionHtml?.trim() && (
            <div>
              <div className="text-[10px] font-bold text-amber-300">풀이</div>
              <MathView text={problem.solutionHtml} html className={HTML_CLASS} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function ConceptExamplesClient() {
  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ExampleOwnerFilter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [conceptsMap, setConceptsMap] = useState<Record<string, OntologyConceptDTO[]>>({});
  const [loadingUnits, setLoadingUnits] = useState<Set<string>>(() => new Set());
  const [unitErrors, setUnitErrors] = useState<Record<string, string>>({});
  const requestedUnits = useRef<Set<string>>(new Set());
  const [fixStates, setFixStates] = useState<Record<number, FixState>>({});
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selected, setSelected] = useState<SelectedConcept | null>(null);
  const [transferOpenId, setTransferOpenId] = useState<number | null>(null);

  const [examples, setExamples] = useState<{
    conceptId: number;
    loading: boolean;
    error: string | null;
    problems: ConceptProblemDTO[];
  } | null>(null);
  const [candidates, setCandidates] = useState<{
    unitId: string;
    loading: boolean;
    error: string | null;
    problems: OntologyProblemDTO[];
  } | null>(null);
  const [pickedMap, setPickedMap] = useState<Record<number, OntologyProblemDTO[]>>({});
  const [registering, setRegistering] = useState(false);
  const [examplesReload, setExamplesReload] = useState(0);

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as OntologyTreeResponse & { error?: string };
        if (cancelled) return;
        if (!res.ok || !data.tracks) setTreeError(data.error || "트리를 불러오지 못했습니다.");
        else setTree(data);
      })
      .catch(() => {
        if (!cancelled) setTreeError("트리를 불러오지 못했습니다.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleNode = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const fetchUnitConcepts = (unitId: string, trackId: string) => {
    requestedUnits.current.add(unitId);
    setLoadingUnits((p) => new Set(p).add(unitId));
    api(
      `/api/math-ontology/chapter-concepts?unitId=${encodeURIComponent(unitId)}&track=${encodeURIComponent(trackId)}`
    )
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<ChapterConceptsResponse> & { error?: string };
        if (!res.ok || !Array.isArray(data.concepts)) {
          requestedUnits.current.delete(unitId);
          setUnitErrors((p) => ({ ...p, [unitId]: data.error || "개념을 불러오지 못했습니다." }));
        } else {
          setUnitErrors((p) => {
            const { [unitId]: _removed, ...rest } = p;
            void _removed;
            return rest;
          });
          setConceptsMap((p) => ({ ...p, [unitId]: data.concepts as OntologyConceptDTO[] }));
        }
      })
      .catch(() => {
        requestedUnits.current.delete(unitId);
        setUnitErrors((p) => ({ ...p, [unitId]: "개념을 불러오지 못했습니다." }));
      })
      .finally(() =>
        setLoadingUnits((p) => {
          const n = new Set(p);
          n.delete(unitId);
          return n;
        })
      );
  };

  const toggleChapter = (chapter: OntologyChapterDTO, track: OntologyTrackDTO) => {
    toggleNode(`chapter:${chapter.unitId}`);
    if (requestedUnits.current.has(chapter.unitId)) return;
    fetchUnitConcepts(chapter.unitId, track.id);
  };

  const copyConceptPrompt = async (concept: OntologyConceptDTO) => {
    try {
      await navigator.clipboard.writeText(buildConceptExamplesPrompt(concept.id, concept.title));
      showToast(`개념 #${concept.id} 프롬프트를 복사했습니다.`);
    } catch {
      showToast("클립보드 복사에 실패했습니다.", true);
    }
  };

  const handleTransferred = (concept: OntologyConceptDTO, result: ConceptUnitTransferResult) => {
    setTransferOpenId(null);
    if (result.edge === "kept") {
      showToast("이미 해당 단원이 주단원입니다.");
      return;
    }
    showToast(`"${concept.title}"을(를) ${result.toUnitName}(으)로 이전했습니다.`);
    const findTrackId = (unitId: string): string =>
      tree?.tracks.find((t) => t.subjects.some((s) => s.chapters.some((c) => c.unitId === unitId)))?.id ??
      "basic";
    const refresh: [string, string][] = [
      [result.fromUnitId, findTrackId(result.fromUnitId)],
      [result.toUnitId, result.toTrackId],
    ];
    for (const [unitId, trackId] of refresh) {
      requestedUnits.current.delete(unitId);
      setConceptsMap((p) => {
        const { [unitId]: _removed, ...rest } = p;
        void _removed;
        return rest;
      });
      if (expanded.has(`chapter:${unitId}`)) fetchUnitConcepts(unitId, trackId);
    }
    api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as OntologyTreeResponse & { error?: string };
        if (res.ok && data.tracks) setTree(data);
      })
      .catch(() => {});
    setSelected((cur) =>
      cur && cur.concept.id === result.conceptId
        ? {
            ...cur,
            chapterUnitId: result.toUnitId,
            chapterName: result.toUnitName,
            subjectName: result.toSubjectName,
            trackId: result.toTrackId,
          }
        : cur
    );
  };

  const requestFix = async (concept: OntologyConceptDTO) => {
    const legacyId = concept.sourceId;
    if (!Number.isInteger(legacyId) || legacyId <= 0) {
      showToast("원본 개념 ID가 없어 수정 요청을 보낼 수 없습니다.", true);
      return;
    }
    setFixStates((p) => ({ ...p, [concept.id]: { ...p[concept.id], busy: true } }));
    try {
      const res = await api("/api/l2o/fix-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ legacyId }),
      });
      if (res.ok) {
        setFixStates((p) => ({ ...p, [concept.id]: { ok: true, msg: "수정 요청을 보냈습니다" } }));
        showToast(`"${concept.title}" (#${legacyId}) 수정 요청을 보냈습니다.`);
      } else {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        const msg = body?.error || `수정 요청 실패 (HTTP ${res.status})`;
        setFixStates((p) => ({ ...p, [concept.id]: { err: true, msg } }));
        showToast(msg, true);
      }
    } catch {
      const msg = "수정 요청 실패 (네트워크 오류)";
      setFixStates((p) => ({ ...p, [concept.id]: { err: true, msg } }));
      showToast(msg, true);
    }
  };

  const registerPicked = async () => {
    if (!selected || registering || picked.length === 0) return;
    const conceptId = selected.concept.id;
    const unitId = selected.chapterUnitId;
    const trackId = selected.trackId;
    setRegistering(true);
    try {
      const res = await api("/api/math-ontology/concept-examples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conceptId, problemIds: picked.map((p) => p.id) }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; added?: number; skipped?: number };
      if (!res.ok) {
        showToast(data.error || `예제 등록 실패 (HTTP ${res.status})`, true);
        return;
      }
      const added = Number(data.added ?? 0);
      const skipped = Number(data.skipped ?? 0);
      if (added === 0) showToast(`새로 등록할 예제가 없습니다. (이미 예제 ${skipped}개)`);
      else showToast(`예제 ${added}개를 등록했습니다.${skipped > 0 ? ` (이미 예제 ${skipped}개 제외)` : ""}`);
      setPickedMap((m) => ({ ...m, [conceptId]: [] }));
      setExamplesReload((n) => n + 1);
      requestedUnits.current.delete(unitId);
      setConceptsMap((p) => {
        const { [unitId]: _removed, ...rest } = p;
        void _removed;
        return rest;
      });
      if (expanded.has(`chapter:${unitId}`)) fetchUnitConcepts(unitId, trackId);
    } catch {
      showToast("예제 등록 실패 (네트워크 오류)", true);
    } finally {
      setRegistering(false);
    }
  };

  const selectedId = selected?.concept.id ?? null;
  const selectedUnitId = selected?.chapterUnitId ?? null;

  // 가운데: 예제 목록
  useEffect(() => {
    if (selectedId == null) return;
    const ctrl = new AbortController();
    api(`/api/graph/concept-problems?conceptId=${selectedId}`, { signal: ctrl.signal })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { error?: string; problems?: ConceptProblemDTO[] };
        if (ctrl.signal.aborted) return;
        setExamples({
          conceptId: selectedId,
          loading: false,
          error: res.ok ? null : data.error || "문제 목록을 불러오지 못했습니다.",
          problems: res.ok && Array.isArray(data.problems) ? data.problems : [],
        });
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setExamples({ conceptId: selectedId, loading: false, error: "문제 목록을 불러오지 못했습니다.", problems: [] });
      });
    return () => ctrl.abort();
  }, [selectedId, examplesReload]);

  // 오른쪽 위: 후보 문제
  useEffect(() => {
    if (selectedUnitId == null) return;
    const ctrl = new AbortController();
    api(`/api/math-ontology/chapter-questions?unitId=${encodeURIComponent(selectedUnitId)}`, {
      signal: ctrl.signal,
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<ChapterQuestionsResponse> & { error?: string };
        if (ctrl.signal.aborted) return;
        setCandidates({
          unitId: selectedUnitId,
          loading: false,
          error: res.ok ? null : data.error || "후보 문제를 불러오지 못했습니다.",
          problems: res.ok && Array.isArray(data.problems) ? data.problems : [],
        });
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setCandidates({ unitId: selectedUnitId, loading: false, error: "후보 문제를 불러오지 못했습니다.", problems: [] });
      });
    return () => ctrl.abort();
  }, [selectedUnitId]);

  const exState = selected && examples?.conceptId === selected.concept.id ? examples : null;
  const exLoading = selected != null && exState == null;
  const candState = selected && candidates?.unitId === selected.chapterUnitId ? candidates : null;
  const candLoading = selected != null && candState == null;
  const picked = selected ? pickedMap[selected.concept.id] ?? [] : [];
  const exampleIds = new Set((exState?.problems ?? []).map((p) => p.id));
  const pickedIds = new Set(picked.map((p) => p.id));

  const renderConcept = (
    concept: OntologyConceptDTO,
    track: OntologyTrackDTO,
    subject: OntologySubjectDTO,
    chapter: OntologyChapterDTO
  ) => {
    const isSel = selectedId === concept.id;
    const fix = fixStates[concept.id];
    return (
      <div
        key={concept.id}
        data-testid={`concept-card-${concept.id}`}
        aria-pressed={isSel}
        className={`rounded-xl border p-3 space-y-2 ${
          isSel ? "border-amber-400/70 ring-2 ring-amber-400/30 bg-amber-500/[0.06]" : "border-white/10 bg-white/[0.03]"
        }`}
      >
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1 text-sm font-bold text-white">
            <MathView text={concept.title} inline />
          </div>
          <button
            type="button"
            data-testid={`concept-id-copy-${concept.id}`}
            title={`개념 #${concept.id} 예제 찾기 프롬프트 복사`}
            aria-label={`개념 #${concept.id} 예제 찾기 프롬프트 복사`}
            onClick={(e) => {
              e.stopPropagation();
              void copyConceptPrompt(concept);
            }}
            className="shrink-0 ml-auto px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-semibold border-sky-500/40 text-sky-300 hover:bg-sky-500/10"
          >
            #{concept.id}
          </button>
        </div>
        {concept.statementHtml?.trim() && (
          <div className="max-h-[160px] overflow-y-auto text-xs text-gray-300">
            <MathView text={concept.statementHtml} html className={HTML_CLASS} />
          </div>
        )}
        {fix?.msg && (
          <p className={`text-[10px] ${fix.err ? "text-red-300" : "text-emerald-300"}`}>{fix.msg}</p>
        )}
        <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-200">
            예제 {concept.exampleCount}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              data-testid={`concept-transfer-${concept.id}`}
              aria-expanded={transferOpenId === concept.id}
              onClick={() => setTransferOpenId((cur) => (cur === concept.id ? null : concept.id))}
              className={`px-2 py-1 rounded-lg border text-[11px] font-semibold ${
                transferOpenId === concept.id
                  ? "border-violet-400/60 bg-violet-500/20 text-violet-200"
                  : "border-violet-500/40 text-violet-300 hover:bg-violet-500/10"
              }`}
            >
              개념 이전
            </button>
            <button
              type="button"
              data-testid={`concept-fix-${concept.id}`}
              disabled={fix?.busy}
              onClick={() => void requestFix(concept)}
              className="px-2 py-1 rounded-lg border border-white/10 text-[11px] font-semibold text-gray-300 hover:text-white disabled:opacity-50"
            >
              수정 요청
            </button>
            <button
              type="button"
              data-testid={`concept-select-${concept.id}`}
              aria-pressed={isSel}
              onClick={() =>
                setSelected({
                  concept,
                  trackId: track.id,
                  subjectName: subject.name,
                  chapterName: chapter.name,
                  chapterUnitId: chapter.unitId,
                })
              }
              className={`px-2 py-1 rounded-lg border text-[11px] font-semibold ${
                isSel
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-orange-500/40 text-orange-300 hover:bg-orange-500/10"
              }`}
            >
              {isSel ? "선택됨" : "선택"}
            </button>
          </div>
        </div>
        {transferOpenId === concept.id && (
          <ConceptUnitTransferPanel
            conceptId={concept.id}
            conceptTitle={concept.title}
            fromUnitId={chapter.unitId}
            tree={tree}
            onCancel={() => setTransferOpenId(null)}
            onTransferred={(r) => handleTransferred(concept, r)}
          />
        )}
      </div>
    );
  };

  return (
    <main className="flex-1 min-h-0 relative bg-[#0b0f19] text-gray-200">
      <div className="grid grid-cols-3 h-full min-h-0 divide-x divide-white/5">
        {/* 왼쪽 */}
        <section data-testid="concept-examples-left" className="min-h-0 overflow-y-auto p-3 space-y-3">
          <div role="radiogroup" aria-label="예제 소유 여부" className="flex items-center gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={filter === f.value}
                data-testid={`example-owner-filter-${f.value}`}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  filter === f.value
                    ? "border-orange-500 bg-orange-500/20 text-orange-400"
                    : "border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {treeError && <p className="text-xs text-red-300">{treeError}</p>}
          {!tree && !treeError && <p className="text-xs text-gray-400">트리를 불러오는 중입니다…</p>}
          {tree?.tracks.map((track) => {
            const tKey = `track:${track.id}`;
            return (
              <div key={track.id}>
                <button
                  type="button"
                  onClick={() => toggleNode(tKey)}
                  className="flex items-center gap-1 text-sm font-bold text-white"
                >
                  {expanded.has(tKey) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  {track.name}
                </button>
                {expanded.has(tKey) && (
                  <div className="ml-4 mt-1 space-y-1">
                    {track.subjects.map((subject) => {
                      const sKey = `subject:${track.id}:${subject.id}`;
                      return (
                        <div key={subject.id}>
                          <button
                            type="button"
                            onClick={() => toggleNode(sKey)}
                            className="flex items-center gap-1 text-xs font-semibold text-gray-200"
                          >
                            {expanded.has(sKey) ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            {subject.name}
                          </button>
                          {expanded.has(sKey) && (
                            <div className="ml-4 mt-1 space-y-1">
                              {subject.chapters.map((chapter) => {
                                const cKey = `chapter:${chapter.unitId}`;
                                const open = expanded.has(cKey);
                                const concepts = conceptsMap[chapter.unitId];
                                const visible = concepts ? filterConceptsByOwner(concepts, filter) : [];
                                return (
                                  <div key={chapter.unitId}>
                                    <button
                                      type="button"
                                      data-testid={`chapter-node-${chapter.unitId}`}
                                      onClick={() => toggleChapter(chapter, track)}
                                      className="flex items-center gap-1 text-xs text-gray-300 hover:text-white"
                                    >
                                      {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                      <span>{chapter.name}</span>
                                      <span className="text-[10px] text-gray-500">({chapter.conceptCount})</span>
                                      {loadingUnits.has(chapter.unitId) && (
                                        <Loader2 className="w-3 h-3 animate-spin" data-testid={`chapter-spinner-${chapter.unitId}`} />
                                      )}
                                    </button>
                                    {open && (
                                      <div className="ml-4 mt-1.5 space-y-2">
                                        {unitErrors[chapter.unitId] && (
                                          <p className="text-[11px] text-red-300">{unitErrors[chapter.unitId]}</p>
                                        )}
                                        {concepts && visible.length === 0 && (
                                          <p className="text-[11px] text-gray-500">조건에 맞는 개념이 없습니다</p>
                                        )}
                                        {visible.map((c) => renderConcept(c, track, subject, chapter))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* 가운데 */}
        <section data-testid="concept-examples-center" className="min-h-0 overflow-y-auto p-3 space-y-3">
          {!selected ? (
            <p className="text-xs text-gray-400">왼쪽에서 개념을 선택하세요</p>
          ) : (
            <>
              <header className="space-y-1 pb-2 border-b border-white/10">
                <div className="text-sm font-bold text-white">
                  <MathView text={selected.concept.title} inline />
                </div>
                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                  <span>
                    {tree?.tracks.find((t) => t.id === selected.trackId)?.name ?? selected.trackId} › {selected.subjectName} ›{" "}
                    {selected.chapterName}
                  </span>
                  {exState && !exState.error && (
                    <span className="px-2 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-200">
                      예제 {exState.problems.length}개
                    </span>
                  )}
                </div>
              </header>
              {exLoading && <p className="text-xs text-gray-400">문제 목록을 불러오는 중입니다…</p>}
              {exState?.error && <p className="text-xs text-red-300">{exState.error}</p>}
              {exState && !exState.error && exState.problems.length === 0 && (
                <p className="text-xs text-gray-400">연결된 예제 문제가 없습니다.</p>
              )}
              {exState?.problems.map((p, i) => (
                <CenterProblemCard key={p.id} problem={p} index={i} />
              ))}
            </>
          )}
        </section>

        {/* 오른쪽 */}
        <section data-testid="concept-examples-right" className="min-h-0 flex flex-col divide-y divide-white/5">
          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
            <h3 className="text-xs font-bold text-white">후보 문제</h3>
            {!selected && <p className="text-xs text-gray-400">개념을 선택하면 후보 문제가 표시됩니다</p>}
            {candLoading && <p className="text-xs text-gray-400">후보 문제를 불러오는 중입니다…</p>}
            {candState?.error && <p className="text-xs text-red-300">{candState.error}</p>}
            {selected &&
              candState?.problems.map((p) => {
                const isExample = exampleIds.has(p.id);
                const isPicked = pickedIds.has(p.id);
                return (
                  <div
                    key={p.id}
                    data-testid={`candidate-problem-${p.id}`}
                    className="rounded-lg border border-white/10 bg-white/[0.03] p-2 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="font-mono text-gray-400">{p.externalId}</span>
                      <span className="text-gray-300">{getSectionLabel(p.sectionType, p.sectionLabel)}</span>
                      <button
                        type="button"
                        data-testid={`pick-problem-${p.id}`}
                        disabled={isExample || isPicked}
                        onClick={() => setPickedMap((m) => togglePicked(m, selected.concept.id, p, "add"))}
                        className="ml-auto px-2 py-0.5 rounded-lg border border-orange-500/40 text-orange-300 font-semibold disabled:opacity-50 disabled:border-white/10 disabled:text-gray-400"
                      >
                        {isExample ? "이미 예제" : isPicked ? "골라냄" : "골라내기"}
                      </button>
                    </div>
                    <div className="max-h-24 overflow-hidden text-xs text-gray-200">
                      <MathView text={p.problemHtml} html className={HTML_CLASS} />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white" data-testid="picked-count">
                골라낸 문제 {picked.length}개
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!selected || picked.length === 0 || registering}
                  onClick={() => selected && setPickedMap((m) => ({ ...m, [selected.concept.id]: [] }))}
                  className="px-2 py-0.5 rounded-lg border border-white/10 text-[11px] text-gray-300 hover:text-white disabled:opacity-50"
                >
                  모두 비우기
                </button>
                <button
                  type="button"
                  data-testid="register-picked-examples"
                  disabled={!selected || picked.length === 0 || registering}
                  onClick={registerPicked}
                  className="px-2 py-0.5 rounded-lg border border-emerald-500/40 text-[11px] text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-50"
                >
                  {registering ? "등록 중…" : "예제 등록"}
                </button>
              </div>
            </div>
            {picked.map((p, i) => (
              <article
                key={p.id}
                data-testid={`picked-problem-card-${p.id}`}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-2"
              >
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="px-1.5 rounded bg-orange-500/20 border border-orange-500/40 font-bold text-orange-200">
                    #{i + 1}
                  </span>
                  <span className="font-mono text-gray-400">{p.externalId}</span>
                  <span className="text-gray-300">{getSectionLabel(p.sectionType, p.sectionLabel)}</span>
                  <button
                    type="button"
                    data-testid={`unpick-problem-${p.id}`}
                    disabled={registering}
                    onClick={() => selected && setPickedMap((m) => togglePicked(m, selected.concept.id, p, "remove"))}
                    className="ml-auto px-2 py-0.5 rounded-lg border border-white/10 text-gray-300 hover:text-white disabled:opacity-50"
                  >
                    빼기
                  </button>
                </div>
                <div className="text-xs text-gray-100">
                  <MathView text={p.problemHtml} html className={HTML_CLASS} />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {toast && (
        <div
          role="status"
          data-testid="concept-examples-toast"
          className={`absolute bottom-3.5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2 rounded-xl border backdrop-blur-md shadow-xl text-xs font-semibold ${
            toast.isError
              ? "border-red-500/40 bg-red-950/90 text-red-200"
              : "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
          }`}
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </main>
  );
}
