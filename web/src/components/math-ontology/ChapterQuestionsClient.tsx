"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import type { ProblemUnitTransferSuccessPayload } from "@/components/math-ontology/ProblemUnitTransferPanel";
import QuestionCard from "@/components/math-ontology/QuestionCard";
import { api } from "@/lib/api";
import {
  getSectionLabel,
  ONTOLOGY_ROOT,
  type ChapterQuestionsResponse,
  type OntologyChapterDTO,
  type OntologySubjectDTO,
  type OntologyTrackDTO,
  type OntologyTrackId,
  type OntologyTreeResponse,
} from "@/lib/mathOntology";
import { isPlannerUnitId } from "@/lib/planner/plan";

interface ChapterLocation {
  track: OntologyTrackDTO;
  subject: OntologySubjectDTO;
  chapter: OntologyChapterDTO;
}

interface QuestionsFetchState {
  unitId: string;
  retryKey: number;
  data: ChapterQuestionsResponse | null;
  error: string | null;
}

function findChapterLocation(
  tree: OntologyTreeResponse | null,
  unitId: string | null
): ChapterLocation | null {
  if (!tree || !unitId) return null;
  for (const track of tree.tracks) {
    for (const subject of track.subjects) {
      for (const chapter of subject.chapters) {
        if (chapter.unitId === unitId || chapter.id === unitId) {
          return { track, subject, chapter };
        }
      }
    }
  }
  return null;
}

function pickDefaultChapter(
  tree: OntologyTreeResponse | null
): ChapterLocation | null {
  if (!tree) return null;
  for (const track of tree.tracks) {
    for (const subject of track.subjects) {
      for (const chapter of subject.chapters) {
        if (chapter.chapterProblemCount > 0) {
          return { track, subject, chapter };
        }
      }
    }
  }
  for (const track of tree.tracks) {
    for (const subject of track.subjects) {
      if (subject.chapters.length > 0) {
        return { track, subject, chapter: subject.chapters[0] };
      }
    }
  }
  return null;
}

function pickChapterInSubject(
  subject: OntologySubjectDTO | undefined
): OntologyChapterDTO | null {
  if (!subject || subject.chapters.length === 0) return null;
  return (
    subject.chapters.find((c) => c.chapterProblemCount > 0) ??
    subject.chapters[0]
  );
}

function formatChapterOptionLabel(ch: OntologyChapterDTO): string {
  const gradePrefix = ch.grade != null ? `[중${ch.grade}] ` : "";
  return `${gradePrefix}${ch.name} (${ch.chapterProblemCount}문제)`;
}

export default function ChapterQuestionsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlUnitId = searchParams.get("unitId")?.trim() || null;

  const [treeState, setTreeState] = useState<{
    retryKey: number;
    tree: OntologyTreeResponse | null;
    error: string | null;
  } | null>(null);
  const [treeRetryKey, setTreeRetryKey] = useState(0);

  const [questionsState, setQuestionsState] =
    useState<QuestionsFetchState | null>(null);
  const [questionsRetryKey, setQuestionsRetryKey] = useState(0);

  const [sectionFilterState, setSectionFilterState] = useState<{
    unitId: string | null;
    value: string;
  }>({ unitId: null, value: "all" });

  const [showAllState, setShowAllState] = useState<{
    unitId: string | null;
    value: boolean;
  }>({ unitId: null, value: false });

  const [transferBannerState, setTransferBannerState] = useState<{
    unitId: string | null;
    payload: ProblemUnitTransferSuccessPayload;
  } | null>(null);

  // Fetch ontology tree
  useEffect(() => {
    let cancelled = false;
    api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as
          | OntologyTreeResponse
          | { error?: string };
        if (cancelled) return;
        if (!res.ok || !("tracks" in data)) {
          setTreeState({
            retryKey: treeRetryKey,
            tree: null,
            error:
              ("error" in data && data.error) ||
              "교육과정 트리를 불러오지 못했습니다.",
          });
          return;
        }
        setTreeState({ retryKey: treeRetryKey, tree: data, error: null });
      })
      .catch(() => {
        if (cancelled) return;
        setTreeState({
          retryKey: treeRetryKey,
          tree: null,
          error: "교육과정 트리를 불러오는 중 네트워크 오류가 발생했습니다.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [treeRetryKey]);

  const treeLoading = treeState === null || treeState.retryKey !== treeRetryKey;
  const tree = treeLoading ? null : treeState.tree;
  const treeError = treeLoading ? null : treeState.error;

  const defaultLocation = useMemo(() => pickDefaultChapter(tree), [tree]);
  const activeUnitId = urlUnitId ?? defaultLocation?.chapter.unitId ?? null;

  // Sync URL when user lands directly on /chapter-questions without ?unitId=
  useEffect(() => {
    if (!urlUnitId && defaultLocation) {
      router.replace(
        `/chapter-questions?unitId=${encodeURIComponent(
          defaultLocation.chapter.unitId
        )}`,
        { scroll: false }
      );
    }
  }, [urlUnitId, defaultLocation, router]);

  // Fetch chapter questions whenever activeUnitId or retryKey changes
  useEffect(() => {
    if (!activeUnitId) return;
    let cancelled = false;
    api(
      `/api/math-ontology/chapter-questions?unitId=${encodeURIComponent(
        activeUnitId
      )}`
    )
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as
          | ChapterQuestionsResponse
          | { error?: string };
        if (cancelled) return;
        if (!res.ok || !("problems" in data)) {
          setQuestionsState({
            unitId: activeUnitId,
            retryKey: questionsRetryKey,
            data: null,
            error:
              ("error" in data && data.error) ||
              `단원 문제를 불러오지 못했습니다. (HTTP ${res.status})`,
          });
          return;
        }
        setQuestionsState({
          unitId: activeUnitId,
          retryKey: questionsRetryKey,
          data,
          error: null,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setQuestionsState({
          unitId: activeUnitId,
          retryKey: questionsRetryKey,
          data: null,
          error: "단원 문제를 불러오는 중 네트워크 오류가 발생했습니다.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [activeUnitId, questionsRetryKey]);

  const questionsLoading =
    Boolean(activeUnitId) &&
    (questionsState === null ||
      questionsState.unitId !== activeUnitId ||
      questionsState.retryKey !== questionsRetryKey);
  const questionsData =
    !questionsLoading && questionsState ? questionsState.data : null;
  const questionsError =
    !questionsLoading && questionsState ? questionsState.error : null;

  const sectionFilter =
    sectionFilterState.unitId === activeUnitId
      ? sectionFilterState.value
      : "all";
  const showAllSolutions =
    showAllState.unitId === activeUnitId ? showAllState.value : false;
  const transferBanner =
    transferBannerState && transferBannerState.unitId === activeUnitId
      ? transferBannerState.payload
      : null;

  const activeLocation = useMemo(
    () => findChapterLocation(tree, activeUnitId),
    [tree, activeUnitId]
  );

  const currentTrack = activeLocation?.track ?? tree?.tracks[0] ?? null;
  const currentSubject =
    activeLocation?.subject ?? currentTrack?.subjects[0] ?? null;

  const selectChapter = useCallback(
    (unitId: string) => {
      if (unitId !== activeUnitId) {
        setTransferBannerState(null);
      }
      router.replace(
        `/chapter-questions?unitId=${encodeURIComponent(unitId)}`,
        { scroll: false }
      );
    },
    [activeUnitId, router]
  );

  // Clear transfer banner whenever activeUnitId changes (including browser back/forward)
  useEffect(() => {
    return () => {
      setTransferBannerState(null);
    };
  }, [activeUnitId]);

  const handleTrackChange = (trackId: OntologyTrackId) => {
    const track = tree?.tracks.find((t) => t.id === trackId);
    if (!track) return;
    const preferredSubject =
      track.subjects.find((s) => s.chapterProblemCount > 0) ??
      track.subjects[0];
    const ch = pickChapterInSubject(preferredSubject);
    if (ch) selectChapter(ch.unitId);
  };

  const handleSubjectChange = (subjectId: string) => {
    const subj = currentTrack?.subjects.find((s) => s.id === subjectId);
    const ch = pickChapterInSubject(subj);
    if (ch) selectChapter(ch.unitId);
  };

  const handleChapterChange = (unitId: string) => {
    if (!unitId) return;
    selectChapter(unitId);
  };

  const handleProblemUnitTransferred = useCallback(
    (result: ProblemUnitTransferSuccessPayload) => {
      setQuestionsState((prev) => {
        if (!prev || !prev.data || prev.unitId !== result.fromUnitId) {
          return prev;
        }
        return {
          ...prev,
          data: {
            ...prev.data,
            total: result.fromUnitProblemCount,
            problems: prev.data.problems.filter(
              (p) => p.id !== result.problemId
            ),
          },
        };
      });

      setTreeState((prev) => {
        if (!prev || !prev.tree) return prev;
        let treeChanged = false;
        const nextTracks = prev.tree.tracks.map((track) => {
          let trackChanged = false;
          const nextSubjects = track.subjects.map((subject) => {
            let subjectChanged = false;
            const nextChapters = subject.chapters.map((chapter) => {
              if (
                chapter.unitId === result.fromUnitId ||
                chapter.id === result.fromUnitId
              ) {
                subjectChanged = true;
                return {
                  ...chapter,
                  chapterProblemCount: result.fromUnitProblemCount,
                };
              }
              if (
                chapter.unitId === result.toUnitId ||
                chapter.id === result.toUnitId
              ) {
                subjectChanged = true;
                return {
                  ...chapter,
                  chapterProblemCount: result.toUnitProblemCount,
                };
              }
              return chapter;
            });
            if (!subjectChanged) return subject;
            trackChanged = true;
            const nextSubjectProblemCount = nextChapters.reduce(
              (acc, ch) => acc + ch.chapterProblemCount,
              0
            );
            return {
              ...subject,
              chapterProblemCount: nextSubjectProblemCount,
              chapters: nextChapters,
            };
          });
          if (!trackChanged) return track;
          treeChanged = true;
          return {
            ...track,
            subjects: nextSubjects,
          };
        });
        if (!treeChanged) return prev;
        return {
          ...prev,
          tree: {
            ...prev.tree,
            tracks: nextTracks,
          },
        };
      });

      setTransferBannerState({
        unitId: activeUnitId,
        payload: result,
      });
    },
    [activeUnitId]
  );

  const sectionCounts = useMemo(() => {
    if (!questionsData) return [];
    const map = new Map<string, number>();
    for (const p of questionsData.problems) {
      map.set(p.sectionType, (map.get(p.sectionType) ?? 0) + 1);
    }
    return [...map.entries()];
  }, [questionsData]);

  const effectiveSectionFilter =
    sectionFilter === "all" || sectionCounts.some(([t]) => t === sectionFilter)
      ? sectionFilter
      : "all";

  const visibleProblems = useMemo(() => {
    if (!questionsData) return [];
    if (effectiveSectionFilter === "all") return questionsData.problems;
    return questionsData.problems.filter(
      (p) => p.sectionType === effectiveSectionFilter
    );
  }, [questionsData, effectiveSectionFilter]);

  const breadcrumbTrack =
    questionsData?.trackName ?? activeLocation?.track.name ?? "";
  const breadcrumbSubject =
    questionsData?.subjectName ?? activeLocation?.subject.name ?? "";
  const breadcrumbUnit =
    questionsData?.unitName ?? activeLocation?.chapter.name ?? activeUnitId ?? "";
  const activeGrade =
    questionsData?.grade ?? activeLocation?.chapter.grade ?? null;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-[#0b0f19]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* 상단 네비게이션 + 과정/과목/단원 선택 바 */}
        <section className="glass rounded-2xl border border-white/10 bg-[#121824]/80 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <Link
              href="/math-ontology"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-orange-500/35 bg-orange-500/10 text-xs font-semibold text-orange-200 hover:bg-orange-500/20 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>수학 온톨로지 차트로 돌아가기</span>
            </Link>

            {tree && (
              <div className="flex items-center gap-1.5">
                {tree.tracks.map((track) => {
                  const isActive = track.id === currentTrack?.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleTrackChange(track.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        isActive
                          ? track.id === "basic"
                            ? "border-sky-400/60 bg-sky-500/20 text-sky-200 shadow-sm shadow-sky-500/10"
                            : "border-orange-400/60 bg-orange-500/20 text-orange-200 shadow-sm shadow-orange-500/10"
                          : "border-white/10 bg-white/[0.02] text-gray-400 hover:text-white hover:border-white/20"
                      }`}
                    >
                      {track.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {treeLoading ? (
            <div className="flex items-center gap-2 text-xs text-gray-400 py-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-400" />
              <span>과정·과목·단원 목록을 불러오는 중입니다…</span>
            </div>
          ) : treeError ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <span>{treeError}</span>
              <button
                type="button"
                onClick={() => setTreeRetryKey((k) => k + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-400/40 hover:bg-red-500/20 text-red-200 font-semibold"
              >
                <RefreshCw className="w-3 h-3" />
                <span>다시 시도</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* 과목 선택 */}
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                  과목
                </span>
                <select
                  aria-label="과목 선택"
                  value={currentSubject?.id ?? ""}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0d1117] px-3 py-2 text-xs text-gray-100 focus:border-orange-400/60 focus:outline-none"
                >
                  {(currentTrack?.subjects ?? []).map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.name} ({subj.chapterProblemCount}문제)
                    </option>
                  ))}
                </select>
              </label>

              {/* 단원 선택 */}
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                  단원
                </span>
                <select
                  aria-label="단원 선택"
                  value={activeUnitId ?? ""}
                  onChange={(e) => handleChapterChange(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0d1117] px-3 py-2 text-xs text-gray-100 focus:border-orange-400/60 focus:outline-none"
                >
                  {!activeLocation && activeUnitId && (
                    <option value={activeUnitId}>{activeUnitId}</option>
                  )}
                  {(currentSubject?.chapters ?? []).map((ch) => (
                    <option key={ch.unitId} value={ch.unitId}>
                      {formatChapterOptionLabel(ch)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {activeUnitId && isPlannerUnitId(activeUnitId) && (
            <Link
              href={`/planner?unitId=${encodeURIComponent(activeUnitId)}`}
              data-testid="chapter-planner-link"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-orange-500/35 bg-orange-500/10 text-xs font-semibold text-orange-200 hover:bg-orange-500/20 transition-colors"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>이 단원 플래너 만들기</span>
            </Link>
          )}
        </section>

        {/* 단원 헤더: 브레드크럼 · 총 문제 수 · 전체 해답 토글 · 섹션 필터 */}
        {activeUnitId && (
          <section className="glass rounded-2xl border border-white/10 bg-[#121824]/60 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                {/* Breadcrumb */}
                <nav
                  aria-label="단원 경로"
                  className="flex flex-wrap items-center gap-1 text-[11px] text-gray-400"
                >
                  <span className="font-semibold text-orange-300">
                    {ONTOLOGY_ROOT.label}
                  </span>
                  {breadcrumbTrack && (
                    <>
                      <ChevronRight className="w-3 h-3 text-gray-600 shrink-0" />
                      <span>{breadcrumbTrack}</span>
                    </>
                  )}
                  {breadcrumbSubject && (
                    <>
                      <ChevronRight className="w-3 h-3 text-gray-600 shrink-0" />
                      <span>{breadcrumbSubject}</span>
                    </>
                  )}
                  {breadcrumbUnit && (
                    <>
                      <ChevronRight className="w-3 h-3 text-gray-600 shrink-0" />
                      <span className="text-gray-200 font-medium">
                        {breadcrumbUnit}
                      </span>
                    </>
                  )}
                </nav>

                {/* 단원명 + 배지 */}
                <div className="flex flex-wrap items-center gap-2">
                  <BookOpen className="w-4 h-4 text-orange-400 shrink-0" />
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    {breadcrumbUnit || "단원 문제"}
                  </h2>
                  {activeGrade != null && (
                    <span className="px-2 py-0.5 rounded-full border border-sky-500/35 bg-sky-500/15 text-[10px] font-semibold text-sky-200">
                      중{activeGrade}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-orange-500/20 to-amber-400/20 border border-orange-500/40 text-[11px] font-bold text-orange-200">
                    {questionsLoading
                      ? "불러오는 중…"
                      : `총 ${questionsData?.total ?? 0}문제`}
                  </span>
                  <span className="text-[10px] font-mono text-gray-500">
                    {activeUnitId}
                  </span>
                </div>
              </div>

              {/* 전체 해답 펼치기 / 접기 */}
              <div className="flex items-center gap-2 shrink-0">
                {questionsData && questionsData.problems.length > 0 && (
                  <button
                    type="button"
                    data-testid="toggle-all-solutions"
                    onClick={() =>
                      setShowAllState({
                        unitId: activeUnitId,
                        value: !showAllSolutions,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      showAllSolutions
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                        : "border-white/15 bg-white/5 text-gray-200 hover:bg-white/10"
                    }`}
                  >
                    {showAllSolutions ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {showAllSolutions
                        ? "전체 해답 접기"
                        : "전체 해답 펼치기"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* 섹션 필터 칩 (섹션 유형 2개 이상일 때) */}
            {sectionCounts.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() =>
                    setSectionFilterState({
                      unitId: activeUnitId,
                      value: "all",
                    })
                  }
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    effectiveSectionFilter === "all"
                      ? "border-orange-400/60 bg-orange-500/20 text-orange-200"
                      : "border-white/10 bg-white/[0.02] text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  전체 ({questionsData?.problems.length ?? 0})
                </button>
                {sectionCounts.map(([type, count]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      setSectionFilterState({
                        unitId: activeUnitId,
                        value: type,
                      })
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      effectiveSectionFilter === type
                        ? "border-orange-400/60 bg-orange-500/20 text-orange-200"
                        : "border-white/10 bg-white/[0.02] text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {getSectionLabel(type)} ({count})
                  </button>
                ))}
              </div>
            )}

            {questionsData && questionsData.syncedCount > 0 && (
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] text-sky-200">
                coo.qoolla.com 원본 수정 내용 {questionsData.syncedCount}건이
                최신 반영되었습니다.
              </div>
            )}
          </section>
        )}

        {/* 문제 목록 영역 */}
        <section className="space-y-4 pb-8">
          {transferBanner && (
            <div
              data-testid="chapter-unit-transfer-banner"
              className="rounded-xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/15 to-violet-500/15 px-4 py-3 text-xs text-emerald-100 flex flex-wrap items-center justify-between gap-2.5"
            >
              <span className="leading-relaxed">
                {transferBanner.externalId} 문제를 &apos;
                {transferBanner.toSubjectName} › {transferBanner.toUnitName}
                &apos; 단원으로 전이했습니다.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="chapter-unit-transfer-jump"
                  onClick={() => selectChapter(transferBanner.toUnitId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-violet-400/45 bg-violet-500/20 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/30 transition-colors whitespace-nowrap"
                >
                  <span>전이된 단원으로 이동 →</span>
                </button>
                <button
                  type="button"
                  aria-label="전이 알림 닫기"
                  onClick={() => setTransferBannerState(null)}
                  className="p-1 rounded-md text-emerald-200/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {!activeUnitId && !treeLoading ? (
            <div className="glass rounded-2xl border border-white/10 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-gray-200">
                단원을 선택해 주세요.
              </p>
              <p className="text-xs text-gray-400">
                상단에서 과정 · 과목 · 단원을 고르거나, 수학 온톨로지 차트에서
                단원문제를 클릭해 이동할 수 있습니다.
              </p>
            </div>
          ) : questionsLoading ? (
            <div className="glass rounded-2xl border border-white/10 p-12 flex flex-col items-center justify-center gap-2.5 text-xs text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin text-orange-400" />
              <span>단원 문제를 불러오는 중입니다…</span>
            </div>
          ) : questionsError ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{questionsError}</span>
              </div>
              {activeUnitId && (
                <button
                  type="button"
                  onClick={() => setQuestionsRetryKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-400/40 text-xs font-semibold text-red-100 hover:bg-red-500/20"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>다시 불러오기</span>
                </button>
              )}
            </div>
          ) : visibleProblems.length === 0 ? (
            <div className="glass rounded-2xl border border-white/10 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-gray-200">
                이 단원에 등록된 단원 문제가 없습니다.
              </p>
              <p className="text-xs text-gray-400">
                상단 선택 바에서 다른 단원을 선택하거나 수학 온톨로지 차트에서
                개념별 예제를 확인해 보세요.
              </p>
            </div>
          ) : (
            visibleProblems.map((problem, idx) => (
              <QuestionCard
                key={problem.id}
                problem={problem}
                index={idx}
                forceShowSolution={showAllSolutions}
                unitId={activeUnitId ?? undefined}
                tree={tree}
                onUnitTransferred={handleProblemUnitTransferred}
              />
            ))
          )}
        </section>
      </div>
    </main>
  );
}
