"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  RefreshCw,
  Send,
  Wrench,
  X,
} from "lucide-react";
import MathView from "@/components/MathView";
import ProblemConceptTransferPanel, {
  type ProblemTransferSuccessPayload,
} from "@/components/math-ontology/ProblemConceptTransferPanel";
import { api } from "@/lib/api";
import { getSectionLabel } from "@/lib/mathOntology";
import type { ConceptProblemDTO } from "@/lib/server/kgGraphQueries";

export interface QuestionListDockProps {
  conceptId: number;
  conceptTitle: string;
  highlightProblemId?: number | null;
  onClose: () => void;
  onProblemTransferred?: (result: ProblemTransferSuccessPayload) => void;
  onSwitchConcept?: (concept: { id: number; title: string }) => void;
}

const MATH_HTML_CLASS =
  "space-y-1.5 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-2 [&_table]:border-collapse [&_table]:my-2 [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1 [&_th]:bg-white/5";

const MATH_COMPACT_HTML_CLASS =
  "break-words space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-1.5 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1 [&_th]:bg-white/5";

function DockProblemCard({
  problem,
  conceptId,
  index,
  forceShowSolution,
  highlighted,
  onTransferred,
}: {
  problem: ConceptProblemDTO;
  conceptId: number;
  index: number;
  forceShowSolution: boolean;
  highlighted: boolean;
  onTransferred: (result: ProblemTransferSuccessPayload) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [solutionOverride, setSolutionOverride] = useState<{
    forForce: boolean;
    open: boolean;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [fixOpen, setFixOpen] = useState(false);
  const [fixReason, setFixReason] = useState("");
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDone, setFixDone] = useState<{
    legacyId: number | null;
    cooUrl?: string;
  } | null>(null);
  const [fixErr, setFixErr] = useState<string | null>(null);

  const solutionVisible =
    solutionOverride !== null && solutionOverride.forForce === forceShowSolution
      ? solutionOverride.open
      : forceShowSolution;

  useEffect(() => {
    if (!highlighted) return;
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [highlighted]);

  function toggleSolution() {
    setSolutionOverride({
      forForce: forceShowSolution,
      open: !solutionVisible,
    });
  }

  async function submitFixRequest() {
    if (fixBusy) return;
    setFixBusy(true);
    setFixErr(null);
    try {
      const res = await api("/api/graph/problem-fix-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          conceptId,
          reason: fixReason.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        legacyQuestionUnitId?: number;
        cooUrl?: string;
      };
      if (!res.ok) {
        setFixErr(data.error || `수정 요청 실패 (HTTP ${res.status})`);
      } else {
        setFixDone({
          legacyId:
            data.legacyQuestionUnitId ?? problem.legacyQuestionUnitId ?? null,
          cooUrl: data.cooUrl,
        });
        setFixOpen(false);
        setFixReason("");
      }
    } catch {
      setFixErr("수정 요청 실패 (네트워크 오류)");
    } finally {
      setFixBusy(false);
    }
  }

  const sectionText = getSectionLabel(problem.sectionType, problem.sectionLabel);
  const hasHint = Boolean(problem.hintHtml?.trim());
  const hasAnswer = Boolean(problem.answerHtml?.trim());
  const hasSolution = Boolean(problem.solutionHtml?.trim());

  return (
    <article
      ref={cardRef}
      data-testid={`dock-problem-card-${problem.id}`}
      className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
        highlighted
          ? "border-amber-400/60 ring-2 ring-amber-400/40 bg-amber-500/[0.06]"
          : "border-white/10 bg-white/[0.03] hover:border-sky-500/30"
      }`}
    >
      {/* 카드 헤더: 순번 · externalId · 원본 ID · 섹션 · 형식 · 학년 · examTag */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded bg-sky-500/20 border border-sky-500/40 text-[11px] font-bold text-sky-200">
            #{index + 1}
          </span>
          <span className="text-[11px] font-mono text-gray-400">
            {problem.externalId}
          </span>
          {problem.legacyQuestionUnitId != null && (
            <span className="px-1.5 py-0.5 rounded border border-white/15 bg-white/5 text-[10px] font-mono text-gray-300">
              원본 #{problem.legacyQuestionUnitId}
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded border border-indigo-500/30 bg-indigo-500/10 text-[10px] font-semibold text-indigo-200">
            {sectionText}
          </span>
          {problem.questionFormat && (
            <span className="px-1.5 py-0.5 rounded border border-white/10 bg-white/5 text-[10px] text-gray-300">
              {problem.questionFormat}
            </span>
          )}
          {problem.grade && (
            <span className="px-1.5 py-0.5 rounded border border-white/10 text-[10px] text-gray-400">
              {problem.grade}
            </span>
          )}
        </div>
        {problem.examTag && (
          <span className="text-[10px] text-amber-300/90 font-medium shrink-0">
            {problem.examTag}
          </span>
        )}
      </div>

      {/* 문제 본문 */}
      <div className="text-[13px] text-gray-100 leading-relaxed break-words">
        <MathView
          text={problem.problemHtml}
          html
          className={MATH_HTML_CLASS}
        />
      </div>

      {/* Key Point (선택) */}
      {problem.keyPointHtml && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-2.5 py-2 space-y-1">
          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wide">
            Key Point
          </div>
          <MathView
            text={problem.keyPointHtml}
            html
            className={`text-xs text-amber-100/90 leading-relaxed ${MATH_COMPACT_HTML_CLASS}`}
          />
        </div>
      )}

      {/* 하단 한줄 버튼 그룹: 왼쪽 해답/힌트 · 오른쪽 개념 전이 + 수정요청 */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            data-testid={`dock-problem-solution-${problem.id}`}
            onClick={toggleSolution}
            aria-expanded={solutionVisible}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
          >
            {solutionVisible ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{solutionVisible ? "해답 접기" : "해답 펼치기"}</span>
          </button>
          {hasHint && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              aria-expanded={showHint}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
              <span>{showHint ? "힌트 접기" : "힌트 보기"}</span>
            </button>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid={`dock-problem-transfer-${problem.id}`}
            aria-expanded={transferOpen}
            onClick={() => {
              setFixOpen(false);
              setFixErr(null);
              setTransferOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              transferOpen
                ? "border-violet-400/70 bg-violet-500/25 text-violet-100"
                : "border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
            <span>개념 전이</span>
          </button>

          <button
            type="button"
            data-testid={`dock-problem-fix-${problem.id}`}
            disabled={fixBusy}
            onClick={() => {
              setTransferOpen(false);
              setFixErr(null);
              setFixOpen((v) => !v);
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-orange-500/40 bg-orange-500/15 text-[11px] font-semibold text-orange-200 hover:bg-orange-500/25 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>수정요청</span>
          </button>
        </div>
      </div>

      {/* 인라인 개념 전이 패널 */}
      {transferOpen && (
        <ProblemConceptTransferPanel
          problemId={problem.id}
          externalId={problem.externalId}
          fromConceptId={conceptId}
          onCancel={() => setTransferOpen(false)}
          onTransferred={(result) => {
            setTransferOpen(false);
            onTransferred(result);
          }}
        />
      )}

      {/* 수정 요청 완료/오류 피드백 */}
      {fixDone && !fixOpen && (
        <div
          data-testid={`dock-problem-fix-msg-${problem.id}`}
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200"
        >
          <span>
            coo.qoolla.com
            {fixDone.legacyId ? `(원본 #${fixDone.legacyId})` : ""}으로 수정
            요청을 보냈습니다.
          </span>
          {fixDone.cooUrl && (
            <a
              href={fixDone.cooUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-sky-300 hover:underline font-semibold"
            >
              <span>열기</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
      {fixErr && !fixOpen && (
        <div
          data-testid={`dock-problem-fix-msg-${problem.id}`}
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300"
        >
          {fixErr}
        </div>
      )}

      {/* 인라인 수정 요청 폼 */}
      {fixOpen && (
        <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-orange-200 truncate">
              수정 요청 사유 ({problem.externalId})
            </span>
            <span className="text-[10px] text-gray-400 shrink-0">
              Ctrl+Enter 전송
            </span>
          </div>
          <textarea
            value={fixReason}
            onChange={(e) => setFixReason(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                void submitFixRequest();
              }
            }}
            rows={2}
            maxLength={1000}
            placeholder="오탈자, 수식 깨짐, 정답·풀이 오류 등을 적어주세요 (선택 입력)."
            className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-gray-100 placeholder:text-gray-500 focus:border-orange-400/60 focus:outline-none resize-y"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] text-red-400 min-w-0 truncate">
              {fixErr ?? ""}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={fixBusy}
                onClick={() => {
                  setFixOpen(false);
                  setFixErr(null);
                }}
                className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-gray-300 hover:bg-white/10 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                disabled={fixBusy}
                onClick={() => void submitFixRequest()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 text-[11px] font-semibold text-white hover:bg-orange-400 disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{fixBusy ? "전송 중…" : "요청 전송"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 힌트 본문 */}
      {showHint && hasHint && (
        <div className="rounded-lg border border-amber-500/25 bg-black/30 px-2.5 py-2 text-xs text-amber-100 leading-relaxed">
          <div className="text-[10px] font-bold text-amber-300 uppercase mb-1">
            힌트
          </div>
          <MathView
            text={problem.hintHtml}
            html
            className={MATH_COMPACT_HTML_CLASS}
          />
        </div>
      )}

      {/* 정답 및 풀이 본문 */}
      {solutionVisible && (
        <div className="rounded-lg border border-emerald-500/25 bg-black/35 p-3 space-y-2.5">
          {hasAnswer && (
            <div className="space-y-1">
              <span className="inline-block text-[10px] font-bold text-emerald-300 uppercase">
                정답
              </span>
              <MathView
                text={problem.answerHtml}
                html
                className={`text-xs font-semibold text-emerald-100 leading-relaxed ${MATH_COMPACT_HTML_CLASS}`}
              />
            </div>
          )}
          {hasSolution && (
            <div
              className={`space-y-1 ${
                hasAnswer ? "pt-2 border-t border-white/10" : ""
              }`}
            >
              <span className="inline-block text-[10px] font-bold text-sky-300 uppercase">
                풀이
              </span>
              <MathView
                text={problem.solutionHtml}
                html
                className={`text-xs text-gray-200 leading-relaxed ${MATH_COMPACT_HTML_CLASS}`}
              />
            </div>
          )}
          {!hasAnswer && !hasSolution && (
            <div className="text-xs text-gray-400">
              등록된 정답 및 풀이가 없습니다.
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function QuestionListDockInner({
  conceptId,
  conceptTitle,
  highlightProblemId,
  onClose,
  onProblemTransferred,
  onSwitchConcept,
}: QuestionListDockProps) {
  const [problems, setProblems] = useState<ConceptProblemDTO[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncedNotice, setSyncedNotice] = useState<string | null>(null);
  const [transferNotice, setTransferNotice] =
    useState<ProblemTransferSuccessPayload | null>(null);
  const requestSeqRef = useRef(0);

  const loadProblems = useCallback(
    async (
      opts?: { signal?: AbortSignal; refresh?: boolean }
    ): Promise<
      | { ok: true; problems: ConceptProblemDTO[]; syncedCount: number }
      | { ok: false; aborted: boolean; error: string }
    > => {
      const signal = opts?.signal;
      const suffix = opts?.refresh ? "&refresh=1" : "";
      try {
        const res = await api(
          `/api/graph/concept-problems?conceptId=${conceptId}${suffix}`,
          signal ? { signal } : undefined
        );
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          problems?: ConceptProblemDTO[];
          syncedCount?: number;
        };
        if (signal?.aborted) {
          return { ok: false, aborted: true, error: "" };
        }
        if (!res.ok) {
          return {
            ok: false,
            aborted: false,
            error: data.error || "문제 목록을 불러오지 못했습니다.",
          };
        }
        return {
          ok: true,
          problems: Array.isArray(data.problems) ? data.problems : [],
          syncedCount: data.syncedCount ?? 0,
        };
      } catch (e) {
        if (signal?.aborted) {
          return { ok: false, aborted: true, error: "" };
        }
        return {
          ok: false,
          aborted: false,
          error: e instanceof Error ? e.message : "문제 목록 조회 실패",
        };
      }
    },
    [conceptId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const seq = ++requestSeqRef.current;

    void loadProblems({ signal: controller.signal }).then((result) => {
      if (controller.signal.aborted || seq !== requestSeqRef.current) return;
      if (!result.ok) {
        if (!result.aborted) setError(result.error);
        return;
      }
      setError(null);
      setProblems(result.problems);
      if (result.syncedCount > 0) {
        setSyncedNotice(
          `coo.qoolla.com 원본 수정 내용 ${result.syncedCount}건이 KG에 반영되었습니다.`
        );
      }
    });

    return () => controller.abort();
  }, [loadProblems]);

  async function handleSync() {
    const seq = ++requestSeqRef.current;
    setSyncing(true);
    setError(null);
    const result = await loadProblems({ refresh: true });
    if (seq !== requestSeqRef.current) return;
    setSyncing(false);
    if (!result.ok) {
      if (!result.aborted) setError(result.error);
      return;
    }
    setProblems(result.problems);
    if (result.syncedCount > 0) {
      setSyncedNotice(
        `coo.qoolla.com 원본 수정 내용 ${result.syncedCount}건이 KG에 반영되었습니다.`
      );
    } else {
      setSyncedNotice("MariaDB 원본과 최신 상태입니다.");
    }
  }

  const handleProblemTransferred = useCallback(
    (result: ProblemTransferSuccessPayload) => {
      setProblems((prev) =>
        prev ? prev.filter((p) => p.id !== result.problemId) : prev
      );
      setTransferNotice(result);
      onProblemTransferred?.(result);
    },
    [onProblemTransferred]
  );

  const sectionTypes = useMemo(() => {
    if (!problems) return [];
    const counts = new Map<string, number>();
    for (const p of problems) {
      counts.set(p.sectionType, (counts.get(p.sectionType) ?? 0) + 1);
    }
    return [...counts.entries()];
  }, [problems]);

  const effectiveSectionFilter =
    sectionFilter === "all" ||
    sectionTypes.some(([type]) => type === sectionFilter)
      ? sectionFilter
      : "all";

  const visibleProblems = useMemo(() => {
    if (!problems) return [];
    if (effectiveSectionFilter === "all") return problems;
    return problems.filter((p) => p.sectionType === effectiveSectionFilter);
  }, [problems, effectiveSectionFilter]);

  return (
    <aside
      data-testid="question-list-dock"
      aria-label={`${conceptTitle} 예제 문제 목록`}
      className="absolute right-0 top-0 bottom-0 z-40 w-[960px] max-w-[min(1040px,calc(100%-36px))] bg-[#0f1523]/95 backdrop-blur-xl border-l border-white/15 shadow-2xl shadow-black/80 flex flex-col"
    >
      {/* 왼쪽 중앙 닫기 핸들 바 */}
      <button
        type="button"
        data-testid="question-dock-close-handle"
        aria-label="예제 목록 닫기"
        title="클릭하여 닫기"
        onClick={onClose}
        className="group absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full z-20 flex flex-col items-center justify-center gap-1 h-[72px] w-[22px] rounded-l-xl border border-r-0 border-white/15 bg-[#121824]/95 hover:bg-orange-500/20 hover:border-orange-400/60 shadow-lg shadow-black/60 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <span className="w-1 h-2.5 rounded-full bg-white/30 group-hover:bg-orange-400 transition-colors" />
        <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-300 transition-colors shrink-0" />
        <span className="w-1 h-2.5 rounded-full bg-white/30 group-hover:bg-orange-400 transition-colors" />
      </button>

      {/* Dock 헤더 */}
      <div className="px-4 py-3 border-b border-white/10 space-y-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
          <h2 className="text-sm font-bold text-white min-w-0 truncate flex-1">
            <MathView text={conceptTitle} inline />
          </h2>
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-[11px] font-semibold text-sky-200">
            예제 {problems ? `${problems.length}개` : "불러오는 중…"}
          </span>
        </div>

        {/* 컴팩트 액션 행 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleSync()}
            title="coo.qoolla.com(MariaDB 원본) 수정 내용을 KG에 즉시 반영합니다"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/35 bg-sky-500/10 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`}
            />
            <span>원본 동기화</span>
          </button>

          {problems && problems.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllSolutions((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 text-[11px] font-semibold text-gray-200 hover:bg-white/10 transition-colors"
            >
              {showAllSolutions ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span>
                {showAllSolutions ? "전체 해답 접기" : "전체 해답 펼치기"}
              </span>
            </button>
          )}
        </div>

        {/* 섹션 필터 칩 (2종류 이상일 때) */}
        {sectionTypes.length > 1 && (
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setSectionFilter("all")}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                effectiveSectionFilter === "all"
                  ? "bg-sky-500/25 border-sky-400/50 text-sky-200"
                  : "border-white/10 text-gray-400 hover:bg-white/10"
              }`}
            >
              전체 ({problems?.length ?? 0})
            </button>
            {sectionTypes.map(([type, count]) => (
              <button
                key={type}
                type="button"
                onClick={() => setSectionFilter(type)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                  effectiveSectionFilter === type
                    ? "bg-sky-500/25 border-sky-400/50 text-sky-200"
                    : "border-white/10 text-gray-400 hover:bg-white/10"
                }`}
              >
                {getSectionLabel(type)} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 문제 카드 리스트 본문 */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {transferNotice && (
          <div
            data-testid="dock-transfer-notice"
            className="rounded-lg border border-emerald-500/35 bg-gradient-to-r from-emerald-500/15 to-violet-500/15 px-3 py-2 text-[11px] text-emerald-100 space-y-1.5"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="leading-relaxed">
                <span className="font-mono font-semibold text-white">
                  {transferNotice.externalId}
                </span>{" "}
                예제를 &apos;{transferNotice.toConceptTitle}&apos; 개념으로
                전이했습니다.
              </span>
              <button
                type="button"
                aria-label="전이 알림 닫기"
                onClick={() => setTransferNotice(null)}
                className="shrink-0 p-0.5 rounded text-emerald-200/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {onSwitchConcept && (
              <button
                type="button"
                data-testid="dock-transfer-jump"
                onClick={() =>
                  onSwitchConcept({
                    id: transferNotice.toConceptId,
                    title: transferNotice.toConceptTitle,
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-violet-400/45 bg-violet-500/20 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/30 transition-colors"
              >
                <span>전이된 개념으로 이동 →</span>
              </button>
            )}
          </div>
        )}

        {syncedNotice && (
          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] text-sky-200">
            {syncedNotice}
          </div>
        )}

        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
            {error}
          </div>
        ) : problems === null ? (
          <div className="py-12 text-center text-xs text-gray-400">
            문제 목록을 불러오는 중입니다…
          </div>
        ) : visibleProblems.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-500">
            연결된 예제 문제가 없습니다.
          </div>
        ) : (
          visibleProblems.map((problem, idx) => (
            <DockProblemCard
              key={problem.id}
              problem={problem}
              conceptId={conceptId}
              index={idx}
              forceShowSolution={showAllSolutions}
              highlighted={
                highlightProblemId != null && highlightProblemId === problem.id
              }
              onTransferred={handleProblemTransferred}
            />
          ))
        )}
      </div>
    </aside>
  );
}

export function QuestionListDock(props: QuestionListDockProps) {
  return <QuestionListDockInner key={props.conceptId} {...props} />;
}

export default QuestionListDock;
