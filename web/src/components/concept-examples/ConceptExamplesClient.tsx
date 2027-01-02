"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowRightLeft, ArrowUp, CheckCircle2, ChevronDown, ChevronRight, Loader2, Pencil, RefreshCw, Trash2, Upload } from "lucide-react";
import MathView from "@/components/MathView";
import ProblemConceptTransferPanel, {
  invalidateCachedOntologyTree,
  type BatchProblemTransferPayload,
  type ProblemAddedToConceptPayload,
  type ProblemToUnitTransferPayload,
  type ProblemTransferSuccessPayload,
} from "@/components/math-ontology/ProblemConceptTransferPanel";
import UnitFormModal from "@/components/concept-examples/UnitFormModal";
import ConceptFormModal, { cacheNotice } from "@/components/ConceptFormModal";
import type { ConceptDeleteResponse, ConceptSaveResponse } from "@/lib/server/conceptEdit";
import type { RenameUnitResult } from "@/lib/server/unitEdit";
import type { QuestionUnitCreateResponse, QuestionUnitSaveResponse } from "@/lib/server/questionUnitEdit";
import { api } from "@/lib/api";
import { applySavedOrder } from "@/lib/conceptUnitOrder";
import { getSectionLabel } from "@/lib/mathOntology";
import {
  filterConceptsByOwner,
  togglePicked,
  type ExampleOwnerFilter,
  buildConceptExamplesPrompt,
  parseImportedExamplesRaw,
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
import { ConceptTransferDock } from "./ConceptTransferDock";

type SelectedConcept = {
  concept: OntologyConceptDTO;
  trackId: OntologyTrackId;
  subjectName: string;
  chapterName: string;
  chapterUnitId: string;
};


type ImportedRawMd = {
  problemMd: string;
  solutionMd: string;
  answerMd: string;
  hintMd: string | null;
};

const HTML_CLASS =
  "break-words space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5";

const FILTERS: { value: ExampleOwnerFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "with", label: "예제 있음" },
  { value: "without", label: "예제 없음" },
];

function CenterProblemCard({
  problem,
  index,
  conceptId,
  chapterUnitId,
  selectedForTransfer,
  onToggleTransferSelect,
  onTransferred,
  onTransferredToUnit,
  onError,
  onEdit,
}: {
  problem: ConceptProblemDTO;
  index: number;
  conceptId: number;
  chapterUnitId: string;
  selectedForTransfer: boolean;
  onToggleTransferSelect: () => void;
  onTransferred: (r: ProblemTransferSuccessPayload) => void;
  onTransferredToUnit: (r: ProblemToUnitTransferPayload) => void;
  onError: (msg: string) => void;
  onEdit: () => void;
}) {
  const noLegacy = problem.legacyQuestionUnitId == null || problem.legacyQuestionUnitId <= 0;
  const [open, setOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [movingToUnit, setMovingToUnit] = useState(false);

  const handleQuickMoveToUnit = async () => {
    if (movingToUnit) return;
    setMovingToUnit(true);
    try {
      const res = await api("/api/math-ontology/problem-concept-unit-transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          fromConceptId: conceptId,
          toUnitId: chapterUnitId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ProblemToUnitTransferPayload> & {
        error?: string;
      };
      if (!res.ok) {
        onError(data.error || `단원 문제로 변경 실패 (HTTP ${res.status})`);
        return;
      }
      setTransferOpen(false);
      onTransferredToUnit({
        problemId: data.problemId ?? problem.id,
        externalId: data.externalId ?? problem.externalId,
        source: "concept",
        fromConceptId: data.fromConceptId ?? conceptId,
        fromConceptExampleCount: data.fromConceptExampleCount ?? null,
        fromUnitId: null,
        toUnitId: data.toUnitId ?? chapterUnitId,
        toUnitName: data.toUnitName ?? "",
        toSubjectName: data.toSubjectName ?? "",
        edgeAction: data.edgeAction ?? "moved",
        toUnitProblemCount: data.toUnitProblemCount ?? 0,
      });
    } catch {
      onError("단원 문제로 변경 중 네트워크 오류가 발생했습니다.");
    } finally {
      setMovingToUnit(false);
    }
  };

  return (
    <article
      data-testid={`center-problem-card-${problem.id}`}
      className={`rounded-xl border p-3 space-y-2 transition-colors ${
        selectedForTransfer
          ? "border-violet-400/60 bg-violet-500/[0.08]"
          : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <input
          type="checkbox"
          data-testid={`select-transfer-example-${problem.id}`}
          aria-label={`예제 #${problem.externalId} 일괄 전이 선택`}
          checked={selectedForTransfer}
          onChange={onToggleTransferSelect}
          className="h-3.5 w-3.5 rounded accent-violet-500 cursor-pointer shrink-0"
        />
        <span className="px-1.5 rounded bg-sky-500/20 border border-sky-500/40 font-bold text-sky-200">#{index + 1}</span>
        <span className="font-mono text-gray-400">{problem.externalId}</span>
        <span className="text-gray-300">{getSectionLabel(problem.sectionType, problem.sectionLabel)}</span>
      </div>
      <div className="text-xs text-gray-100">
        <MathView text={problem.problemHtml} html className={HTML_CLASS} />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[11px] font-semibold text-sky-300 hover:text-sky-200"
        >
          {open ? "해답 접기" : "해답 펼치기"}
        </button>
        <button
          type="button"
          data-testid={`center-problem-transfer-${problem.id}`}
          aria-expanded={transferOpen}
          onClick={() => setTransferOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
        >
          <ArrowRightLeft className="h-3 w-3" />
          개념 전이
        </button>
        <button
          type="button"
          data-testid={`center-problem-to-unit-${problem.id}`}
          disabled={movingToUnit}
          onClick={handleQuickMoveToUnit}
          title="현재 개념 연결을 해제하고 같은 단원의 단원문제(후보문제)로 이동합니다"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200 disabled:opacity-50"
        >
          {movingToUnit && <Loader2 className="h-3 w-3 animate-spin" />}
          단원 문제로
        </button>
        <button
          type="button"
          data-testid={`center-problem-edit-${problem.id}`}
          disabled={noLegacy}
          title={noLegacy ? "원본 문제(question_units) ID가 없어 편집할 수 없습니다." : undefined}
          onClick={onEdit}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-sky-200 disabled:opacity-50"
        >
          <Pencil className="h-3 w-3" />
          수정
        </button>
      </div>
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
      {transferOpen && (
        <ProblemConceptTransferPanel
          problemId={problem.id}
          externalId={problem.externalId}
          fromConceptId={conceptId}
          onCancel={() => setTransferOpen(false)}
          onTransferred={(r) => {
            setTransferOpen(false);
            onTransferred(r);
          }}
          onTransferredToUnit={(r) => {
            setTransferOpen(false);
            onTransferredToUnit(r);
          }}
        />
      )}
    </article>
  );
}

export default function ConceptExamplesClient() {
  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ExampleOwnerFilter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [swappingUnits, setSwappingUnits] = useState<Set<string>>(new Set());
  const [conceptsMap, setConceptsMap] = useState<Record<string, OntologyConceptDTO[]>>({});
  const [loadingUnits, setLoadingUnits] = useState<Set<string>>(() => new Set());
  const [unitErrors, setUnitErrors] = useState<Record<string, string>>({});
  const requestedUnits = useRef<Set<string>>(new Set());
  const [syncStates, setSyncStates] = useState<Record<number, boolean>>({});
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selected, setSelected] = useState<SelectedConcept | null>(null);
  const [transferOpenId, setTransferOpenId] = useState<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);
  const [importedCandidates, setImportedCandidates] = useState<{
    conceptId: number;
    fileName: string;
    problems: OntologyProblemDTO[];
    warningsByProblemId: Record<number, string[]>;
    rawByProblemId: Record<number, ImportedRawMd>;
  } | null>(null);
  const importedRawByConceptRef = useRef<
    Record<number, { fileName: string; rawByProblemId: Record<number, ImportedRawMd> }>
  >({});
  const [openCandidateSolutions, setOpenCandidateSolutions] = useState<Set<number>>(
    () => new Set()
  );
  const [pendingScrollConceptId, setPendingScrollConceptId] = useState<number | null>(null);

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
  const [candidatesReload, setCandidatesReload] = useState(0);
  const [candidateTransfer, setCandidateTransfer] = useState<{ conceptId: number; problemId: number } | null>(null);
  const [batchTransfer, setBatchTransfer] = useState<{
    conceptId: number;
    exampleIds: number[];
    candidateIds: number[];
    open: boolean;
  } | null>(null);
  const [editing, setEditing] = useState<{
    problem: OntologyProblemDTO;
    conceptId: number;
    local?: boolean;
  } | null>(null);
  const [editingConcept, setEditingConcept] = useState<{ conceptId: number; unitId: string } | null>(null);
  const [renamingUnit, setRenamingUnit] = useState<{
    unitId: string;
    name: string;
    previousName: string;
    busy?: boolean;
    error?: string | null;
  } | null>(null);
  const [deletingConcept, setDeletingConcept] = useState<{
    conceptId: number;
    unitId: string;
    reason: string;
    busy?: boolean;
    error?: string | null;
  } | null>(null);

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

  const fetchUnitConcepts = (
    unitId: string,
    trackId: string
  ): Promise<OntologyConceptDTO[] | null> => {
    requestedUnits.current.add(unitId);
    setLoadingUnits((p) => new Set(p).add(unitId));
    return api(
      `/api/math-ontology/chapter-concepts?unitId=${encodeURIComponent(unitId)}&track=${encodeURIComponent(trackId)}&order=learning`
    )
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<ChapterConceptsResponse> & { error?: string };
        if (!res.ok || !Array.isArray(data.concepts)) {
          requestedUnits.current.delete(unitId);
          setUnitErrors((p) => ({ ...p, [unitId]: data.error || "개념을 불러오지 못했습니다." }));
          return null;
        }
        const list = data.concepts as OntologyConceptDTO[];
        setUnitErrors((p) => {
          const { [unitId]: _removed, ...rest } = p;
          void _removed;
          return rest;
        });
        setConceptsMap((p) => ({ ...p, [unitId]: list }));
        return list;
      })
      .catch(() => {
        requestedUnits.current.delete(unitId);
        setUnitErrors((p) => ({ ...p, [unitId]: "개념을 불러오지 못했습니다." }));
        return null;
      })
      .finally(() =>
        setLoadingUnits((p) => {
          const n = new Set(p);
          n.delete(unitId);
          return n;
        })
      );
  };

  useEffect(() => {
    if (pendingScrollConceptId == null) return;
    const el = document.querySelector(`[data-testid="concept-card-${pendingScrollConceptId}"]`);
    if (el) {
      if (typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setPendingScrollConceptId(null);
    }
  }, [pendingScrollConceptId, conceptsMap, expanded, filter]);

  const readFileText = async (file: File): Promise<string> => {
    if (typeof file.text === "function") return file.text();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(new Error("파일을 읽지 못했습니다."));
      reader.readAsText(file, "utf-8");
    });
  };

  const findLoadedConceptLocation = (conceptId: number): {
    concept: OntologyConceptDTO;
    trackId: OntologyTrackId;
    subjectId: string;
    subjectName: string;
    chapterUnitId: string;
    chapterName: string;
  } | null => {
    for (const [unitId, list] of Object.entries(conceptsMap)) {
      const found = list.find((c) => c.id === conceptId);
      if (!found) continue;
      if (tree) {
        for (const track of tree.tracks) {
          for (const subject of track.subjects) {
            const chapter = subject.chapters.find((ch) => ch.unitId === unitId);
            if (chapter) {
              return {
                concept: found,
                trackId: track.id,
                subjectId: subject.id,
                subjectName: subject.name,
                chapterUnitId: chapter.unitId,
                chapterName: chapter.name,
              };
            }
          }
        }
      }
    }
    return null;
  };

  const handleImportFile = async (file: File) => {
    if (importing) return;
    setImporting(true);
    try {
      const rawText = await readFileText(file);
      const quickCheck = parseImportedExamplesRaw(rawText, file.name);
      if (!quickCheck.ok) {
        showToast(quickCheck.error, true);
        return;
      }

      const res = await api("/api/math-ontology/import-examples-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, fileName: file.name }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        location?: {
          concept: OntologyConceptDTO;
          trackId: OntologyTrackId;
          subjectId: string;
          subjectName: string;
          chapterUnitId: string;
          chapterName: string;
        };
        fileName?: string;
        problems?: OntologyProblemDTO[];
        warnings?: { index: number; field: string; message: string }[];
        rawByProblemId?: Record<number, ImportedRawMd>;
        error?: string;
      };
      if (!res.ok || !data.location || !Array.isArray(data.problems)) {
        showToast(
          data.error || `개념 #${quickCheck.data.conceptId} 가져오기에 실패했습니다.`,
          true
        );
        return;
      }

      const { trackId, subjectId, subjectName, chapterUnitId, chapterName } = data.location;
      const problems = data.problems;
      const fileName = data.fileName || quickCheck.data.fileName;
      const conceptId = data.location.concept.id;
      const loadedExisting = findLoadedConceptLocation(conceptId);
      let resolvedConcept = loadedExisting?.concept ?? data.location.concept;

      setExpanded((prev) => {
        const next = new Set(prev);
        next.add(`track:${trackId}`);
        next.add(`subject:${trackId}:${subjectId}`);
        next.add(`chapter:${chapterUnitId}`);
        return next;
      });

      if (
        (filter === "with" && resolvedConcept.exampleCount === 0) ||
        (filter === "without" && resolvedConcept.exampleCount > 0)
      ) {
        setFilter("all");
      }

      if (!conceptsMap[chapterUnitId]) {
        const loaded = await fetchUnitConcepts(chapterUnitId, trackId);
        const matched = loaded?.find((c) => c.id === conceptId);
        if (matched) {
          resolvedConcept = matched;
        } else if (!loaded) {
          setConceptsMap((prev) => ({
            ...prev,
            [chapterUnitId]: [resolvedConcept],
          }));
        }
      }

      const warningsByProblemId: Record<number, string[]> = {};
      for (const w of data.warnings ?? []) {
        const pid = -w.index;
        (warningsByProblemId[pid] ??= []).push(`${w.field}: ${w.message}`);
      }

      const rawByProblemId: Record<number, ImportedRawMd> =
        data.rawByProblemId && typeof data.rawByProblemId === "object"
          ? data.rawByProblemId
          : {};

      setSelected({
        concept: resolvedConcept,
        trackId,
        subjectName,
        chapterName,
        chapterUnitId,
      });
      setBatchTransfer(null);
      setImportedCandidates({
        conceptId: resolvedConcept.id,
        fileName,
        problems,
        warningsByProblemId,
        rawByProblemId,
      });
      importedRawByConceptRef.current[resolvedConcept.id] = {
        fileName,
        rawByProblemId,
      };
      setOpenCandidateSolutions(new Set());
      setPendingScrollConceptId(resolvedConcept.id);
      const warnCount = data.warnings?.length ?? 0;
      showToast(
        warnCount > 0
          ? `개념 #${resolvedConcept.id} "${resolvedConcept.title}" 선택 · 후보 문제 ${problems.length}개 불러옴 (수식 경고 ${warnCount}건)`
          : `개념 #${resolvedConcept.id} "${resolvedConcept.title}" 선택 · 후보 문제 ${problems.length}개를 MathJax HTML로 변환해 불러왔습니다.`
      );
    } catch {
      showToast("JSON 파일을 가져오는 중 오류가 발생했습니다.", true);
    } finally {
      setImporting(false);
    }
  };

  const toggleChapter = (chapter: OntologyChapterDTO, track: OntologyTrackDTO) => {
    toggleNode(`chapter:${chapter.unitId}`);
    if (requestedUnits.current.has(chapter.unitId)) return;
    fetchUnitConcepts(chapter.unitId, track.id);
  };

  const copyConceptPrompt = async (
    concept: OntologyConceptDTO,
    subject: { name: string },
    chapter: { name: string }
  ) => {
    try {
      await navigator.clipboard.writeText(
        buildConceptExamplesPrompt({
          conceptId: concept.id,
          subjectName: subject.name,
          chapterName: chapter.name,
          title: concept.title,
          statementHtml: concept.statementHtml,
        })
      );
      showToast(`개념 #${concept.id} 프롬프트를 복사했습니다.`);
    } catch {
      showToast("클립보드 복사에 실패했습니다.", true);
    }
  };

  const moveConceptUp = async (
    concept: OntologyConceptDTO,
    upper: OntologyConceptDTO,
    trackId: OntologyTrackId,
    unitId: string
  ) => {
    if (swappingUnits.has(unitId)) return;
    setSwappingUnits((p) => new Set(p).add(unitId));
    try {
      const res = await api("/api/math-ontology/concept-swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId, track: trackId, conceptId: concept.id, upperId: upper.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { conceptIds?: number[]; error?: string };
      const order = data.conceptIds;
      if (!res.ok || !Array.isArray(order)) {
        showToast(data.error || `순서 저장 실패 (HTTP ${res.status})`, true);
        if (res.status === 409) await fetchUnitConcepts(unitId, trackId);
        return;
      }
      setConceptsMap((p) => (p[unitId] ? { ...p, [unitId]: applySavedOrder(p[unitId], order) } : p));
    } catch {
      showToast("순서 저장 실패 (네트워크 오류)", true);
    } finally {
      setSwappingUnits((p) => {
        const next = new Set(p);
        next.delete(unitId);
        return next;
      });
    }
  };

  const syncConcept = async (
    concept: OntologyConceptDTO,
    trackId: OntologyTrackId,
    unitId: string
  ) => {
    if (syncStates[concept.id]) return;
    setSyncStates((p) => ({ ...p, [concept.id]: true }));
    try {
      const res = await api("/api/graph/sync-legacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conceptId: concept.id, conceptOnly: true }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        conceptUpdated?: boolean;
        concept?: OntologyConceptDTO | null;
        cache?: { backend?: string; mode?: string; updatedKeys?: number } | null;
        error?: string;
        errors?: string[];
      };
      if (!res.ok || data.ok === false) {
        const msg =
          data.error ||
          data.errors?.[0] ||
          `개념 동기화 실패 (HTTP ${res.status})`;
        showToast(msg, true);
        return;
      }

      const fresh = data.concept ?? null;
      if (fresh) {
        setConceptsMap((prev) => {
          let changed = false;
          const next: Record<string, OntologyConceptDTO[]> = {};
          for (const [uid, list] of Object.entries(prev)) {
            let listChanged = false;
            const updatedList = list.map((item) => {
              if (item.id !== fresh.id) return item;
              listChanged = true;
              return { ...fresh, unitId: item.unitId };
            });
            if (listChanged) {
              changed = true;
              next[uid] = updatedList;
            } else {
              next[uid] = list;
            }
          }
          return changed ? next : prev;
        });
        setSelected((cur) =>
          cur && cur.concept.id === fresh.id
            ? { ...cur, concept: { ...fresh, unitId: cur.concept.unitId } }
            : cur
        );
      } else {
        fetchUnitConcepts(unitId, trackId);
      }

      const cacheLabel =
        data.cache?.backend === "redis"
          ? "Redis 캐시"
          : data.cache?.backend === "memory"
            ? "로컬 메모리 캐시"
            : "캐시";
      showToast(
        data.conceptUpdated
          ? `개념 #${concept.id} 변경분을 반영하고 ${cacheLabel}에 전파했습니다.`
          : `개념 #${concept.id} 변경 없음 · ${cacheLabel}를 최신화했습니다.`
      );
    } catch {
      showToast("개념 동기화 실패 (네트워크 오류)", true);
    } finally {
      setSyncStates((p) => {
        const { [concept.id]: _done, ...rest } = p;
        void _done;
        return rest;
      });
    }
  };

  const handleTransferred = (concept: OntologyConceptDTO, result: ConceptUnitTransferResult) => {
    setTransferOpenId(null);
    if (result.edge === "kept") {
      showToast("이미 해당 단원이 주단원입니다.");
      return;
    }
    showToast(`"${concept.title}"을(를) ${result.toUnitName}(으)로 이전했습니다.`);
    applyConceptMove(result);
  };

  const handleConceptSaved = (result: ConceptSaveResponse, title: string) => {
    const fromUnitId = editingConcept?.unitId;
    setEditingConcept(null);
    showToast(`개념 #${result.conceptId} '${title}'을(를) 저장했습니다.${cacheNotice(result)}`);
    const fresh = result.concept;
    if (fresh) {
      const merge = (c: OntologyConceptDTO) => (c.id === fresh.id ? { ...fresh, unitId: c.unitId } : c);
      setConceptsMap((prev) => Object.fromEntries(Object.entries(prev).map(([uid, list]) => [uid, list.map(merge)])));
      setSelected((cur) => (cur ? { ...cur, concept: merge(cur.concept) } : cur));
    }
    const toUnitId = result.unitId;
    if (!fromUnitId || !toUnitId || toUnitId === result.previousUnitId) return;
    for (const track of tree?.tracks ?? []) {
      for (const subject of track.subjects) {
        const chapter = subject.chapters.find((c) => c.unitId === toUnitId);
        if (!chapter) continue;
        applyConceptMove({
          conceptId: result.conceptId,
          fromUnitId,
          toUnitId,
          toUnitName: chapter.name,
          toSubjectName: subject.name,
          toTrackId: track.id,
        });
        return;
      }
    }
  };

  // '새로 등록'으로 새 개념이 만들어진 뒤: 모달은 열어 두고, 펼쳐 둔 단원 목록만 다시 불러온다
  const handleConceptRegistered = (result: ConceptSaveResponse, title: string) => {
    showToast(`개념 #${result.conceptId} '${title}'을(를) 새로 등록했습니다.${cacheNotice(result)}`);
    const unitId = result.unitId;
    if (!unitId || !conceptsMap[unitId]) return;
    const trackId = tree?.tracks.find((t) => t.subjects.some((sub) => sub.chapters.some((c) => c.unitId === unitId)))?.id;
    if (trackId) fetchUnitConcepts(unitId, trackId);
  };

  // 개념의 단원이 바뀐 뒤 두 단원의 목록·트리의 개념 수·선택 상태를 맞춘다
  const applyConceptMove = (result: Omit<ConceptUnitTransferResult, "edge">) => {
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

  const submitUnitRename = async () => {
    if (!renamingUnit || renamingUnit.busy) return;
    const { unitId, previousName } = renamingUnit;
    const trimmed = renamingUnit.name.trim();
    if (!trimmed) {
      setRenamingUnit((cur) => (cur ? { ...cur, error: "단원명을 입력하세요." } : null));
      return;
    }
    if (trimmed === previousName) {
      setRenamingUnit(null);
      return;
    }
    setRenamingUnit((cur) => (cur ? { ...cur, busy: true, error: null } : null));
    try {
      const res = await api("/api/math-ontology/unit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId, name: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<RenameUnitResult> & {
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setRenamingUnit((cur) =>
          cur ? { ...cur, busy: false, error: data.error || `단원명 변경 실패 (HTTP ${res.status})` } : null
        );
        return;
      }
      const nextName = data.name ?? trimmed;
      setTree((prev) =>
        prev
          ? {
              ...prev,
              tracks: prev.tracks.map((track) => ({
                ...track,
                subjects: track.subjects.map((subject) => ({
                  ...subject,
                  chapters: subject.chapters.map((ch) =>
                    ch.unitId === unitId ? { ...ch, name: nextName } : ch
                  ),
                })),
              })),
            }
          : prev
      );
      invalidateCachedOntologyTree();
      setSelected((cur) =>
        cur && cur.chapterUnitId === unitId ? { ...cur, chapterName: nextName } : cur
      );
      setRenamingUnit(null);
      const notice = data.cacheStatus ? cacheNotice({ cacheStatus: data.cacheStatus }) : "";
      showToast(
        `단원명을 '${data.previousName ?? previousName}' → '${nextName}'(으)로 변경했습니다.${notice}`
      );
    } catch {
      setRenamingUnit((cur) =>
        cur ? { ...cur, busy: false, error: "단원명 변경 실패 (네트워크 오류)" } : null
      );
    }
  };

  const confirmDeleteConcept = async (concept: OntologyConceptDTO) => {
    if (!deletingConcept || deletingConcept.conceptId !== concept.id || deletingConcept.busy) return;
    if (concept.exampleCount > 0) {
      setDeletingConcept((cur) =>
        cur
          ? {
              ...cur,
              error: `연결된 예제 문제가 ${concept.exampleCount}개 있어 먼저 전이한 뒤 제거하세요.`,
            }
          : null
      );
      return;
    }
    const reason = deletingConcept.reason.trim();
    setDeletingConcept((cur) => (cur ? { ...cur, busy: true, error: null } : null));
    try {
      const res = await api("/api/math-ontology/concept", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conceptId: concept.id,
          ...(reason ? { reason } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ConceptDeleteResponse> & {
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setDeletingConcept((cur) =>
          cur ? { ...cur, busy: false, error: data.error || `개념 제거 실패 (HTTP ${res.status})` } : null
        );
        return;
      }

      const removedId = concept.id;
      const affectedUnitIds = new Set<string>([deletingConcept.unitId]);
      for (const ch of data.affectedChapters ?? []) {
        if (ch.unitId) affectedUnitIds.add(ch.unitId);
      }

      setConceptsMap((prev) => {
        const next: Record<string, OntologyConceptDTO[]> = {};
        for (const [uid, list] of Object.entries(prev)) {
          next[uid] = list.filter((c) => c.id !== removedId);
        }
        return next;
      });
      setTree((prev) =>
        prev
          ? {
              ...prev,
              tracks: prev.tracks.map((track) => ({
                ...track,
                subjects: track.subjects.map((subject) => ({
                  ...subject,
                  chapters: subject.chapters.map((ch) =>
                    affectedUnitIds.has(ch.unitId)
                      ? { ...ch, conceptCount: Math.max(0, ch.conceptCount - 1) }
                      : ch
                  ),
                })),
              })),
            }
          : prev
      );
      invalidateCachedOntologyTree();
      api("/api/math-ontology/tree")
        .then(async (r) => {
          const t = (await r.json().catch(() => ({}))) as OntologyTreeResponse & { error?: string };
          if (r.ok && t.tracks) setTree(t);
        })
        .catch(() => {});

      if (selected?.concept.id === removedId) {
        setSelected(null);
        setExamples(null);
        setBatchTransfer(null);
        setCandidateTransfer(null);
        setImportedCandidates((cur) => (cur?.conceptId === removedId ? null : cur));
      }
      if (transferOpenId === removedId) setTransferOpenId(null);
      setDeletingConcept(null);

      const notice = data.cacheStatus ? cacheNotice({ cacheStatus: data.cacheStatus }) : "";
      showToast(`개념 #${removedId} "${concept.title}"을(를) 제거했습니다.${notice}`);
    } catch {
      setDeletingConcept((cur) =>
        cur ? { ...cur, busy: false, error: "개념 제거 실패 (네트워크 오류)" } : null
      );
    }
  };

  const applyLocalEdit = (values: { problemHtml: string; solutionHtml: string; answerHtml: string }) => {
    const target = editing?.problem;
    const conceptId = editing?.conceptId;
    setEditing(null);
    if (!target || conceptId == null) return;
    const patch = (p: OntologyProblemDTO) => (p.id === target.id ? { ...p, ...values } : p);
    setPickedMap((m) => {
      const next: Record<number, OntologyProblemDTO[]> = {};
      for (const [k, list] of Object.entries(m)) next[Number(k)] = list.map(patch);
      return next;
    });
    const dropRaw = (raw: Record<number, ImportedRawMd>) => {
      const { [target.id]: _removed, ...rest } = raw;
      void _removed;
      return rest;
    };
    setImportedCandidates((cur) =>
      cur ? { ...cur, problems: cur.problems.map(patch), rawByProblemId: dropRaw(cur.rawByProblemId) } : cur
    );
    const stored = importedRawByConceptRef.current[conceptId];
    if (stored) stored.rawByProblemId = dropRaw(stored.rawByProblemId);
    showToast(`문제 #${target.externalId}를 수정했습니다. 예제 등록 시 저장됩니다.`);
  };

  const registerPicked = async () => {
    if (!selected || registering || picked.length === 0) return;
    const conceptId = selected.concept.id;
    const unitId = selected.chapterUnitId;
    const trackId = selected.trackId;
    const importedForConcept =
      importedCandidates?.conceptId === conceptId
        ? importedCandidates
        : importedRawByConceptRef.current[conceptId] ?? null;
    const existingIds: number[] = [];
    const importedExamples: Array<{
      clientId: number;
      sectionLabel: string;
      sourceBook?: string;
      problemHtml: string;
      solutionHtml: string;
      answerHtml: string;
      hintHtml: string | null;
      problemMd?: string;
      solutionMd?: string;
      answerMd?: string;
      hintMd: string | null;
    }> = [];

    for (const p of picked) {
      if (p.id < 0 || p.relationKind === "imported") {
        const raw = importedForConcept?.rawByProblemId?.[p.id];
        importedExamples.push({
          clientId: p.id,
          sectionLabel: p.sectionLabel,
          sourceBook: p.sourceBook || importedForConcept?.fileName || undefined,
          problemHtml: p.problemHtml,
          solutionHtml: p.solutionHtml,
          answerHtml: p.answerHtml,
          hintHtml: p.hintHtml,
          problemMd: raw?.problemMd,
          solutionMd: raw?.solutionMd,
          answerMd: raw?.answerMd,
          hintMd: raw?.hintMd ?? null,
        });
      } else {
        existingIds.push(p.id);
      }
    }

    const payload =
      importedExamples.length === 0
        ? { conceptId, problemIds: existingIds }
        : {
            conceptId,
            ...(existingIds.length > 0 ? { problemIds: existingIds } : {}),
            importedExamples,
          };

    setRegistering(true);
    try {
      const res = await api("/api/math-ontology/concept-examples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        added?: number;
        skipped?: number;
        createdProblemIds?: number[];
        createdLegacyQuestionUnitIds?: number[];
        importedMapping?: Array<{
          clientId: number | null;
          problemId: number;
          legacyQuestionUnitId: number;
        }>;
        exampleCount?: number;
        cache?: {
          mode?: "targeted" | "invalidated" | "skipped";
          backend?: "redis" | "memory";
          updatedKeys?: number;
        };
      };
      if (!res.ok) {
        showToast(data.error || `예제 등록 실패 (HTTP ${res.status})`, true);
        return;
      }
      const added = Number(data.added ?? 0);
      const skipped = Number(data.skipped ?? 0);
      const createdLegacyCount = Array.isArray(data.createdLegacyQuestionUnitIds)
        ? data.createdLegacyQuestionUnitIds.length
        : Array.isArray(data.importedMapping)
          ? data.importedMapping.length
          : 0;
      if (added === 0) {
        showToast(`새로 등록할 예제가 없습니다. (이미 예제 ${skipped}개)`);
      } else if (createdLegacyCount > 0) {
        const cacheLabel =
          data.cache?.backend === "redis" ? "Redis 캐시 전파" : "캐시 전파";
        showToast(
          `예제 ${added}개를 등록했습니다. (MariaDB ${createdLegacyCount}건 · KG 반영 · ${cacheLabel})${
            skipped > 0 ? ` (이미 예제 ${skipped}개 제외)` : ""
          }`
        );
      } else {
        showToast(
          `예제 ${added}개를 등록했습니다.${skipped > 0 ? ` (이미 예제 ${skipped}개 제외)` : ""}`
        );
      }

      if (Array.isArray(data.importedMapping) && data.importedMapping.length > 0) {
        const mapByClientId = new Map<
          number,
          { problemId: number; legacyQuestionUnitId: number }
        >();
        for (const m of data.importedMapping) {
          if (typeof m.clientId === "number" && Number.isFinite(m.clientId)) {
            mapByClientId.set(m.clientId, {
              problemId: m.problemId,
              legacyQuestionUnitId: m.legacyQuestionUnitId,
            });
          }
        }
        if (mapByClientId.size > 0) {
          setImportedCandidates((prev) => {
            if (!prev || prev.conceptId !== conceptId) return prev;
            const nextWarnings = { ...prev.warningsByProblemId };
            const nextRaw = { ...prev.rawByProblemId };
            const nextProblems = prev.problems.map((p) => {
              const mapped = mapByClientId.get(p.id);
              if (!mapped) return p;
              if (nextWarnings[p.id]) {
                nextWarnings[mapped.problemId] = nextWarnings[p.id];
                delete nextWarnings[p.id];
              }
              if (nextRaw[p.id]) {
                nextRaw[mapped.problemId] = nextRaw[p.id];
                delete nextRaw[p.id];
              }
              return {
                ...p,
                id: mapped.problemId,
                legacyQuestionUnitId: mapped.legacyQuestionUnitId,
                externalId: `CE-IMP-C${conceptId}-${mapped.legacyQuestionUnitId}`,
                relationKind: "primary_concept",
              };
            });
            return {
              ...prev,
              problems: nextProblems,
              warningsByProblemId: nextWarnings,
              rawByProblemId: nextRaw,
            };
          });
          setOpenCandidateSolutions((prev) => {
            let changed = false;
            const next = new Set(prev);
            for (const [oldId, mapped] of mapByClientId) {
              if (next.has(oldId)) {
                next.delete(oldId);
                next.add(mapped.problemId);
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }
      }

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
    api(`/api/math-ontology/chapter-questions?unitId=${encodeURIComponent(selectedUnitId)}&candidates=1`, {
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
  }, [selectedUnitId, candidatesReload]);

  const handleUnitRegistered = (result: QuestionUnitCreateResponse) => {
    showToast(`새 문제 #${result.problemId}를 등록했습니다.`);
    if (result.kgSync?.error) {
      showToast(`원본은 저장했지만 KG 반영에 실패했습니다: ${result.kgSync.error}`, true);
    }
  };

  const handleUnitSaved = (result: QuestionUnitSaveResponse) => {
    const target = editing?.problem;
    setEditing(null);
    if (!target) return;
    showToast(`문제 #${target.externalId}를 저장했습니다.`);
    if (result.kgSync?.error) {
      showToast(`원본은 저장했지만 KG 반영에 실패했습니다: ${result.kgSync.error}`, true);
    }
    setPickedMap((m) => {
      const next: Record<number, OntologyProblemDTO[]> = {};
      for (const [k, list] of Object.entries(m)) {
        next[Number(k)] = list.map((p) =>
          p.id === target.id
            ? {
                ...p,
                problemHtml: result.problem.problemHtml,
                solutionHtml: result.problem.solutionHtml,
                answerHtml: result.problem.answerHtml,
              }
            : p
        );
      }
      return next;
    });
    setExamplesReload((n) => n + 1);
    setCandidatesReload((n) => n + 1);
  };

  const handleProblemTransferred = (r: ProblemTransferSuccessPayload) => {
    setExamples((cur) =>
      cur ? { ...cur, problems: cur.problems.filter((p) => p.id !== r.problemId) } : cur
    );
    setExamplesReload((n) => n + 1);
    setConceptsMap((m) => {
      const next: Record<string, OntologyConceptDTO[]> = {};
      for (const [unitId, list] of Object.entries(m)) {
        next[unitId] = list.map((c) =>
          c.id === r.fromConceptId
            ? { ...c, exampleCount: r.fromConceptExampleCount }
            : c.id === r.toConceptId
              ? { ...c, exampleCount: r.toConceptExampleCount }
              : c
        );
      }
      return next;
    });
    setSelected((cur) =>
      cur && cur.concept.id === r.fromConceptId
        ? { ...cur, concept: { ...cur.concept, exampleCount: r.fromConceptExampleCount } }
        : cur
    );
    showToast(
      r.edgeAction === "merged"
        ? `문제 #${r.externalId}는 이미 '${r.toConceptTitle}'에 연결되어 있어 현재 개념에서만 연결을 해제했습니다.`
        : `문제 #${r.externalId}를 '${r.toConceptTitle}' 개념으로 전이했습니다.`
    );
  };

  const handleProblemTransferredToUnit = (r: ProblemToUnitTransferPayload) => {
    setExamples((cur) =>
      cur ? { ...cur, problems: cur.problems.filter((p) => p.id !== r.problemId) } : cur
    );
    setExamplesReload((n) => n + 1);
    if (r.fromConceptId != null && r.fromConceptExampleCount != null) {
      const fromId = r.fromConceptId;
      const count = r.fromConceptExampleCount;
      setConceptsMap((m) => {
        const next: Record<string, OntologyConceptDTO[]> = {};
        for (const [unitId, list] of Object.entries(m)) {
          next[unitId] = list.map((c) => (c.id === fromId ? { ...c, exampleCount: count } : c));
        }
        return next;
      });
      setSelected((cur) =>
        cur && cur.concept.id === fromId ? { ...cur, concept: { ...cur.concept, exampleCount: count } } : cur
      );
    }
    setCandidatesReload((n) => n + 1);
    showToast(
      `문제 #${r.externalId}를 ${r.toSubjectName} ${r.toUnitName} 단원 문제로 옮겼습니다.` +
        (r.edgeAction === "merged" ? " 이미 해당 단원 문제여서 개념 연결만 해제했습니다." : "")
    );
  };

  // 전이한 후보 문제를 후보 목록(단원 문제·import)과 골라낸 목록에서 뺀다.
  const dropCandidate = (problemId: number) => {
    setCandidateTransfer(null);
    setCandidates((cur) => (cur ? { ...cur, problems: cur.problems.filter((p) => p.id !== problemId) } : cur));
    setCandidatesReload((n) => n + 1);
    setImportedCandidates((cur) => (cur ? { ...cur, problems: cur.problems.filter((p) => p.id !== problemId) } : cur));
    setPickedMap((m) => {
      const next: Record<number, OntologyProblemDTO[]> = {};
      for (const [k, list] of Object.entries(m)) {
        next[Number(k)] = list.filter((p) => p.id !== problemId);
      }
      return next;
    });
  };

  const handleCandidateTransferredToUnit = (r: ProblemToUnitTransferPayload) => {
    dropCandidate(r.problemId);
    showToast(`문제 #${r.externalId}를 ${r.toSubjectName} ${r.toUnitName} 단원으로 전이했습니다.`);
  };

  const handleCandidateAddedToConcept = (r: ProblemAddedToConceptPayload) => {
    dropCandidate(r.problemId);
    setConceptsMap((m) => {
      const next: Record<string, OntologyConceptDTO[]> = {};
      for (const [unitId, list] of Object.entries(m)) {
        next[unitId] = list.map((c) => (c.id === r.conceptId ? { ...c, exampleCount: r.exampleCount } : c));
      }
      return next;
    });
    setSelected((cur) =>
      cur && cur.concept.id === r.conceptId ? { ...cur, concept: { ...cur.concept, exampleCount: r.exampleCount } } : cur
    );
    if (selected && selected.concept.id === r.conceptId) setExamplesReload((n) => n + 1);
    showToast(
      r.added > 0
        ? `문제 #${r.externalId}를 '${r.conceptTitle}' 개념의 예제로 등록했습니다.`
        : `문제 #${r.externalId}는 이미 '${r.conceptTitle}' 개념의 예제입니다.`
    );
  };

  const handleBatchTransferred = (r: BatchProblemTransferPayload) => {
    setBatchTransfer(null);
    setCandidateTransfer(null);

    const movedExampleSet = new Set(r.transferredExampleIds);
    const movedCandidateSet = new Set(r.transferredCandidateIds);

    if (movedExampleSet.size > 0) {
      setExamples((cur) =>
        cur ? { ...cur, problems: cur.problems.filter((p) => !movedExampleSet.has(p.id)) } : cur
      );
      setExamplesReload((n) => n + 1);
    }

    if (movedCandidateSet.size > 0) {
      setCandidates((cur) =>
        cur ? { ...cur, problems: cur.problems.filter((p) => !movedCandidateSet.has(p.id)) } : cur
      );
      setPickedMap((m) => {
        const next: Record<number, OntologyProblemDTO[]> = {};
        for (const [k, list] of Object.entries(m)) {
          next[Number(k)] = list.filter((p) => !movedCandidateSet.has(p.id));
        }
        return next;
      });
      setCandidatesReload((n) => n + 1);
    }

    if (r.target.kind === "concept") {
      const targetConceptId = r.target.conceptId;
      const targetExampleCount = r.target.exampleCount;
      setConceptsMap((m) => {
        const next: Record<string, OntologyConceptDTO[]> = {};
        for (const [unitId, list] of Object.entries(m)) {
          next[unitId] = list.map((c) => {
            if (r.fromConceptId != null && r.fromConceptExampleCount != null && c.id === r.fromConceptId) {
              return { ...c, exampleCount: r.fromConceptExampleCount };
            }
            if (c.id === targetConceptId) {
              return { ...c, exampleCount: targetExampleCount };
            }
            return c;
          });
        }
        return next;
      });
      setSelected((cur) => {
        if (!cur) return cur;
        if (r.fromConceptId != null && r.fromConceptExampleCount != null && cur.concept.id === r.fromConceptId) {
          return { ...cur, concept: { ...cur.concept, exampleCount: r.fromConceptExampleCount } };
        }
        if (cur.concept.id === targetConceptId) {
          return { ...cur, concept: { ...cur.concept, exampleCount: targetExampleCount } };
        }
        return cur;
      });
      if (selected && selected.concept.id === targetConceptId && movedExampleSet.size === 0) {
        setExamplesReload((n) => n + 1);
      }
      const exLen = r.transferredExampleIds.length;
      const candLen = r.transferredCandidateIds.length;
      const mergeNote = r.mergedCount > 0 ? ` (병합 ${r.mergedCount}건 포함)` : "";
      if (exLen > 0 && candLen > 0) {
        showToast(
          `문제 ${r.totalCount}개(예제 ${exLen} · 후보 ${candLen})를 '${r.target.conceptTitle}' 개념으로 전이했습니다.${mergeNote}`
        );
      } else if (exLen > 0) {
        showToast(`예제 ${exLen}개를 '${r.target.conceptTitle}' 개념으로 전이했습니다.${mergeNote}`);
      } else {
        showToast(`후보 문제 ${candLen}개를 '${r.target.conceptTitle}' 개념의 예제로 등록했습니다.${mergeNote}`);
      }
    } else {
      if (r.fromConceptId != null && r.fromConceptExampleCount != null) {
        const fromId = r.fromConceptId;
        const count = r.fromConceptExampleCount;
        setConceptsMap((m) => {
          const next: Record<string, OntologyConceptDTO[]> = {};
          for (const [unitId, list] of Object.entries(m)) {
            next[unitId] = list.map((c) => (c.id === fromId ? { ...c, exampleCount: count } : c));
          }
          return next;
        });
        setSelected((cur) =>
          cur && cur.concept.id === fromId ? { ...cur, concept: { ...cur.concept, exampleCount: count } } : cur
        );
      }
      if (movedCandidateSet.size === 0) {
        setCandidatesReload((n) => n + 1);
      }
      const exLen = r.transferredExampleIds.length;
      const candLen = r.transferredCandidateIds.length;
      const mergeNote = r.mergedCount > 0 ? ` (병합 ${r.mergedCount}건 포함)` : "";
      const countLabel =
        exLen > 0 && candLen > 0
          ? `문제 ${r.totalCount}개(예제 ${exLen} · 후보 ${candLen})`
          : exLen > 0
            ? `예제 ${exLen}개`
            : `후보 문제 ${candLen}개`;
      showToast(
        `${countLabel}를 ${r.target.subjectName} ${r.target.unitName} 단원으로 전이했습니다.${mergeNote}`
      );
    }
  };

  const exState = selected && examples?.conceptId === selected.concept.id ? examples : null;
  const exLoading = selected != null && exState == null;
  const candState = selected && candidates?.unitId === selected.chapterUnitId ? candidates : null;
  const activeImported =
    selected && importedCandidates?.conceptId === selected.concept.id
      ? importedCandidates
      : null;
  const candLoading = selected != null && !activeImported && candState == null;
  const displayedCandidates = useMemo(
    () => (activeImported ? activeImported.problems : candState?.problems ?? []),
    [activeImported, candState]
  );
  const transferableCandidates = useMemo(
    () => displayedCandidates.filter((p) => p.id > 0 && p.relationKind !== "imported"),
    [displayedCandidates]
  );
  const picked = selected ? pickedMap[selected.concept.id] ?? [] : [];
  const exampleIds = new Set((exState?.problems ?? []).map((p) => p.id));
  const pickedIds = new Set(picked.map((p) => p.id));
  // 다른 개념을 선택하면 열린 후보 전이 패널은 자동으로 닫힌다.
  const candidateTransferOpenId =
    candidateTransfer && candidateTransfer.conceptId === selectedId ? candidateTransfer.problemId : null;

  const activeBatchExampleIds = useMemo(() => {
    if (!selected || !batchTransfer || batchTransfer.conceptId !== selected.concept.id) return [];
    const valid = new Set((exState?.problems ?? []).map((p) => p.id));
    return batchTransfer.exampleIds.filter((id) => valid.has(id));
  }, [selected, batchTransfer, exState]);

  const activeBatchCandidateIds = useMemo(() => {
    if (!selected || !batchTransfer || batchTransfer.conceptId !== selected.concept.id) return [];
    const valid = new Set(transferableCandidates.map((p) => p.id));
    return batchTransfer.candidateIds.filter((id) => valid.has(id));
  }, [selected, batchTransfer, transferableCandidates]);

  const batchExampleSet = useMemo(() => new Set(activeBatchExampleIds), [activeBatchExampleIds]);
  const batchCandidateSet = useMemo(() => new Set(activeBatchCandidateIds), [activeBatchCandidateIds]);
  const selectedDockExamples = useMemo(
    () =>
      (exState?.problems ?? [])
        .filter((p) => batchExampleSet.has(p.id))
        .map((p) => ({ id: p.id, externalId: p.externalId })),
    [exState, batchExampleSet]
  );
  const selectedDockCandidates = useMemo(
    () =>
      transferableCandidates
        .filter((p) => batchCandidateSet.has(p.id))
        .map((p) => ({ id: p.id, externalId: p.externalId })),
    [transferableCandidates, batchCandidateSet]
  );
  const batchPanelOpen = Boolean(
    selected &&
      batchTransfer &&
      batchTransfer.conceptId === selected.concept.id &&
      batchTransfer.open
  );
  const allExamplesSelected =
    (exState?.problems.length ?? 0) > 0 &&
    (exState?.problems ?? []).every((p) => batchExampleSet.has(p.id));
  const allCandidatesSelected =
    transferableCandidates.length > 0 &&
    transferableCandidates.every((p) => batchCandidateSet.has(p.id));

  const toggleBatchExample = (problemId: number) => {
    if (!selected) return;
    const conceptId = selected.concept.id;
    setBatchTransfer((cur) => {
      const base =
        cur && cur.conceptId === conceptId
          ? cur
          : { conceptId, exampleIds: [], candidateIds: [], open: false };
      const exists = base.exampleIds.includes(problemId);
      const nextExampleIds = exists
        ? base.exampleIds.filter((id) => id !== problemId)
        : [...base.exampleIds, problemId];
      if (!base.open && nextExampleIds.length === 0 && base.candidateIds.length === 0) return null;
      return { ...base, exampleIds: nextExampleIds };
    });
  };

  const toggleBatchCandidate = (problemId: number) => {
    if (!selected) return;
    const conceptId = selected.concept.id;
    setBatchTransfer((cur) => {
      const base =
        cur && cur.conceptId === conceptId
          ? cur
          : { conceptId, exampleIds: [], candidateIds: [], open: false };
      const exists = base.candidateIds.includes(problemId);
      const nextCandidateIds = exists
        ? base.candidateIds.filter((id) => id !== problemId)
        : [...base.candidateIds, problemId];
      if (!base.open && base.exampleIds.length === 0 && nextCandidateIds.length === 0) return null;
      return { ...base, candidateIds: nextCandidateIds };
    });
  };

  const toggleAllBatchExamples = () => {
    if (!selected || !exState) return;
    const conceptId = selected.concept.id;
    const allIds = exState.problems.map((p) => p.id);
    setBatchTransfer((cur) => {
      const base =
        cur && cur.conceptId === conceptId
          ? cur
          : { conceptId, exampleIds: [], candidateIds: [], open: false };
      const nextExampleIds = allExamplesSelected ? [] : allIds;
      if (!base.open && nextExampleIds.length === 0 && base.candidateIds.length === 0) return null;
      return { ...base, exampleIds: nextExampleIds };
    });
  };

  const toggleAllBatchCandidates = () => {
    if (!selected) return;
    const conceptId = selected.concept.id;
    const allIds = transferableCandidates.map((p) => p.id);
    setBatchTransfer((cur) => {
      const base =
        cur && cur.conceptId === conceptId
          ? cur
          : { conceptId, exampleIds: [], candidateIds: [], open: false };
      const nextCandidateIds = allCandidatesSelected ? [] : allIds;
      if (!base.open && base.exampleIds.length === 0 && nextCandidateIds.length === 0) return null;
      return { ...base, candidateIds: nextCandidateIds };
    });
  };

  const toggleDockOpen = useCallback(() => {
    if (!selected) return;
    const conceptId = selected.concept.id;
    setBatchTransfer((cur) => {
      if (cur && cur.conceptId === conceptId) {
        return { ...cur, open: !cur.open };
      }
      return { conceptId, exampleIds: [], candidateIds: [], open: true };
    });
  }, [selected]);

  const closeDock = useCallback(() => {
    setBatchTransfer((cur) => {
      if (!cur) return null;
      if (cur.exampleIds.length === 0 && cur.candidateIds.length === 0) return null;
      return { ...cur, open: false };
    });
  }, []);

  const renderConcept = (
    concept: OntologyConceptDTO,
    track: OntologyTrackDTO,
    subject: OntologySubjectDTO,
    chapter: OntologyChapterDTO,
    upper: OntologyConceptDTO | undefined
  ) => {
    const isSel = selectedId === concept.id;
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
          <div className="shrink-0 ml-auto flex items-center gap-1">
            <button
              type="button"
              data-testid={`concept-up-${concept.id}`}
              title={upper ? "바로 위 개념과 순서 바꾸기" : "단원의 첫 개념입니다"}
              aria-label={`개념 #${concept.id} 위로 이동`}
              disabled={!upper || swappingUnits.has(chapter.unitId)}
              onClick={(e) => {
                e.stopPropagation();
                if (upper) void moveConceptUp(concept, upper, track.id, chapter.unitId);
              }}
              className="p-1 rounded-md border border-white/20 text-gray-300 hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              data-testid={`concept-sync-${concept.id}`}
              title={`개념 #${concept.id} 원본(coo.qoolla.com) 변경분 반영 및 Redis 캐시 전파`}
              aria-label={`개념 #${concept.id} 원본 동기화 및 캐시 전파`}
              disabled={Boolean(syncStates[concept.id])}
              onClick={(e) => {
                e.stopPropagation();
                void syncConcept(concept, track.id, chapter.unitId);
              }}
              className="p-1 rounded-md border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${syncStates[concept.id] ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              data-testid={`concept-id-copy-${concept.id}`}
              title={`개념 #${concept.id} 예제 찾기 프롬프트 복사`}
              aria-label={`개념 #${concept.id} 예제 찾기 프롬프트 복사`}
              onClick={(e) => {
                e.stopPropagation();
                void copyConceptPrompt(concept, subject, chapter);
              }}
              className="px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-semibold border-sky-500/40 text-sky-300 hover:bg-sky-500/10"
            >
              #{concept.id}
            </button>
            <button
              type="button"
              data-testid={`concept-delete-${concept.id}`}
              aria-expanded={deletingConcept?.conceptId === concept.id}
              title={
                concept.exampleCount > 0
                  ? `연결된 예제 ${concept.exampleCount}개를 먼저 전이한 뒤 제거할 수 있습니다`
                  : `개념 #${concept.id} 중복 제거`
              }
              aria-label={`개념 #${concept.id} 제거`}
              onClick={(e) => {
                e.stopPropagation();
                setDeletingConcept((cur) =>
                  cur?.conceptId === concept.id
                    ? null
                    : { conceptId: concept.id, unitId: chapter.unitId, reason: "" }
                );
              }}
              className={`p-1 rounded-md border transition-colors ${
                deletingConcept?.conceptId === concept.id
                  ? "border-red-400/70 bg-red-500/20 text-red-200"
                  : "border-red-500/35 text-red-300 hover:bg-red-500/10"
              }`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
        {concept.statementHtml?.trim() && (
          <div className="max-h-[160px] overflow-y-auto text-xs text-gray-300">
            <MathView text={concept.statementHtml} html className={HTML_CLASS} />
          </div>
        )}
        <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-200">
            예제 {concept.exampleCount}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              data-testid={`concept-edit-${concept.id}`}
              disabled={!(concept.sourceId > 0)}
              title={concept.sourceId > 0 ? "제목·본문·단원 수정" : "원본(MariaDB)이 없는 개념은 수정할 수 없습니다"}
              onClick={() => setEditingConcept({ conceptId: concept.id, unitId: chapter.unitId })}
              className="px-2 py-1 rounded-lg border border-sky-500/40 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/10 disabled:opacity-50"
            >
              수정
            </button>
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
              data-testid={`concept-select-${concept.id}`}
              aria-pressed={isSel}
              onClick={() => {
                if (selectedId !== concept.id) setBatchTransfer(null);
                setSelected({
                  concept,
                  trackId: track.id,
                  subjectName: subject.name,
                  chapterName: chapter.name,
                  chapterUnitId: chapter.unitId,
                });
              }}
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
        {deletingConcept?.conceptId === concept.id && (
          <div
            data-testid={`concept-delete-panel-${concept.id}`}
            className="rounded-lg border border-red-500/40 bg-red-950/35 p-2.5 space-y-2 text-[11px]"
          >
            <div className="font-semibold text-red-200">
              중복 개념 제거 (#{concept.id})
            </div>
            {concept.exampleCount > 0 ? (
              <>
                <p className="text-red-200/90 leading-relaxed">
                  연결된 예제 문제가 {concept.exampleCount}개 있어 바로 제거할 수 없습니다. 먼저 예제를 다른 개념이나 단원으로 전이한 뒤 다시 시도하세요.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    data-testid={`concept-delete-cancel-${concept.id}`}
                    onClick={() => setDeletingConcept(null)}
                    className="px-2 py-0.5 rounded-lg border border-white/15 text-gray-300 hover:text-white"
                  >
                    닫기
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-gray-300 leading-relaxed">
                  MariaDB 원본 비활성화(`is_on=0`), KG 단원 연결 해제·숨김 처리, 캐시 전파를 진행합니다.
                </p>
                <input
                  type="text"
                  data-testid={`concept-delete-reason-${concept.id}`}
                  value={deletingConcept.reason}
                  disabled={deletingConcept.busy}
                  onChange={(e) =>
                    setDeletingConcept((cur) => (cur ? { ...cur, reason: e.target.value } : null))
                  }
                  placeholder="제거 사유 (선택) — 예: 중복 등록"
                  maxLength={500}
                  className="w-full rounded-lg border border-white/15 bg-black/45 px-2 py-1 text-[11px] text-gray-100 placeholder:text-gray-500 focus:border-red-400/60 focus:outline-none"
                />
                {deletingConcept.error && (
                  <p
                    data-testid={`concept-delete-error-${concept.id}`}
                    className="text-red-300"
                  >
                    {deletingConcept.error}
                  </p>
                )}
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    data-testid={`concept-delete-cancel-${concept.id}`}
                    disabled={deletingConcept.busy}
                    onClick={() => setDeletingConcept(null)}
                    className="px-2 py-0.5 rounded-lg border border-white/15 text-gray-300 hover:text-white disabled:opacity-50"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    data-testid={`concept-delete-submit-${concept.id}`}
                    disabled={deletingConcept.busy}
                    onClick={() => void confirmDeleteConcept(concept)}
                    className="px-2.5 py-0.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-500 disabled:opacity-50"
                  >
                    {deletingConcept.busy ? "제거 중…" : "제거 확인"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="flex-1 min-h-0 relative bg-[#0b0f19] text-gray-200">
      <div className="grid grid-cols-3 h-full min-h-0 divide-x divide-white/5">
        {/* 왼쪽 */}
        <section data-testid="concept-examples-left" className="min-h-0 overflow-y-auto p-3 space-y-3">
          <div className="flex items-center gap-1.5">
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
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              data-testid="concept-examples-import-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleImportFile(file);
              }}
              className="hidden"
            />
            <button
              type="button"
              data-testid="concept-examples-import-btn"
              title="예제 후보 JSON 파일 불러오기"
              disabled={importing}
              onClick={() => importInputRef.current?.click()}
              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              {importing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
              <span>import</span>
            </button>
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
                                  <div key={chapter.unitId} className="space-y-1">
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        data-testid={`chapter-node-${chapter.unitId}`}
                                        onClick={() => toggleChapter(chapter, track)}
                                        className="flex items-center gap-1 text-xs text-gray-300 hover:text-white min-w-0"
                                      >
                                        {open ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
                                        <span className="truncate">{chapter.name}</span>
                                        <span className="text-[10px] text-gray-500 shrink-0">({chapter.conceptCount})</span>
                                        {loadingUnits.has(chapter.unitId) && (
                                          <Loader2 className="w-3 h-3 animate-spin shrink-0" data-testid={`chapter-spinner-${chapter.unitId}`} />
                                        )}
                                      </button>
                                      {!chapter.isExtra && (
                                        <button
                                          type="button"
                                          data-testid={`chapter-rename-${chapter.unitId}`}
                                          title="단원명 변경"
                                          aria-label={`${chapter.name} 단원명 변경`}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setRenamingUnit((cur) =>
                                              cur?.unitId === chapter.unitId
                                                ? null
                                                : {
                                                    unitId: chapter.unitId,
                                                    name: chapter.name,
                                                    previousName: chapter.name,
                                                    error: null,
                                                  }
                                            );
                                          }}
                                          className="p-0.5 rounded text-gray-500 hover:text-amber-300 hover:bg-white/10 shrink-0"
                                        >
                                          <Pencil className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                    {renamingUnit?.unitId === chapter.unitId && (
                                      <div
                                        data-testid={`chapter-rename-form-${chapter.unitId}`}
                                        className="ml-4 rounded-lg border border-amber-500/35 bg-amber-950/25 p-2 space-y-1.5"
                                      >
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="text"
                                            data-testid={`chapter-rename-input-${chapter.unitId}`}
                                            value={renamingUnit.name}
                                            disabled={renamingUnit.busy}
                                            maxLength={127}
                                            onChange={(e) =>
                                              setRenamingUnit((cur) =>
                                                cur ? { ...cur, name: e.target.value, error: null } : null
                                              )
                                            }
                                            onKeyDown={(e) => {
                                              if (e.key === "Enter") {
                                                e.preventDefault();
                                                void submitUnitRename();
                                              } else if (e.key === "Escape") {
                                                e.preventDefault();
                                                setRenamingUnit(null);
                                              }
                                            }}
                                            className="flex-1 min-w-0 rounded border border-white/15 bg-black/50 px-2 py-1 text-[11px] text-white focus:border-amber-400/60 focus:outline-none"
                                          />
                                          <button
                                            type="button"
                                            data-testid={`chapter-rename-submit-${chapter.unitId}`}
                                            disabled={
                                              renamingUnit.busy ||
                                              !renamingUnit.name.trim() ||
                                              renamingUnit.name.trim() === renamingUnit.previousName
                                            }
                                            onClick={() => void submitUnitRename()}
                                            className="px-2 py-1 rounded bg-amber-500 text-[10px] font-semibold text-black hover:bg-amber-400 disabled:opacity-45 shrink-0"
                                          >
                                            {renamingUnit.busy ? "저장 중…" : "저장"}
                                          </button>
                                          <button
                                            type="button"
                                            data-testid={`chapter-rename-cancel-${chapter.unitId}`}
                                            disabled={renamingUnit.busy}
                                            onClick={() => setRenamingUnit(null)}
                                            className="px-1.5 py-1 rounded border border-white/15 text-[10px] text-gray-300 hover:text-white shrink-0"
                                          >
                                            취소
                                          </button>
                                        </div>
                                        {renamingUnit.error && (
                                          <p
                                            data-testid={`chapter-rename-error-${chapter.unitId}`}
                                            className="text-[10px] text-red-300"
                                          >
                                            {renamingUnit.error}
                                          </p>
                                        )}
                                      </div>
                                    )}
                                    {open && (
                                      <div className="ml-4 mt-1.5 space-y-2">
                                        {unitErrors[chapter.unitId] && (
                                          <p className="text-[11px] text-red-300">{unitErrors[chapter.unitId]}</p>
                                        )}
                                        {concepts && visible.length === 0 && (
                                          <p className="text-[11px] text-gray-500">조건에 맞는 개념이 없습니다</p>
                                        )}
                                        {visible.map((c, i) => renderConcept(c, track, subject, chapter, visible[i - 1]))}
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
                  {exState && !exState.error && exState.problems.length > 0 && (
                    <button
                      type="button"
                      data-testid="center-select-all-transfer"
                      onClick={toggleAllBatchExamples}
                      className="ml-auto px-2 py-0.5 rounded-lg border border-violet-500/35 text-[10px] font-semibold text-violet-200 hover:bg-violet-500/15"
                    >
                      {allExamplesSelected ? "선택 해제" : "전체 선택"}
                    </button>
                  )}
                </div>
              </header>
              {exLoading && <p className="text-xs text-gray-400">문제 목록을 불러오는 중입니다…</p>}
              {exState?.error && <p className="text-xs text-red-300">{exState.error}</p>}
              {exState && !exState.error && exState.problems.length === 0 && (
                <p className="text-xs text-gray-400">연결된 예제 문제가 없습니다.</p>
              )}
              {exState?.problems.map((p, i) => (
                <CenterProblemCard
                  key={`${selected.concept.id}-${p.id}`}
                  problem={p}
                  index={i}
                  conceptId={selected.concept.id}
                  chapterUnitId={selected.chapterUnitId}
                  selectedForTransfer={batchExampleSet.has(p.id)}
                  onToggleTransferSelect={() => toggleBatchExample(p.id)}
                  onTransferred={handleProblemTransferred}
                  onTransferredToUnit={handleProblemTransferredToUnit}
                  onError={(msg) => showToast(msg, true)}
                  onEdit={() => setEditing({ problem: p, conceptId: selected.concept.id })}
                />
              ))}
            </>
          )}
        </section>

        {/* 오른쪽 */}
        <section data-testid="concept-examples-right" className="min-h-0 flex flex-col divide-y divide-white/5">
          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <h3 className="text-xs font-bold text-white shrink-0">후보 문제</h3>
                {activeImported && (
                  <span
                    data-testid="imported-candidates-badge"
                    className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-semibold text-emerald-200 truncate"
                  >
                    import: {activeImported.fileName} ({activeImported.problems.length}개)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {selected && transferableCandidates.length > 0 && (
                  <button
                    type="button"
                    data-testid="candidates-select-all-transfer"
                    onClick={toggleAllBatchCandidates}
                    className="px-2 py-0.5 rounded-lg border border-violet-500/35 text-[10px] font-semibold text-violet-200 hover:bg-violet-500/15"
                  >
                    {allCandidatesSelected ? "선택 해제" : "전체 선택"}
                  </button>
                )}
                {activeImported && (
                  <button
                    type="button"
                    data-testid="clear-imported-candidates"
                    onClick={() => setImportedCandidates(null)}
                    className="px-2 py-0.5 rounded-lg border border-white/10 text-[10px] text-gray-300 hover:text-white"
                  >
                    단원 문제 보기
                  </button>
                )}
              </div>
            </div>
            {!selected && <p className="text-xs text-gray-400">개념을 선택하면 후보 문제가 표시됩니다</p>}
            {candLoading && <p className="text-xs text-gray-400">후보 문제를 불러오는 중입니다…</p>}
            {!activeImported && candState?.error && <p className="text-xs text-red-300">{candState.error}</p>}
            {selected &&
              displayedCandidates.map((p) => {
                const isExample = exampleIds.has(p.id);
                const isPicked = pickedIds.has(p.id);
                const hasSol = Boolean(p.solutionHtml?.trim() || p.answerHtml?.trim());
                const solOpen = openCandidateSolutions.has(p.id);
                const mathWarnings = activeImported?.warningsByProblemId[p.id];
                const isTransferableCandidate = p.id > 0 && p.relationKind !== "imported";
                const isCandSelectedForTransfer =
                  isTransferableCandidate && batchCandidateSet.has(p.id);
                return (
                  <div
                    key={p.id}
                    data-testid={`candidate-problem-${p.id}`}
                    className={`rounded-lg border p-2 space-y-1.5 transition-colors ${
                      isCandSelectedForTransfer
                        ? "border-violet-400/60 bg-violet-500/[0.08]"
                        : activeImported
                          ? "border-emerald-500/25 bg-emerald-500/[0.04]"
                          : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px]">
                      {isTransferableCandidate && (
                        <input
                          type="checkbox"
                          data-testid={`select-transfer-candidate-${p.id}`}
                          aria-label={`후보 #${p.externalId} 일괄 전이 선택`}
                          checked={isCandSelectedForTransfer}
                          onChange={() => toggleBatchCandidate(p.id)}
                          className="h-3.5 w-3.5 rounded accent-violet-500 cursor-pointer shrink-0"
                        />
                      )}
                      <span className="font-mono text-gray-400">{p.externalId}</span>
                      <span className="text-gray-300">{getSectionLabel(p.sectionType, p.sectionLabel)}</span>
                      {mathWarnings && mathWarnings.length > 0 && (
                        <span
                          data-testid={`candidate-math-warning-${p.id}`}
                          title={mathWarnings.join(" / ")}
                          className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[10px] font-semibold text-amber-200"
                        >
                          수식 점검 {mathWarnings.length}
                        </span>
                      )}
                      <div className="ml-auto flex items-center gap-1.5">
                        {hasSol && (
                          <button
                            type="button"
                            data-testid={`candidate-solution-toggle-${p.id}`}
                            onClick={() =>
                              setOpenCandidateSolutions((prev) => {
                                const next = new Set(prev);
                                if (next.has(p.id)) next.delete(p.id);
                                else next.add(p.id);
                                return next;
                              })
                            }
                            className="px-2 py-0.5 rounded-lg border border-sky-500/35 text-sky-300 text-[10px] font-semibold hover:bg-sky-500/10"
                          >
                            {solOpen ? "풀이 접기" : "풀이 보기"}
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`pick-problem-${p.id}`}
                          disabled={isExample || isPicked}
                          onClick={() => setPickedMap((m) => togglePicked(m, selected.concept.id, p, "add"))}
                          className="px-2 py-0.5 rounded-lg border border-orange-500/40 text-orange-300 font-semibold disabled:opacity-50 disabled:border-white/10 disabled:text-gray-400"
                        >
                          {isExample ? "이미 예제" : isPicked ? "골라냄" : "골라내기"}
                        </button>
                      </div>
                    </div>
                    <div
                      className={`text-xs text-gray-200 ${
                        activeImported
                          ? "max-h-40 overflow-y-auto"
                          : "max-h-24 overflow-hidden"
                      }`}
                    >
                      <MathView text={p.problemHtml} html className={HTML_CLASS} />
                    </div>
                    {hasSol && solOpen && (
                      <div
                        data-testid={`candidate-solution-${p.id}`}
                        className="space-y-1.5 border-t border-white/10 pt-1.5 text-xs text-gray-200"
                      >
                        {p.answerHtml?.trim() && (
                          <div>
                            <div className="text-[10px] font-bold text-emerald-300">정답</div>
                            <MathView text={p.answerHtml} html className={HTML_CLASS} />
                          </div>
                        )}
                        {p.solutionHtml?.trim() && (
                          <div>
                            <div className="text-[10px] font-bold text-amber-300">풀이</div>
                            <MathView text={p.solutionHtml} html className={HTML_CLASS} />
                          </div>
                        )}
                      </div>
                    )}
                    {p.id >= 0 && p.relationKind !== "imported" && (
                      <>
                        <div
                          data-testid={`candidate-actions-${p.id}`}
                          className="flex items-center gap-1.5 border-t border-white/10 pt-1.5"
                        >
                          <button
                            type="button"
                            data-testid={`candidate-transfer-${p.id}`}
                            aria-expanded={candidateTransferOpenId === p.id}
                            onClick={() =>
                              setCandidateTransfer(
                                candidateTransferOpenId === p.id
                                  ? null
                                  : { conceptId: selected.concept.id, problemId: p.id }
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-red-500/50 text-[10px] font-semibold text-red-300 hover:bg-red-500/10"
                          >
                            <ArrowRightLeft className="h-3 w-3" />
                            개념전이
                          </button>
                          <button
                            type="button"
                            data-testid={`candidate-edit-${p.id}`}
                            disabled={p.legacyQuestionUnitId == null || p.legacyQuestionUnitId <= 0}
                            title={
                              p.legacyQuestionUnitId == null || p.legacyQuestionUnitId <= 0
                                ? "원본 문제(question_units) ID가 없어 편집할 수 없습니다."
                                : undefined
                            }
                            onClick={() => setEditing({ problem: p, conceptId: selected.concept.id })}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-sky-500/40 text-[10px] font-semibold text-sky-300 hover:bg-sky-500/10 disabled:opacity-50"
                          >
                            <Pencil className="h-3 w-3" />
                            수정
                          </button>
                        </div>
                        {candidateTransferOpenId === p.id && (
                          <ProblemConceptTransferPanel
                            problemId={p.id}
                            externalId={p.externalId}
                            fromUnitId={selected.chapterUnitId}
                            onCancel={() => setCandidateTransfer(null)}
                            onTransferredToUnit={handleCandidateTransferredToUnit}
                            onAddedToConcept={handleCandidateAddedToConcept}
                          />
                        )}
                      </>
                    )}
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
                  {p.id < 0 || p.relationKind === "imported" ? (
                    <button
                      type="button"
                      data-testid={`edit-picked-problem-${p.id}`}
                      disabled={registering}
                      onClick={() =>
                        selected && setEditing({ problem: p, conceptId: selected.concept.id, local: true })
                      }
                      className="ml-auto px-2 py-0.5 rounded-lg border border-sky-500/40 text-sky-300 hover:bg-sky-500/10 disabled:opacity-50"
                    >
                      편집
                    </button>
                  ) : (
                    (() => {
                      const noLegacy = p.legacyQuestionUnitId == null || p.legacyQuestionUnitId <= 0;
                      return (
                        <button
                          type="button"
                          data-testid={`fix-request-picked-problem-${p.id}`}
                          disabled={registering || noLegacy}
                          title={noLegacy ? "원본 문제(question_units) ID가 없어 편집할 수 없습니다." : undefined}
                          onClick={() => selected && setEditing({ problem: p, conceptId: selected.concept.id })}
                          className="ml-auto px-2 py-0.5 rounded-lg border border-orange-500/40 text-orange-300 hover:bg-orange-500/10 disabled:opacity-50"
                        >
                          수정
                        </button>
                      );
                    })()
                  )}
                  <button
                    type="button"
                    data-testid={`unpick-problem-${p.id}`}
                    disabled={registering}
                    onClick={() => selected && setPickedMap((m) => togglePicked(m, selected.concept.id, p, "remove"))}
                    className="px-2 py-0.5 rounded-lg border border-white/10 text-gray-300 hover:text-white disabled:opacity-50"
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

      {selected && (
        <ConceptTransferDock
          open={batchPanelOpen}
          fromConceptId={selected.concept.id}
          fromUnitId={selected.chapterUnitId}
          selectedExamples={selectedDockExamples}
          selectedCandidates={selectedDockCandidates}
          onToggleOpen={toggleDockOpen}
          onClose={closeDock}
          onRemoveExample={toggleBatchExample}
          onRemoveCandidate={toggleBatchCandidate}
          onClearAll={() =>
            setBatchTransfer((cur) =>
              cur ? { ...cur, exampleIds: [], candidateIds: [] } : null
            )
          }
          onBatchTransferred={handleBatchTransferred}
        />
      )}

      {editingConcept && (
        <ConceptFormModal
          conceptId={editingConcept.conceptId}
          onClose={() => setEditingConcept(null)}
          onSaved={handleConceptSaved}
          onRegistered={handleConceptRegistered}
        />
      )}

      {editing && (
        <UnitFormModal
          problem={editing.problem}
          conceptId={editing.conceptId}
          onClose={() => setEditing(null)}
          onSaved={handleUnitSaved}
          onRegistered={editing.local ? undefined : handleUnitRegistered}
          local={editing.local ? { onApply: applyLocalEdit } : undefined}
        />
      )}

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
