"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, BookOpen, ChevronDown, ChevronUp, ExternalLink, Eye, EyeOff, Lightbulb, RefreshCw, Send, Wrench, X } from "lucide-react";
import MathView from "@/components/MathView";
import ProblemConceptTransferPanel, {
  type ProblemTransferSuccessPayload,
} from "@/components/math-ontology/ProblemConceptTransferPanel";
import { api } from "@/lib/api";
import type { ConceptProblemDTO } from "@/lib/server/kgGraphQueries";

const SECTION_LABEL: Record<string, string> = {
  concept_example: "개념 예제",
  test: "개념 완성 테스트",
  review: "영역별 총정리",
  bridge: "중등★고등 연결",
  appendix_example: "도형 성질 예제",
  advanced_essential: "심화 필수 유형",
  subject_problem: "과목 종합문제",
  chapter_problem: "단원 문제",
  exam: "기출문제",
};

const RELATION_LABEL: Record<string, string> = {
  primary_concept: "주 개념",
  secondary_concept: "연관 개념",
  reference_note: "심화 참고",
};

function ProblemCard({
  problem,
  conceptId,
  index,
  forceShowSolution,
  onTransferred,
}: {
  problem: ConceptProblemDTO;
  conceptId: number;
  index: number;
  forceShowSolution: boolean;
  onTransferred: (result: ProblemTransferSuccessPayload) => void;
}) {
  const [showSolution, setShowSolution] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [fixOpen, setFixOpen] = useState(false);
  const [fixReason, setFixReason] = useState("");
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDone, setFixDone] = useState<{ legacyId: number | null; cooUrl?: string } | null>(null);
  const [fixErr, setFixErr] = useState<string | null>(null);
  const solutionVisible = forceShowSolution || showSolution;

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
          legacyId: data.legacyQuestionUnitId ?? problem.legacyQuestionUnitId ?? null,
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

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3 hover:border-sky-500/30 transition-colors">
      {/* 카드 헤더: 순번 · ID · 섹션 · 형식 · 학년 */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded bg-sky-500/20 border border-sky-500/40 text-[11px] font-bold text-sky-200">
            #{index + 1}
          </span>
          <span className="text-[11px] font-mono text-gray-400">{problem.externalId}</span>
          {problem.legacyQuestionUnitId != null && (
            <span className="px-1.5 py-0.5 rounded border border-white/15 bg-white/5 text-[10px] font-mono text-gray-300">
              원본 #{problem.legacyQuestionUnitId}
            </span>
          )}
          <span className="px-2 py-0.5 rounded border border-indigo-500/30 bg-indigo-500/10 text-[10px] font-semibold text-indigo-200">
            {SECTION_LABEL[problem.sectionType] ?? problem.sectionLabel ?? problem.sectionType}
          </span>
          <span className="px-2 py-0.5 rounded border border-white/10 bg-white/5 text-[10px] text-gray-300">
            {problem.questionFormat}
          </span>
          {problem.grade && (
            <span className="px-1.5 py-0.5 rounded border border-white/10 text-[10px] text-gray-400">
              {problem.grade}
            </span>
          )}
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
              problem.isPrimary
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            {RELATION_LABEL[problem.relationKind] ?? problem.relationKind}
          </span>
        </div>
        {problem.examTag && (
          <span className="text-[10px] text-amber-300/90 font-medium">{problem.examTag}</span>
        )}
      </div>

      {/* 문제 본문 (MathJaxWrapper) */}
      <div className="text-sm text-gray-100 leading-relaxed break-words">
        <MathView
          text={problem.problemHtml}
          html
          className="space-y-1.5 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-2 [&_table]:border-collapse [&_table]:my-2 [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1 [&_th]:bg-white/5"
        />
      </div>

      {/* Key Point (있을 때) */}
      {problem.keyPointHtml && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 space-y-1">
          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wide">Key Point</div>
          <MathView
            text={problem.keyPointHtml}
            html
            className="text-xs text-amber-100/90 leading-relaxed break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded"
          />
        </div>
      )}

      {/* 하단 액션 바: 힌트 / 수정 요청 보내기 / 정답·풀이 토글 + 고등 연계 */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {problem.hintHtml && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? "힌트 숨기기" : "힌트 보기"}</span>
            </button>
          )}
          <button
            type="button"
            data-testid={`problem-transfer-${problem.id}`}
            aria-expanded={transferOpen}
            onClick={() => {
              setFixOpen(false);
              setFixErr(null);
              setTransferOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
              transferOpen
                ? "border-violet-400/70 bg-violet-500/25 text-violet-100"
                : "border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>개념 전이</span>
          </button>
          <button
            type="button"
            data-testid={`problem-fix-request-${problem.id}`}
            disabled={fixBusy}
            onClick={() => {
              setTransferOpen(false);
              setFixErr(null);
              setFixOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-orange-500/40 bg-orange-500/15 text-[11px] font-semibold text-orange-200 hover:bg-orange-500/25 disabled:opacity-50"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{fixDone ? "수정 요청 다시 보내기" : "수정 요청 보내기"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSolution((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
          >
            {solutionVisible ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{solutionVisible ? "정답·풀이 숨기기" : "정답·풀이 보기"}</span>
          </button>
          {fixDone && !fixOpen && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300" data-testid={`problem-fix-msg-${problem.id}`}>
              <span>
                coo.qoolla.com{fixDone.legacyId ? `(원본 #${fixDone.legacyId})` : ""}으로 수정 요청을 보냈습니다
              </span>
              {fixDone.cooUrl && (
                <a
                  href={fixDone.cooUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-sky-300 hover:underline"
                >
                  <span>열기</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </span>
          )}
          {fixErr && !fixOpen && (
            <span className="text-[11px] text-red-400" data-testid={`problem-fix-msg-${problem.id}`}>
              {fixErr}
            </span>
          )}
        </div>
        {problem.highSchoolLink && (
          <span className="text-[10px] text-gray-400">고등 연계: {problem.highSchoolLink}</span>
        )}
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

      {/* 수정 요청 입력 폼 */}
      {fixOpen && (
        <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-orange-200">
              수정 요청 사유 ({problem.externalId})
            </span>
            <span className="text-[10px] text-gray-400">선택 입력 · Ctrl+Enter로 바로 전송</span>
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
            placeholder="오탈자, 수식 깨짐, 정답·풀이 오류 등 수정이 필요한 내용을 적어주세요 (비워두고 바로 보낼 수도 있습니다)."
            className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-gray-100 placeholder:text-gray-500 focus:border-orange-400/60 focus:outline-none resize-y"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] text-red-400">{fixErr ?? ""}</div>
            <div className="flex items-center gap-1.5">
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
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-orange-500 text-[11px] font-semibold text-white hover:bg-orange-400 disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{fixBusy ? "전송 중…" : "요청 전송"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 힌트 본문 */}
      {showHint && problem.hintHtml && (
        <div className="rounded-lg border border-amber-500/25 bg-black/30 px-3 py-2 text-xs text-amber-100 leading-relaxed">
          <MathView text={problem.hintHtml} html className="break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded" />
        </div>
      )}

      {/* 정답 및 풀이 본문 (MathJaxWrapper) */}
      {solutionVisible && (
        <div className="rounded-lg border border-emerald-500/25 bg-black/35 p-3 space-y-2.5">
          <div className="space-y-1">
            <span className="inline-block text-[10px] font-bold text-emerald-300 uppercase">정답</span>
            <MathView
              text={problem.answerHtml}
              html
              className="text-xs font-semibold text-emerald-100 leading-relaxed break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded"
            />
          </div>
          {problem.solutionHtml && (
            <div className="space-y-1 pt-2 border-t border-white/10">
              <span className="inline-block text-[10px] font-bold text-sky-300 uppercase">풀이</span>
              <MathView
                text={problem.solutionHtml}
                html
                className="text-xs text-gray-200 leading-relaxed break-words space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-1.5 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1"
              />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * 수학 개념에 연결된 예제·개념연관문제 카드 목록을 document.body 포털 모달로 표시한다.
 */
export interface ConceptProblemsModalProps {
  conceptId: number;
  conceptTitle: string;
  onClose: () => void;
  onProblemTransferred?: (result: ProblemTransferSuccessPayload) => void;
}

function ConceptProblemsModalInner({
  conceptId,
  conceptTitle,
  onClose,
  onProblemTransferred,
}: ConceptProblemsModalProps) {
  const [problems, setProblems] = useState<ConceptProblemDTO[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncedNotice, setSyncedNotice] = useState<string | null>(null);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);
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
        const r = await api(
          `/api/graph/concept-problems?conceptId=${conceptId}${suffix}`,
          signal ? { signal } : undefined
        );
        const data = (await r.json().catch(() => ({}))) as {
          error?: string;
          problems?: ConceptProblemDTO[];
          syncedCount?: number;
        };
        if (signal?.aborted) {
          return { ok: false, aborted: true, error: "" };
        }
        if (!r.ok) {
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

  function handleProblemTransferred(result: ProblemTransferSuccessPayload) {
    setProblems((prev) =>
      prev ? prev.filter((p) => p.id !== result.problemId) : prev
    );
    setTransferNotice(
      `${result.externalId} 예제를 '${result.toConceptTitle}' 개념으로 전이했습니다.`
    );
    onProblemTransferred?.(result);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${conceptTitle} 예제 문제 목록`}
    >
      <div
        className="glass rounded-2xl border border-white/15 bg-slate-950/95 w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-white/10 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
              <h2 className="text-sm font-bold text-white truncate">
                <MathView text={conceptTitle} inline />
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-[11px] font-semibold text-sky-200">
                예제 {problems ? `${problems.length}개` : "불러오는 중…"}
              </span>
            </div>
            {sectionTypes.length > 1 && (
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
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
                    {SECTION_LABEL[type] ?? type} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSync()}
              title="coo.qoolla.com(MariaDB 원본) 수정 내용을 KG에 즉시 반영합니다"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/35 bg-sky-500/10 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>원본 동기화</span>
            </button>
            {problems && problems.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllSolutions((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 text-[11px] font-semibold text-gray-200 hover:bg-white/10"
              >
                {showAllSolutions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAllSolutions ? "풀이 전체 접기" : "풀이 전체 펼치기"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 모달 바디: 문제 카드 리스트 */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-3 flex-1">
          {transferNotice && (
            <div
              data-testid="modal-transfer-notice"
              className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-gradient-to-r from-emerald-500/15 to-violet-500/15 px-3 py-2 text-[11px] text-emerald-100"
            >
              <span>{transferNotice}</span>
              <button
                type="button"
                aria-label="전이 알림 닫기"
                onClick={() => setTransferNotice(null)}
                className="shrink-0 p-0.5 rounded text-emerald-200/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {syncedNotice && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] text-sky-200">
              {syncedNotice}
            </div>
          )}
          {error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
              {error}
            </div>
          ) : problems === null ? (
            <div className="py-12 text-center text-xs text-gray-400">문제 목록을 불러오는 중입니다…</div>
          ) : visibleProblems.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">연결된 예제 문제가 없습니다.</div>
          ) : (
            visibleProblems.map((problem, idx) => (
              <ProblemCard
                key={problem.id}
                problem={problem}
                conceptId={conceptId}
                index={idx}
                forceShowSolution={showAllSolutions}
                onTransferred={handleProblemTransferred}
              />
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * 수학 개념에 연결된 예제·개념연관문제 카드 목록을 document.body 포털 모달로 표시한다.
 */
export default function ConceptProblemsModal(props: ConceptProblemsModalProps) {
  return <ConceptProblemsModalInner key={props.conceptId} {...props} />;
}
