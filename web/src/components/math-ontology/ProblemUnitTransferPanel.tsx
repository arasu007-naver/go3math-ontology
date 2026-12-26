"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRightLeft,
  ChevronRight,
  FolderTree,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type {
  OntologyTrackId,
  OntologyTreeResponse,
} from "@/lib/mathOntology";

export interface ProblemUnitTransferSuccessPayload {
  problemId: number;
  externalId: string;
  fromUnitId: string;
  fromUnitName: string;
  fromSubjectName: string;
  toUnitId: string;
  toUnitName: string;
  toSubjectName: string;
  edgeAction: "moved" | "merged";
  fromUnitProblemCount: number;
  toUnitProblemCount: number;
}

export interface ProblemUnitTransferPanelProps {
  problemId: number;
  externalId: string;
  fromUnitId: string;
  initialTree?: OntologyTreeResponse | null;
  onCancel: () => void;
  onTransferred: (result: ProblemUnitTransferSuccessPayload) => void;
}

interface FlattenedChapter {
  unitId: string;
  name: string;
  grade: number | null;
  chapterProblemCount: number;
  trackId: OntologyTrackId;
  trackName: string;
  subjectId: string;
  subjectName: string;
}

interface SelectedTargetUnit {
  unitId: string;
  unitName: string;
  grade: number | null;
  trackId: OntologyTrackId;
  trackName: string;
  subjectName: string;
}

type TransferTab = "search" | "browse";

const TRACK_FILTER_OPTIONS: readonly {
  value: OntologyTrackId | "all";
  label: string;
}[] = [
  { value: "all", label: "전체" },
  { value: "basic", label: "기본 과정" },
  { value: "high", label: "고등학교 과정" },
];

// Module-level cache for `/api/math-ontology/tree` when initialTree is not supplied.
let cachedOntologyTree: OntologyTreeResponse | null = null;
let inflightOntologyTree: Promise<OntologyTreeResponse> | null = null;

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

function formatChapterDisplayName(name: string, grade: number | null): string {
  return grade != null ? `[중${grade}] ${name}` : name;
}

export function ProblemUnitTransferPanel({
  problemId,
  externalId,
  fromUnitId,
  initialTree,
  onCancel,
  onTransferred,
}: ProblemUnitTransferPanelProps) {
  const [activeTab, setActiveTab] = useState<TransferTab>("search");

  // Tree state (use initialTree when available, else lazily fetch & cache)
  const [fetchedTree, setFetchedTree] = useState<OntologyTreeResponse | null>(
    () => cachedOntologyTree
  );
  const [treeLoading, setTreeLoading] = useState(false);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [treeRetrySeq, setTreeRetrySeq] = useState(0);

  const tree = initialTree ?? fetchedTree;

  // Tab 1: Search state
  const [searchTrack, setSearchTrack] = useState<OntologyTrackId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Tab 2: Browse state
  const [browseTrackId, setBrowseTrackId] = useState<OntologyTrackId | "">("");
  const [browseSubjectId, setBrowseSubjectId] = useState<string>("");

  // Selection & submit state
  const [selectedTarget, setSelectedTarget] = useState<SelectedTargetUnit | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Lazily load ontology tree if not passed via initialTree (or on retry)
  useEffect(() => {
    void treeRetrySeq;
    if (tree) {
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
          setFetchedTree(loaded);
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
  }, [tree, treeRetrySeq]);

  const flattenedChapters = useMemo<FlattenedChapter[]>(() => {
    if (!tree) return [];
    const items: FlattenedChapter[] = [];
    for (const track of tree.tracks) {
      for (const subject of track.subjects) {
        for (const chapter of subject.chapters) {
          items.push({
            unitId: chapter.unitId,
            name: chapter.name,
            grade: chapter.grade,
            chapterProblemCount: chapter.chapterProblemCount,
            trackId: track.id,
            trackName: track.name,
            subjectId: subject.id,
            subjectName: subject.name,
          });
        }
      }
    }
    return items;
  }, [tree]);

  const currentChapterLocation = useMemo(() => {
    return flattenedChapters.find((ch) => ch.unitId === fromUnitId) ?? null;
  }, [flattenedChapters, fromUnitId]);

  const filteredChapters = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    return flattenedChapters.filter((ch) => {
      if (searchTrack !== "all" && ch.trackId !== searchTrack) {
        return false;
      }
      if (tokens.length === 0) {
        return true;
      }
      const gradeTag = ch.grade != null ? `중${ch.grade}` : "";
      const haystack = `${ch.name} ${ch.subjectName} ${ch.trackName} ${gradeTag} ${ch.unitId}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [flattenedChapters, searchTrack, searchQuery]);

  const activeTrack = useMemo(() => {
    if (!tree) return null;
    const preferredId = browseTrackId || currentChapterLocation?.trackId || "basic";
    return tree.tracks.find((t) => t.id === preferredId) ?? tree.tracks[0] ?? null;
  }, [tree, browseTrackId, currentChapterLocation]);

  const activeSubject = useMemo(() => {
    if (!activeTrack) return null;
    const preferredSubjectId =
      browseSubjectId ||
      (currentChapterLocation?.trackId === activeTrack.id
        ? currentChapterLocation.subjectId
        : "");
    return (
      activeTrack.subjects.find((s) => s.id === preferredSubjectId) ??
      activeTrack.subjects[0] ??
      null
    );
  }, [activeTrack, browseSubjectId, currentChapterLocation]);

  async function handleSubmit() {
    if (!selectedTarget || busy) return;
    if (selectedTarget.unitId === fromUnitId) {
      setSubmitError("현재 단원과 동일한 단원으로는 전이할 수 없습니다.");
      return;
    }

    setBusy(true);
    setSubmitError(null);
    try {
      const res = await api("/api/math-ontology/problem-unit-transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId,
          fromUnitId,
          toUnitId: selectedTarget.unitId,
          reason: reason.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ProblemUnitTransferSuccessPayload> & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || data.ok === false) {
        setSubmitError(data.error || `단원 전이 실패 (HTTP ${res.status})`);
        return;
      }
      onTransferred({
        problemId: data.problemId ?? problemId,
        externalId: data.externalId ?? externalId,
        fromUnitId: data.fromUnitId ?? fromUnitId,
        fromUnitName: data.fromUnitName ?? currentChapterLocation?.name ?? "",
        fromSubjectName: data.fromSubjectName ?? currentChapterLocation?.subjectName ?? "",
        toUnitId: data.toUnitId ?? selectedTarget.unitId,
        toUnitName: data.toUnitName ?? selectedTarget.unitName,
        toSubjectName: data.toSubjectName ?? selectedTarget.subjectName,
        edgeAction: data.edgeAction === "merged" ? "merged" : "moved",
        fromUnitProblemCount: data.fromUnitProblemCount ?? 0,
        toUnitProblemCount: data.toUnitProblemCount ?? 0,
      });
    } catch {
      setSubmitError("단원 전이 요청 실패 (네트워크 오류)");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-testid={`unit-transfer-panel-${problemId}`}
      className="rounded-xl border border-violet-500/35 bg-violet-500/[0.06] p-3.5 space-y-2.5"
    >
      {/* Header + Mode Tabs + Close */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <ArrowRightLeft className="w-3.5 h-3.5 text-violet-300 shrink-0" />
          <span className="text-xs font-bold text-violet-200 shrink-0">
            단원 전이
          </span>
          <span className="px-1.5 py-0.5 rounded bg-black/35 border border-violet-400/25 text-[10px] font-mono text-violet-200/90 truncate">
            {externalId}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 shrink-0">
          <div
            role="tablist"
            aria-label="전이 대상 단원 선택 방식"
            className="inline-flex items-center rounded-lg bg-black/40 border border-white/10 p-0.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "search"}
              data-testid={`unit-transfer-tab-search-${problemId}`}
              onClick={() => setActiveTab("search")}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                activeTab === "search"
                  ? "bg-violet-500/30 text-violet-100 border border-violet-400/45"
                  : "text-gray-400 hover:text-gray-200 border border-transparent"
              }`}
            >
              <Search className="w-3 h-3 shrink-0" />
              <span>단원 검색</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "browse"}
              data-testid={`unit-transfer-tab-browse-${problemId}`}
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
          </div>

          <button
            type="button"
            disabled={busy}
            aria-label="단원 전이 닫기"
            data-testid={`unit-transfer-close-${problemId}`}
            onClick={onCancel}
            className="p-1 rounded-md text-violet-200/70 hover:text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tree Loading / Error State */}
      {treeLoading && !tree ? (
        <div className="py-4 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-300" />
          <span>과정·단원 트리를 불러오는 중…</span>
        </div>
      ) : treeError && !tree ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] text-red-300 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{treeError}</span>
          </span>
          <button
            type="button"
            data-testid={`unit-transfer-tree-retry-${problemId}`}
            onClick={() => {
              setTreeError(null);
              setTreeRetrySeq((n) => n + 1);
            }}
            className="shrink-0 px-2 py-0.5 rounded border border-red-400/40 text-[10px] font-semibold hover:bg-red-500/20"
          >
            재시도
          </button>
        </div>
      ) : (
        <>
          {/* Tab 1: Unit Search */}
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
                      data-testid={`unit-transfer-track-${opt.value}`}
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
                  data-testid={`unit-transfer-search-input-${problemId}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="전이할 대상 단원 검색... (예: 이차방정식, 미분계수, 도형)"
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-black/45 border border-white/15 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="검색어 지우기"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtered Chapters List */}
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {filteredChapters.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">
                    {searchQuery.trim()
                      ? `“${searchQuery.trim()}”에 해당하는 단원이 없습니다.`
                      : "표시할 단원이 없습니다."}
                  </div>
                ) : (
                  filteredChapters.map((ch) => {
                    const isCurrent = ch.unitId === fromUnitId;
                    const isSelected = selectedTarget?.unitId === ch.unitId;
                    const isBasic = ch.trackId === "basic";
                    return (
                      <button
                        key={`${ch.trackId}-${ch.subjectId}-${ch.unitId}`}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`unit-transfer-target-${ch.unitId}`}
                        onClick={() => {
                          setSubmitError(null);
                          setSelectedTarget({
                            unitId: ch.unitId,
                            unitName: ch.name,
                            grade: ch.grade,
                            trackId: ch.trackId,
                            trackName: ch.trackName,
                            subjectName: ch.subjectName,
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
                            {ch.trackName}
                          </span>
                          <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                          <span className="truncate">{ch.subjectName}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">
                            {formatChapterDisplayName(ch.name, ch.grade)}
                            {isCurrent && (
                              <span className="ml-1.5 text-[10px] font-medium text-gray-400">
                                (현재 단원)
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
                            {ch.chapterProblemCount}문제
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Unit Browse */}
          {activeTab === "browse" && tree && (
            <div className="space-y-2">
              {/* Track -> Subject Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <select
                  aria-label="과정 선택"
                  data-testid={`unit-transfer-browse-track-${problemId}`}
                  value={activeTrack?.id ?? "basic"}
                  onChange={(e) => {
                    const nextTrack = e.target.value as OntologyTrackId;
                    setBrowseTrackId(nextTrack);
                    setBrowseSubjectId("");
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
                  data-testid={`unit-transfer-browse-subject-${problemId}`}
                  value={activeSubject?.id ?? ""}
                  onChange={(e) => setBrowseSubjectId(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {(activeTrack?.subjects ?? []).map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f1523]">
                      {s.name} ({s.chapterProblemCount}문제)
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject Chapters List */}
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {(activeSubject?.chapters ?? []).length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">
                    이 과목에 등록된 단원이 없습니다.
                  </div>
                ) : (
                  (activeSubject?.chapters ?? []).map((ch) => {
                    const isCurrent = ch.unitId === fromUnitId;
                    const isSelected = selectedTarget?.unitId === ch.unitId;
                    const isBasic = (activeTrack?.id ?? "basic") === "basic";
                    return (
                      <button
                        key={ch.unitId}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`unit-transfer-browse-target-${ch.unitId}`}
                        onClick={() => {
                          setSubmitError(null);
                          setSelectedTarget({
                            unitId: ch.unitId,
                            unitName: ch.name,
                            grade: ch.grade,
                            trackId: activeTrack?.id ?? "basic",
                            trackName: activeTrack?.name ?? "",
                            subjectName: activeSubject?.name ?? "",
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
                          {formatChapterDisplayName(ch.name, ch.grade)}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">
                              (현재 단원)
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
                          {ch.chapterProblemCount}문제
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Selected Target Unit Preview Pill */}
      {selectedTarget && (
        <div
          data-testid={`unit-transfer-selected-target-${problemId}`}
          className="flex items-center justify-between gap-2 rounded-lg border border-violet-400/45 bg-violet-500/15 px-2.5 py-1.5 text-[11px]"
        >
          <div className="min-w-0 flex-1 truncate">
            <span className="font-semibold text-violet-300 mr-1">전이 대상:</span>
            <span className="text-gray-300 mr-1">
              [{selectedTarget.trackName} › {selectedTarget.subjectName}]
            </span>
            <span className="font-bold text-white">
              {formatChapterDisplayName(selectedTarget.unitName, selectedTarget.grade)}
            </span>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="선택한 대상 단원 해제"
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
        data-testid={`unit-transfer-reason-input-${problemId}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        disabled={busy}
        placeholder="전이 사유 (선택) — 예: 해당 단원 범위에 더 적합"
        className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none disabled:opacity-50"
      />

      {/* Inline Submit Error */}
      {submitError && (
        <div
          data-testid={`unit-transfer-error-${problemId}`}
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
          data-testid={`unit-transfer-cancel-${problemId}`}
          disabled={busy}
          onClick={onCancel}
          className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-gray-300 hover:bg-white/10 disabled:opacity-50 transition-colors"
        >
          취소
        </button>
        <button
          type="button"
          data-testid={`unit-transfer-submit-${problemId}`}
          disabled={!selectedTarget || busy}
          onClick={() => void handleSubmit()}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-violet-500 text-[11px] font-semibold text-white hover:bg-violet-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          {busy ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <ArrowRightLeft className="w-3 h-3" />
          )}
          <span>{busy ? "전이 중…" : "단원 전이"}</span>
        </button>
      </div>
    </div>
  );
}

export default ProblemUnitTransferPanel;
