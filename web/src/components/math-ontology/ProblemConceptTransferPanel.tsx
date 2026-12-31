"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRightLeft,
  ChevronRight,
  FolderTree,
  Loader2,
  Search,
  X,
} from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import type {
  ChapterConceptsResponse,
  OntologyConceptDTO,
  OntologySearchItem,
  OntologySearchResponse,
  OntologyTrackId,
  OntologyTreeResponse,
} from "@/lib/mathOntology";

export interface ProblemTransferSuccessPayload {
  problemId: number;
  externalId: string;
  fromConceptId: number;
  fromConceptTitle: string;
  toConceptId: number;
  toConceptTitle: string;
  edgeAction: "moved" | "merged";
  fromConceptExampleCount: number;
  toConceptExampleCount: number;
}

export interface ProblemToUnitTransferPayload {
  problemId: number;
  externalId: string;
  source: "concept" | "unit";
  fromConceptId: number | null;
  fromConceptExampleCount: number | null;
  fromUnitId: string | null;
  toUnitId: string;
  toUnitName: string;
  toSubjectName: string;
  edgeAction: "moved" | "merged";
  toUnitProblemCount: number;
}

export interface ProblemAddedToConceptPayload {
  problemId: number;
  externalId: string;
  conceptId: number;
  conceptTitle: string;
  added: number;
  exampleCount: number;
}

export interface BatchProblemTransferPayload {
  totalCount: number;
  movedCount: number;
  mergedCount: number;
  transferredExampleIds: number[];
  transferredCandidateIds: number[];
  target:
    | {
        kind: "concept";
        conceptId: number;
        conceptTitle: string;
        exampleCount: number;
      }
    | {
        kind: "unit";
        unitId: string;
        unitName: string;
        subjectName: string;
        problemCount: number;
      };
  fromConceptId: number | null;
  fromConceptExampleCount: number | null;
  fromUnitId: string | null;
}

export interface ProblemConceptTransferPanelProps {
  problemId?: number;
  externalId?: string;
  /** 개념 출발 모드 (또는 일괄 모드에서 선택된 현재 개념 ID) */
  fromConceptId?: number;
  /** 단원 출발(후보 문제) 모드 (또는 일괄 모드에서 현재 단원 ID) */
  fromUnitId?: string;
  /** 일괄 전이 모드: 선택한 기존 예제 ID 및 후보 문제 ID */
  batch?: {
    exampleProblemIds: number[];
    candidateProblemIds: number[];
  };
  onCancel: () => void;
  onTransferred?: (result: ProblemTransferSuccessPayload) => void;
  onTransferredToUnit?: (result: ProblemToUnitTransferPayload) => void;
  onAddedToConcept?: (result: ProblemAddedToConceptPayload) => void;
  onBatchTransferred?: (result: BatchProblemTransferPayload) => void;
}

interface SelectedTargetConcept {
  kind: "concept";
  conceptId: number;
  title: string;
  trackId: OntologyTrackId;
  trackName: string;
  subjectName: string;
  chapterName: string;
}

interface SelectedTargetUnit {
  kind: "unit";
  unitId: string;
  unitName: string;
  grade: number | null;
  trackId: OntologyTrackId;
  trackName: string;
  subjectName: string;
}

type SelectedTarget = SelectedTargetConcept | SelectedTargetUnit;

type TransferTab = "search" | "browse" | "unit";

const TRACK_FILTER_OPTIONS: readonly {
  value: OntologyTrackId | "all";
  label: string;
}[] = [
  { value: "all", label: "전체" },
  { value: "basic", label: "기본 과정 (고등 제외)" },
  { value: "high", label: "고등학교 과정" },
];

// Module-level cache for `/api/math-ontology/tree` so repeated opens of "단원 탐색" are instant.
let cachedOntologyTree: OntologyTreeResponse | null = null;
let inflightOntologyTree: Promise<OntologyTreeResponse> | null = null;

export function invalidateCachedOntologyTree(): void {
  cachedOntologyTree = null;
}

async function fetchOntologyTreeCached(): Promise<OntologyTreeResponse> {
  if (cachedOntologyTree) {
    return cachedOntologyTree;
  }
  if (!inflightOntologyTree) {
    inflightOntologyTree = api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<OntologyTreeResponse> & {
          error?: string;
        };
        if (!res.ok || !Array.isArray(data.tracks)) {
          throw new Error(data.error || `온톨로지 트리 조회 실패 (HTTP ${res.status})`);
        }
        cachedOntologyTree = data as OntologyTreeResponse;
        return cachedOntologyTree;
      })
      .finally(() => {
        inflightOntologyTree = null;
      });
  }
  return inflightOntologyTree;
}

function hasMathMarkup(text: string): boolean {
  return text.includes("$") || text.includes("\\(") || text.includes("\\[");
}

function ConceptTitleText({ title }: { title: string }) {
  if (hasMathMarkup(title)) {
    return <MathView text={title} inline />;
  }
  return <>{title}</>;
}

export function ProblemConceptTransferPanel({
  problemId = 0,
  externalId = "",
  fromConceptId,
  fromUnitId,
  batch,
  onCancel,
  onTransferred,
  onTransferredToUnit,
  onAddedToConcept,
  onBatchTransferred,
}: ProblemConceptTransferPanelProps) {
  const isBatch = Boolean(batch);
  const panelKey = isBatch ? "batch" : String(problemId);
  const batchExampleIds = batch?.exampleProblemIds ?? [];
  const batchCandidateIds = batch?.candidateProblemIds ?? [];
  const batchTotal = isBatch
    ? new Set([...batchExampleIds, ...batchCandidateIds]).size
    : 1;
  const unitOrigin = !isBatch && fromConceptId == null && !!fromUnitId;
  const forbidCurrentConcept = isBatch ? batchExampleIds.length > 0 && fromConceptId != null : fromConceptId != null;
  const forbidCurrentUnit = isBatch ? batchCandidateIds.length > 0 && !!fromUnitId : unitOrigin;
  const canAssignUnit = Boolean(onTransferredToUnit || (isBatch && onBatchTransferred));
  const [activeTab, setActiveTab] = useState<TransferTab>("browse");

  // Tab 1: Search state
  const [searchTrack, setSearchTrack] = useState<OntologyTrackId | "all">("high");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<OntologySearchItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchExecuted, setSearchExecuted] = useState(false);

  // Tab 2: Chapter browse state
  const [tree, setTree] = useState<OntologyTreeResponse | null>(() => cachedOntologyTree);
  const [treeLoading, setTreeLoading] = useState(false);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [treeRetrySeq, setTreeRetrySeq] = useState(0);
  const [browseTrackId, setBrowseTrackId] = useState<OntologyTrackId>("high");
  const [browseSubjectId, setBrowseSubjectId] = useState<string>("");
  const [browseChapterUnitId, setBrowseChapterUnitId] = useState<string>("");
  const [chapterConcepts, setChapterConcepts] = useState<OntologyConceptDTO[]>([]);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [chapterError, setChapterError] = useState<string | null>(null);

  // Selection & submit state
  const [selectedTarget, setSelectedTarget] = useState<SelectedTarget | null>(null);
  const [unitTrackId, setUnitTrackId] = useState<OntologyTrackId | "">("");
  const [unitSubjectId, setUnitSubjectId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const chapterReqSeqRef = useRef(0);

  // Debounced concept search (Tab 1)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (activeTab !== "search" || !trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const params = new URLSearchParams({
          q: trimmed,
          track: searchTrack,
          limit: "20",
        });
        const res = await api(`/api/math-ontology/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => ({}))) as Partial<OntologySearchResponse> & {
          error?: string;
        };
        if (controller.signal.aborted) return;
        if (!res.ok) {
          throw new Error(data.error || `개념 검색 실패 (HTTP ${res.status})`);
        }
        setSearchResults(Array.isArray(data.items) ? data.items : []);
        setSearchExecuted(true);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        setSearchError(
          err instanceof Error ? err.message : "개념 검색 중 오류가 발생했습니다."
        );
        setSearchResults([]);
        setSearchExecuted(true);
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeTab, searchQuery, searchTrack]);

  // Lazily load ontology tree when switching to Tab 2 (or retrying after failure)
  useEffect(() => {
    void treeRetrySeq;
    if ((activeTab !== "browse" && activeTab !== "unit") || tree) {
      return;
    }
    let cancelled = false;
    void Promise.resolve()
      .then(() => {
        if (!cancelled) {
          setTreeLoading(true);
          setTreeError(null);
        }
        return fetchOntologyTreeCached();
      })
      .then((loaded) => {
        if (!cancelled) {
          setTree(loaded);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setTreeError(
            err instanceof Error ? err.message : "온톨로지 트리를 불러오지 못했습니다."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setTreeLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, tree, treeRetrySeq]);

  const activeTrack = useMemo(() => {
    if (!tree) return null;
    return tree.tracks.find((t) => t.id === browseTrackId) ?? tree.tracks[0] ?? null;
  }, [tree, browseTrackId]);

  const activeSubject = useMemo(() => {
    if (!activeTrack) return null;
    return (
      activeTrack.subjects.find((s) => s.id === browseSubjectId) ??
      activeTrack.subjects[0] ??
      null
    );
  }, [activeTrack, browseSubjectId]);

  const unitTrack = useMemo(() => {
    if (!tree) return null;
    return (
      tree.tracks.find((t) => t.id === unitTrackId) ??
      tree.tracks.find((t) => t.id === "high") ??
      tree.tracks[0] ??
      null
    );
  }, [tree, unitTrackId]);

  const unitSubject = useMemo(() => {
    if (!unitTrack) return null;
    return unitTrack.subjects.find((s) => s.id === unitSubjectId) ?? unitTrack.subjects[0] ?? null;
  }, [unitTrack, unitSubjectId]);

  const activeChapter = useMemo(() => {
    if (!activeSubject) return null;
    return (
      activeSubject.chapters.find((c) => c.unitId === browseChapterUnitId) ??
      activeSubject.chapters[0] ??
      null
    );
  }, [activeSubject, browseChapterUnitId]);

  const assignUnitIsCurrent = forbidCurrentUnit && activeChapter?.unitId === fromUnitId;
  const assignUnitSelected = selectedTarget?.kind === "unit" && selectedTarget.unitId === activeChapter?.unitId;

  // Fetch chapter concepts when activeChapter changes in Tab 2
  useEffect(() => {
    if (activeTab !== "browse" || !activeChapter) {
      return;
    }

    const controller = new AbortController();
    const seq = ++chapterReqSeqRef.current;

    void Promise.resolve()
      .then(async () => {
        if (controller.signal.aborted || seq !== chapterReqSeqRef.current) return;
        setChapterLoading(true);
        setChapterError(null);

        const params = new URLSearchParams({
          unitId: activeChapter.unitId,
          track: activeChapter.trackId,
        });
        const res = await api(
          `/api/math-ontology/chapter-concepts?${params.toString()}`,
          { signal: controller.signal }
        );
        const data = (await res.json().catch(() => ({}))) as Partial<ChapterConceptsResponse> & {
          error?: string;
        };
        if (controller.signal.aborted || seq !== chapterReqSeqRef.current) return;
        if (!res.ok) {
          throw new Error(data.error || `단원 개념 조회 실패 (HTTP ${res.status})`);
        }
        setChapterConcepts(Array.isArray(data.concepts) ? data.concepts : []);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || seq !== chapterReqSeqRef.current) return;
        setChapterError(
          err instanceof Error ? err.message : "단원 개념 목록을 불러오지 못했습니다."
        );
        setChapterConcepts([]);
      })
      .finally(() => {
        if (!controller.signal.aborted && seq === chapterReqSeqRef.current) {
          setChapterLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [activeTab, activeChapter]);

  async function postJson<T>(url: string, body: unknown, failMsg: string): Promise<T | null> {
    const res = await api(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as T & { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setSubmitError(data.error || `${failMsg} (HTTP ${res.status})`);
      return null;
    }
    return data;
  }

  async function handleSubmit() {
    if (!selectedTarget || busy) return;
    const trimmedReason = reason.trim() || undefined;

    if (
      forbidCurrentConcept &&
      selectedTarget.kind === "concept" &&
      fromConceptId != null &&
      selectedTarget.conceptId === fromConceptId
    ) {
      setSubmitError("현재 연결된 개념과 동일한 개념으로는 전이할 수 없습니다.");
      return;
    }

    if (
      forbidCurrentUnit &&
      selectedTarget.kind === "unit" &&
      fromUnitId != null &&
      selectedTarget.unitId === fromUnitId
    ) {
      setSubmitError("후보 문제는 현재 단원과 같은 단원으로 전이할 수 없습니다.");
      return;
    }

    setBusy(true);
    setSubmitError(null);
    try {
      if (isBatch && batch) {
        if (batchTotal === 0) {
          setSubmitError("전이할 문제를 1개 이상 선택해 주세요.");
          return;
        }
        const data = await postJson<Partial<BatchProblemTransferPayload>>(
          "/api/math-ontology/problem-batch-transfer",
          {
            exampleProblemIds: batch.exampleProblemIds,
            candidateProblemIds: batch.candidateProblemIds,
            fromConceptId: fromConceptId ?? null,
            fromUnitId: fromUnitId ?? null,
            target:
              selectedTarget.kind === "concept"
                ? { kind: "concept", conceptId: selectedTarget.conceptId }
                : { kind: "unit", unitId: selectedTarget.unitId },
            reason: trimmedReason,
          },
          "일괄 개념 전이 실패"
        );
        if (!data) return;
        onBatchTransferred?.({
          totalCount: data.totalCount ?? batchTotal,
          movedCount: data.movedCount ?? 0,
          mergedCount: data.mergedCount ?? 0,
          transferredExampleIds: data.transferredExampleIds ?? batch.exampleProblemIds,
          transferredCandidateIds: data.transferredCandidateIds ?? batch.candidateProblemIds,
          target:
            data.target ??
            (selectedTarget.kind === "concept"
              ? {
                  kind: "concept",
                  conceptId: selectedTarget.conceptId,
                  conceptTitle: selectedTarget.title,
                  exampleCount: 0,
                }
              : {
                  kind: "unit",
                  unitId: selectedTarget.unitId,
                  unitName: selectedTarget.unitName,
                  subjectName: selectedTarget.subjectName,
                  problemCount: 0,
                }),
          fromConceptId: data.fromConceptId ?? fromConceptId ?? null,
          fromConceptExampleCount: data.fromConceptExampleCount ?? null,
          fromUnitId: data.fromUnitId ?? fromUnitId ?? null,
        });
        return;
      }

      if (selectedTarget.kind === "concept") {
        if (unitOrigin) {
          const data = await postJson<{
            conceptId?: number;
            added?: number;
            exampleCount?: number;
          }>(
            "/api/math-ontology/concept-examples",
            { conceptId: selectedTarget.conceptId, problemIds: [problemId], candidateTransfer: true },
            "예제 등록 실패"
          );
          if (!data) return;
          onAddedToConcept?.({
            problemId,
            externalId,
            conceptId: data.conceptId ?? selectedTarget.conceptId,
            conceptTitle: selectedTarget.title,
            added: data.added ?? 0,
            exampleCount: data.exampleCount ?? 0,
          });
          return;
        }
        const data = await postJson<Partial<ProblemTransferSuccessPayload>>(
          "/api/math-ontology/problem-transfer",
          {
            problemId,
            fromConceptId,
            toConceptId: selectedTarget.conceptId,
            reason: trimmedReason,
          },
          "개념 전이 실패"
        );
        if (!data) return;
        onTransferred?.({
          problemId: data.problemId ?? problemId,
          externalId: data.externalId ?? externalId,
          fromConceptId: data.fromConceptId ?? (fromConceptId as number),
          fromConceptTitle: data.fromConceptTitle ?? "",
          toConceptId: data.toConceptId ?? selectedTarget.conceptId,
          toConceptTitle: data.toConceptTitle ?? selectedTarget.title,
          edgeAction: data.edgeAction === "merged" ? "merged" : "moved",
          fromConceptExampleCount: data.fromConceptExampleCount ?? 0,
          toConceptExampleCount: data.toConceptExampleCount ?? 0,
        });
        return;
      }

      // 단원 선택
      type UnitResp = {
        externalId?: string;
        toUnitId?: string;
        toUnitName?: string;
        toSubjectName?: string;
        edgeAction?: string;
        toUnitProblemCount?: number;
        fromConceptExampleCount?: number;
      };
      const common = (data: UnitResp) => ({
        problemId,
        externalId: data.externalId ?? externalId,
        toUnitId: data.toUnitId ?? selectedTarget.unitId,
        toUnitName: data.toUnitName ?? selectedTarget.unitName,
        toSubjectName: data.toSubjectName ?? selectedTarget.subjectName,
        edgeAction: (data.edgeAction === "merged" ? "merged" : "moved") as "moved" | "merged",
        toUnitProblemCount: data.toUnitProblemCount ?? 0,
      });
      if (unitOrigin) {
        const data = await postJson<UnitResp>(
          "/api/math-ontology/problem-unit-transfer",
          { problemId, fromUnitId, toUnitId: selectedTarget.unitId, reason: trimmedReason },
          "단원 전이 실패"
        );
        if (!data) return;
        onTransferredToUnit?.({
          ...common(data),
          source: "unit",
          fromConceptId: null,
          fromConceptExampleCount: null,
          fromUnitId: fromUnitId ?? null,
        });
        return;
      }
      const data = await postJson<UnitResp>(
        "/api/math-ontology/problem-concept-unit-transfer",
        { problemId, fromConceptId, toUnitId: selectedTarget.unitId, reason: trimmedReason },
        "단원 전이 실패"
      );
      if (!data) return;
      onTransferredToUnit?.({
        ...common(data),
        source: "concept",
        fromConceptId: fromConceptId ?? null,
        fromConceptExampleCount: data.fromConceptExampleCount ?? 0,
        fromUnitId: null,
      });
    } catch {
      setSubmitError("전이 요청 실패 (네트워크 오류)");
    } finally {
      setBusy(false);
    }
  }

  const batchHeaderSummary = useMemo(() => {
    if (!isBatch) return "";
    const parts: string[] = [];
    if (batchExampleIds.length > 0) parts.push(`예제 ${batchExampleIds.length}개`);
    if (batchCandidateIds.length > 0) parts.push(`후보 ${batchCandidateIds.length}개`);
    return `일괄 개념 전이 (총 ${batchTotal}개${parts.length > 0 ? `: ${parts.join(" · ")}` : ""})`;
  }, [isBatch, batchExampleIds.length, batchCandidateIds.length, batchTotal]);

  return (
    <div
      data-testid={`transfer-panel-${panelKey}`}
      className="rounded-lg border border-violet-500/35 bg-violet-500/[0.06] p-3 space-y-2.5"
    >
      {/* Header + Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <ArrowRightLeft className="w-3.5 h-3.5 text-violet-300 shrink-0" />
          <span className="text-[11px] font-bold text-violet-200 truncate">
            {isBatch
              ? batchHeaderSummary
              : unitOrigin
              ? `후보 문제 개념 전이 (${externalId})`
              : `개념 전이 (${externalId})`}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="전이 대상 개념 선택 방식"
          className="inline-flex items-center rounded-lg bg-black/40 border border-white/10 p-0.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "browse"}
            data-testid={`transfer-tab-browse-${panelKey}`}
            onClick={() => setActiveTab("browse")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
              activeTab === "browse"
                ? "bg-violet-500/30 text-violet-100 border border-violet-400/45"
                : "text-gray-400 hover:text-gray-200 border border-transparent"
            }`}
          >
            <FolderTree className="w-3 h-3 shrink-0" />
            <span>단원 탐색</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "search"}
            data-testid={`transfer-tab-search-${panelKey}`}
            onClick={() => setActiveTab("search")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
              activeTab === "search"
                ? "bg-violet-500/30 text-violet-100 border border-violet-400/45"
                : "text-gray-400 hover:text-gray-200 border border-transparent"
            }`}
          >
            <Search className="w-3 h-3 shrink-0" />
            <span>개념 검색</span>
          </button>
          {canAssignUnit && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "unit"}
              data-testid={`transfer-tab-unit-${panelKey}`}
              onClick={() => setActiveTab("unit")}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                activeTab === "unit"
                  ? "bg-violet-500/30 text-violet-100 border border-violet-400/45"
                  : "text-gray-400 hover:text-gray-200 border border-transparent"
              }`}
            >
              <FolderTree className="w-3 h-3 shrink-0" />
              <span>단원에 할당</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab 1: Concept Search */}
      {activeTab === "search" && (
        <div className="space-y-2">
          {/* Track Filter Chips */}
          <div
            role="radiogroup"
            aria-label="전이 대상 과정 필터"
            className="flex flex-wrap items-center gap-1"
          >
            {TRACK_FILTER_OPTIONS.map((opt) => {
              const active = searchTrack === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  data-testid={`transfer-track-${opt.value}`}
                  onClick={() => setSearchTrack(opt.value)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                    active
                      ? opt.value === "basic"
                        ? "bg-sky-500/25 border-sky-400/50 text-sky-200"
                        : opt.value === "high"
                        ? "bg-orange-500/25 border-orange-400/50 text-orange-200"
                        : "bg-violet-500/25 border-violet-400/50 text-violet-100"
                      : "border-white/10 bg-black/25 text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-testid={`transfer-search-input-${panelKey}`}
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (!val.trim()) {
                  setSearchResults([]);
                  setSearchError(null);
                  setSearchLoading(false);
                  setSearchExecuted(false);
                }
              }}
              placeholder="전이할 대상 개념 검색..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-black/45 border border-white/15 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none"
            />
            {searchLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-violet-300 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
            ) : (
              searchQuery && (
                <button
                  type="button"
                  aria-label="검색어 지우기"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                    setSearchError(null);
                    setSearchExecuted(false);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )
            )}
          </div>

          {/* Search Results List */}
          {searchError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] text-red-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{searchError}</span>
            </div>
          ) : searchQuery.trim().length > 0 ? (
            <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
              {searchLoading && searchResults.length === 0 ? (
                <div className="py-4 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-300" />
                  <span>개념을 검색하는 중…</span>
                </div>
              ) : searchExecuted && searchResults.length === 0 ? (
                <div className="py-4 text-center text-[11px] text-gray-400">
                  &ldquo;{searchQuery.trim()}&rdquo;에 해당하는 개념이 없습니다.
                </div>
              ) : (
                searchResults.map((item) => {
                  const isCurrent = forbidCurrentConcept && item.conceptId === fromConceptId;
                  const isSelected = selectedTarget?.kind === "concept" && selectedTarget.conceptId === item.conceptId;
                  const isBasic = item.trackId === "basic";
                  return (
                    <button
                      key={`${item.trackId}-${item.chapterId}-${item.conceptId}`}
                      type="button"
                      disabled={isCurrent}
                      data-testid={`transfer-target-concept-${item.conceptId}`}
                      onClick={() => {
                        setSubmitError(null);
                        setSelectedTarget({
                          kind: "concept",
                          conceptId: item.conceptId,
                          title: item.title,
                          trackId: item.trackId,
                          trackName: item.trackName,
                          subjectName: item.subjectName,
                          chapterName: item.chapterName,
                        });
                      }}
                      className={`w-full text-left px-2.5 py-2 transition-colors space-y-0.5 ${
                        isCurrent
                          ? "opacity-45 cursor-not-allowed bg-white/[0.02]"
                          : isSelected
                          ? "bg-violet-500/20 ring-1 ring-inset ring-violet-400/50"
                          : "hover:bg-white/[0.06] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 truncate">
                        <span className={isBasic ? "text-sky-300" : "text-orange-300"}>
                          {item.trackName}
                        </span>
                        <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                        <span className="shrink-0">{item.subjectName}</span>
                        <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                        <span className="truncate">{item.chapterName}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">
                          <ConceptTitleText title={item.title} />
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">
                              (현재 개념)
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isBasic
                              ? "border-sky-400/30 bg-sky-500/15 text-sky-200"
                              : "border-orange-400/30 bg-orange-500/15 text-orange-200"
                          }`}
                        >
                          예제 {item.exampleCount}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div className="text-[10px] text-gray-400 px-0.5">
              개념명이나 키워드를 입력해 전이할 대상 개념을 찾아 선택하세요.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Chapter Browse */}
      {activeTab === "browse" && (
        <div className="space-y-2">
          {treeLoading ? (
            <div className="py-4 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-300" />
              <span>과정·단원 트리를 불러오는 중…</span>
            </div>
          ) : treeError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] text-red-300 flex items-center justify-between gap-2">
              <span className="truncate">{treeError}</span>
              <button
                type="button"
                onClick={() => {
                  setTreeError(null);
                  setTreeRetrySeq((n) => n + 1);
                }}
                className="shrink-0 px-2 py-0.5 rounded border border-red-400/40 text-[10px] hover:bg-red-500/20"
              >
                재시도
              </button>
            </div>
          ) : tree ? (
            <>
              {/* Track -> Subject -> Chapter Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <select
                  aria-label="과정 선택"
                  data-testid={`transfer-browse-track-${panelKey}`}
                  value={activeTrack?.id ?? "high"}
                  onChange={(e) => {
                    const nextTrack = e.target.value as OntologyTrackId;
                    setBrowseTrackId(nextTrack);
                    setBrowseSubjectId("");
                    setBrowseChapterUnitId("");
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {tree.tracks.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#0f1523]">
                      {t.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="과목 선택"
                  data-testid={`transfer-browse-subject-${panelKey}`}
                  value={activeSubject?.id ?? ""}
                  onChange={(e) => {
                    setBrowseSubjectId(e.target.value);
                    setBrowseChapterUnitId("");
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {(activeTrack?.subjects ?? []).map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f1523]">
                      {s.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="단원 선택"
                  data-testid={`transfer-browse-chapter-${panelKey}`}
                  value={activeChapter?.unitId ?? ""}
                  onChange={(e) => setBrowseChapterUnitId(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {(activeSubject?.chapters ?? []).map((c) => (
                    <option key={c.unitId} value={c.unitId} className="bg-[#0f1523]">
                      {c.name} ({c.conceptCount})
                    </option>
                  ))}
                </select>
              </div>

              {/* 맞는 개념이 없을 때: 고른 단원에 바로 할당 */}
              {canAssignUnit && activeChapter && (
                <button
                  type="button"
                  data-testid={`transfer-assign-unit-${panelKey}`}
                  disabled={assignUnitIsCurrent}
                  aria-pressed={assignUnitSelected}
                  onClick={() => {
                    setSubmitError(null);
                    setSelectedTarget({
                      kind: "unit",
                      unitId: activeChapter.unitId,
                      unitName: activeChapter.name,
                      grade: activeChapter.grade ?? null,
                      trackId: activeTrack?.id ?? "high",
                      trackName: activeTrack?.name ?? "",
                      subjectName: activeSubject?.name ?? "",
                    });
                  }}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                    assignUnitSelected
                      ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                      : "border-dashed border-violet-400/40 text-violet-200 enabled:hover:bg-violet-500/10"
                  }`}
                >
                  맞는 개념이 없으면 <b className="text-white">{activeChapter.name}</b> 단원에 할당
                  {assignUnitIsCurrent && " (현재 단원)"}
                </button>
              )}

              {/* Chapter Concepts List */}
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {chapterError ? (
                  <div className="p-2.5 text-[11px] text-red-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{chapterError}</span>
                  </div>
                ) : chapterLoading ? (
                  <div className="py-4 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-300" />
                    <span>단원 개념을 불러오는 중…</span>
                  </div>
                ) : chapterConcepts.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">
                    이 단원에 등록된 개념이 없습니다.
                  </div>
                ) : (
                  chapterConcepts.map((concept) => {
                    const isCurrent = forbidCurrentConcept && concept.id === fromConceptId;
                    const isSelected = selectedTarget?.kind === "concept" && selectedTarget.conceptId === concept.id;
                    const isBasic = (activeTrack?.id ?? "basic") === "basic";
                    return (
                      <button
                        key={concept.id}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`transfer-target-concept-${concept.id}`}
                        onClick={() => {
                          setSubmitError(null);
                          setSelectedTarget({
                            kind: "concept",
                            conceptId: concept.id,
                            title: concept.title,
                            trackId: activeTrack?.id ?? "basic",
                            trackName: activeTrack?.name ?? "",
                            subjectName: activeSubject?.name ?? "",
                            chapterName: activeChapter?.name ?? "",
                          });
                        }}
                        className={`w-full text-left px-2.5 py-2 transition-colors flex items-center justify-between gap-2 ${
                          isCurrent
                            ? "opacity-45 cursor-not-allowed bg-white/[0.02]"
                            : isSelected
                            ? "bg-violet-500/20 ring-1 ring-inset ring-violet-400/50"
                            : "hover:bg-white/[0.06] cursor-pointer"
                        }`}
                      >
                        <span className="text-xs font-bold text-white truncate">
                          <ConceptTitleText title={concept.title} />
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">
                              (현재 개념)
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isBasic
                              ? "border-sky-400/30 bg-sky-500/15 text-sky-200"
                              : "border-orange-400/30 bg-orange-500/15 text-orange-200"
                          }`}
                        >
                          예제 {concept.exampleCount}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Tab 3: Unit transfer */}
      {activeTab === "unit" && (
        <div className="space-y-2">
          <div className="text-[10px] text-gray-400 px-0.5">
            맞는 개념이 없으면 단원 문제로 옮깁니다 (다른 단원 포함)
          </div>
          {treeLoading ? (
            <div className="py-4 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-300" />
              <span>과정·단원 트리를 불러오는 중…</span>
            </div>
          ) : treeError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] text-red-300 flex items-center justify-between gap-2">
              <span className="truncate">{treeError}</span>
              <button
                type="button"
                onClick={() => {
                  setTreeError(null);
                  setTreeRetrySeq((n) => n + 1);
                }}
                className="shrink-0 px-2 py-0.5 rounded border border-red-400/40 text-[10px] hover:bg-red-500/20"
              >
                재시도
              </button>
            </div>
          ) : tree ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <select
                  aria-label="과정 선택"
                  data-testid={`transfer-unit-track-${panelKey}`}
                  value={unitTrack?.id ?? ""}
                  onChange={(e) => {
                    setUnitTrackId(e.target.value as OntologyTrackId);
                    setUnitSubjectId("");
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {tree.tracks.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#0f1523]">
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="과목 선택"
                  data-testid={`transfer-unit-subject-${panelKey}`}
                  value={unitSubject?.id ?? ""}
                  onChange={(e) => setUnitSubjectId(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {(unitTrack?.subjects ?? []).map((sub) => (
                    <option key={sub.id} value={sub.id} className="bg-[#0f1523]">
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {(unitSubject?.chapters ?? []).length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">
                    이 과목에 단원이 없습니다.
                  </div>
                ) : (
                  (unitSubject?.chapters ?? []).map((c) => {
                    const isCurrent = forbidCurrentUnit && c.unitId === fromUnitId;
                    const isSelected = selectedTarget?.kind === "unit" && selectedTarget.unitId === c.unitId;
                    return (
                      <button
                        key={c.unitId}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`transfer-target-unit-${c.unitId}`}
                        onClick={() => {
                          setSubmitError(null);
                          setSelectedTarget({
                            kind: "unit",
                            unitId: c.unitId,
                            unitName: c.name,
                            grade: c.grade ?? null,
                            trackId: unitTrack?.id ?? "high",
                            trackName: unitTrack?.name ?? "",
                            subjectName: unitSubject?.name ?? "",
                          });
                        }}
                        className={`w-full text-left px-2.5 py-2 transition-colors flex items-center justify-between gap-2 ${
                          isCurrent
                            ? "opacity-45 cursor-not-allowed bg-white/[0.02]"
                            : isSelected
                            ? "bg-violet-500/20 ring-1 ring-inset ring-violet-400/50"
                            : "hover:bg-white/[0.06] cursor-pointer"
                        }`}
                      >
                        <span className="text-xs font-bold text-white truncate">
                          {c.grade != null ? `[중${c.grade}] ` : ""}
                          {c.name}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">
                              (현재 단원)
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border border-violet-400/30 bg-violet-500/15 text-violet-200">
                          {c.chapterProblemCount}문제
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Selected Target Confirmation Pill */}
      {selectedTarget && (
        <div
          data-testid={`transfer-selected-target-${panelKey}`}
          className="flex items-center justify-between gap-2 rounded-lg border border-violet-400/45 bg-violet-500/15 px-2.5 py-1.5 text-[11px]"
        >
          {selectedTarget.kind === "unit" ? (
            <div className="min-w-0 flex-1 truncate">
              <span className="font-semibold text-violet-300 mr-1">단원 할당 대상:</span>
              <span className="text-gray-300 mr-1">
                [{selectedTarget.trackName} › {selectedTarget.subjectName}]
              </span>
              <span className="font-bold text-white">{selectedTarget.unitName}</span>
            </div>
          ) : (
            <div className="min-w-0 flex-1 truncate">
              <span className="font-semibold text-violet-300 mr-1">전이 대상:</span>
              <span className="text-gray-300 mr-1">
                [{selectedTarget.subjectName} › {selectedTarget.chapterName}]
              </span>
              <span className="font-bold text-white">
                <ConceptTitleText title={selectedTarget.title} />
              </span>
            </div>
          )}
          <button
            type="button"
            disabled={busy}
            aria-label="선택한 대상 개념 해제"
            onClick={() => setSelectedTarget(null)}
            className="shrink-0 p-0.5 rounded text-violet-200/80 hover:text-white hover:bg-white/10 disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Optional Reason Input */}
      <input
        type="text"
        data-testid={`transfer-reason-input-${panelKey}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        disabled={busy}
        placeholder="전이 사유 (선택) — 예: 개념 내용과 불일치"
        className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none disabled:opacity-50"
      />

      {/* Inline Submit Error */}
      {submitError && (
        <div
          data-testid={`transfer-error-${panelKey}`}
          className="rounded-lg border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300 flex items-center gap-1.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          data-testid={`transfer-cancel-${panelKey}`}
          disabled={busy}
          onClick={onCancel}
          className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-gray-300 hover:bg-white/10 disabled:opacity-50 transition-colors"
        >
          취소
        </button>
        <button
          type="button"
          data-testid={`transfer-submit-${panelKey}`}
          disabled={!selectedTarget || busy || (isBatch && batchTotal === 0)}
          onClick={() => void handleSubmit()}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-violet-500 text-[11px] font-semibold text-white hover:bg-violet-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          {busy ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <ArrowRightLeft className="w-3 h-3" />
          )}
          <span>
            {busy
              ? "전이 중…"
              : isBatch
              ? selectedTarget?.kind === "unit"
                ? `${batchTotal}개 단원에 할당`
                : batchExampleIds.length === 0 && batchCandidateIds.length > 0 && selectedTarget?.kind === "concept"
                ? `${batchTotal}개 예제로 등록`
                : `${batchTotal}개 개념 전이`
              : selectedTarget?.kind === "unit"
              ? "단원에 할당"
              : unitOrigin && selectedTarget?.kind === "concept"
              ? "예제로 등록"
              : "개념 전이"}
          </span>
        </button>
      </div>
    </div>
  );
}

export default ProblemConceptTransferPanel;
