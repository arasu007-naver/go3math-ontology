"use client";

import { useState } from "react";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  Play,
  Send,
  Wrench,
} from "lucide-react";
import MathView from "@/components/MathView";
import DefaultPlayScriptDock from "@/components/math-ontology/DefaultPlayScriptDock";
import ProblemUnitTransferPanel, {
  type ProblemUnitTransferSuccessPayload,
} from "@/components/math-ontology/ProblemUnitTransferPanel";
import { api } from "@/lib/api";
import {
  getSectionLabel,
  type OntologyProblemDTO,
  type OntologyTreeResponse,
} from "@/lib/mathOntology";

export interface QuestionCardProps {
  problem: OntologyProblemDTO;
  index: number;
  conceptId?: number;
  forceShowSolution?: boolean;
  unitId?: string;
  tree?: OntologyTreeResponse | null;
  onUnitTransferred?: (result: ProblemUnitTransferSuccessPayload) => void;
}

const MATH_HTML_CLASS =
  "space-y-1.5 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-2 [&_table]:border-collapse [&_table]:my-2 [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1 [&_th]:bg-white/5";

const MATH_COMPACT_HTML_CLASS =
  "break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-1.5 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-2 [&_th]:py-1 [&_th]:bg-white/5";

function QuestionCardInner({
  problem,
  index,
  conceptId,
  forceShowSolution,
  unitId,
  tree,
  onUnitTransferred,
}: QuestionCardProps) {
  const [solutionOverride, setSolutionOverride] = useState<{
    forForce: boolean | undefined;
    open: boolean;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [playDockOpen, setPlayDockOpen] = useState(false);
  const [fixOpen, setFixOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [fixReason, setFixReason] = useState("");
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDone, setFixDone] = useState<{
    legacyId: number | null;
    cooUrl?: string;
  } | null>(null);
  const [fixErr, setFixErr] = useState<string | null>(null);

  const showSolution =
    solutionOverride !== null && solutionOverride.forForce === forceShowSolution
      ? solutionOverride.open
      : Boolean(forceShowSolution);

  function toggleSolution() {
    setSolutionOverride({
      forForce: forceShowSolution,
      open: !showSolution,
    });
  }

  async function submitFixRequest() {
    if (fixBusy) return;
    setFixBusy(true);
    setFixErr(null);
    try {
      const payload: {
        problemId: number;
        conceptId?: number;
        reason?: string;
      } = {
        problemId: problem.id,
      };
      if (conceptId !== undefined) {
        payload.conceptId = conceptId;
      }
      const trimmed = fixReason.trim();
      if (trimmed) {
        payload.reason = trimmed;
      }

      const res = await api("/api/graph/problem-fix-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
  const hasAnswer = Boolean(problem.answerHtml?.trim());
  const hasSolution = Boolean(problem.solutionHtml?.trim());

  return (
    <article
      data-testid={`question-card-${problem.id}`}
      className="glass rounded-2xl border border-white/10 bg-[#121824]/70 p-4 sm:p-5 space-y-3.5 hover:border-orange-500/30 transition-colors"
    >
      {/* 카드 헤더: 순번 · externalId · legacyQuestionUnitId · 섹션 · 형식 · 학년 · examTag */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center justify-center min-w-7 h-5 px-2 rounded-md bg-gradient-to-r from-orange-500/25 to-amber-400/20 border border-orange-500/40 text-[11px] font-bold text-orange-200">
            #{index + 1}
          </span>
          <span className="text-[11px] font-mono text-gray-400">
            {problem.externalId}
          </span>
          {problem.legacyQuestionUnitId != null && (
            <span className="px-1.5 py-0.5 rounded-md border border-white/15 bg-white/5 text-[10px] font-mono text-gray-300">
              원본 #{problem.legacyQuestionUnitId}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 text-[10px] font-semibold text-indigo-200">
            {sectionText}
          </span>
          {problem.questionFormat && (
            <span className="px-2 py-0.5 rounded-md border border-white/10 bg-white/5 text-[10px] text-gray-300">
              {problem.questionFormat}
            </span>
          )}
          {problem.grade && (
            <span className="px-1.5 py-0.5 rounded-md border border-white/10 text-[10px] text-gray-400">
              {problem.grade}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {problem.highSchoolLink && (
            <span className="text-[10px] text-gray-400">
              고등 연계: {problem.highSchoolLink}
            </span>
          )}
          {problem.examTag && (
            <span className="px-2 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-300 font-medium">
              {problem.examTag}
            </span>
          )}
        </div>
      </div>

      {/* 문제 본문 */}
      <div className="text-sm text-gray-100 leading-relaxed break-words">
        <MathView
          text={problem.problemHtml}
          html
          className={MATH_HTML_CLASS}
        />
      </div>

      {/* Key Point (있을 때) */}
      {problem.keyPointHtml && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 space-y-1">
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

      {/* 하단 한 줄 액션 바: 해답 펼치기 · 수정 요청 · 단원 전이 (+ 선택적 힌트) */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid={`toggle-solution-${problem.id}`}
            aria-expanded={showSolution}
            onClick={toggleSolution}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              showSolution
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
            }`}
          >
            {showSolution ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{showSolution ? "해답 접기" : "해답 펼치기"}</span>
          </button>

          {problem.legacyQuestionUnitId != null && (
            <button
              type="button"
              data-testid={`open-play-script-${problem.id}`}
              aria-expanded={playDockOpen}
              onClick={() => setPlayDockOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                playDockOpen
                  ? "border-teal-400/60 bg-teal-500/25 text-teal-100"
                  : "border-teal-500/35 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20"
              }`}
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>단계별 풀이</span>
            </button>
          )}

          <button
            type="button"
            data-testid={`problem-fix-request-${problem.id}`}
            aria-expanded={fixOpen}
            disabled={fixBusy}
            onClick={() => {
              setTransferOpen(false);
              setFixErr(null);
              setFixOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
              fixOpen
                ? "border-orange-400/60 bg-orange-500/25 text-orange-100"
                : "border-orange-500/40 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25"
            }`}
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>수정 요청</span>
          </button>

          {unitId && onUnitTransferred && (
            <button
              type="button"
              data-testid={`problem-unit-transfer-${problem.id}`}
              aria-expanded={transferOpen}
              onClick={() => {
                setFixOpen(false);
                setFixErr(null);
                setTransferOpen((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                transferOpen
                  ? "border-violet-400/70 bg-violet-500/25 text-violet-100"
                  : "border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25"
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
              <span>단원 전이</span>
            </button>
          )}
        </div>

        {problem.hintHtml && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/25 bg-amber-500/5 text-[11px] font-medium text-amber-200/90 hover:bg-amber-500/15 transition-colors whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
            <span>{showHint ? "힌트 숨기기" : "힌트"}</span>
          </button>
        )}
      </div>

      {/* 인라인 단원 전이 패널 */}
      {transferOpen && unitId && onUnitTransferred && (
        <ProblemUnitTransferPanel
          problemId={problem.id}
          externalId={problem.externalId}
          fromUnitId={unitId}
          initialTree={tree}
          onCancel={() => setTransferOpen(false)}
          onTransferred={(result) => {
            setTransferOpen(false);
            onUnitTransferred(result);
          }}
        />
      )}

      {/* 수정 요청 상태 알림 (폼 닫힌 상태) */}
      {!fixOpen && (fixDone || fixErr) && (
        <div
          data-testid={`problem-fix-msg-${problem.id}`}
          className={`rounded-xl px-3 py-2 text-xs flex flex-wrap items-center gap-2 ${
            fixErr
              ? "border border-red-500/30 bg-red-500/10 text-red-300"
              : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {fixErr ? (
            <span>{fixErr}</span>
          ) : (
            <>
              <span>
                coo.qoolla.com
                {fixDone?.legacyId ? ` (원본 #${fixDone.legacyId})` : ""}으로
                수정 요청을 보냈습니다.
              </span>
              {fixDone?.cooUrl && (
                <a
                  href={fixDone.cooUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sky-300 hover:underline font-semibold"
                >
                  <span>원본 열기</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </>
          )}
        </div>
      )}

      {/* 인라인 수정 요청 폼 */}
      {fixOpen && (
        <div className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-orange-200">
              수정 요청 사유 ({problem.externalId})
            </span>
            <span className="text-[10px] text-gray-400">
              선택 입력 · Ctrl+Enter로 바로 전송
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
            placeholder="오탈자, 수식 깨짐, 정답·풀이 오류 등 수정이 필요한 내용을 적어주세요 (비워두고 바로 보낼 수도 있습니다)."
            className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-gray-100 placeholder:text-gray-500 focus:border-orange-400/60 focus:outline-none resize-y"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-red-400">{fixErr ?? ""}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={fixBusy}
                onClick={() => {
                  setFixOpen(false);
                  setFixErr(null);
                }}
                className="px-3 py-1 rounded-lg border border-white/15 text-xs text-gray-300 hover:bg-white/10 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                disabled={fixBusy}
                onClick={() => void submitFixRequest()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-xs font-semibold text-white hover:from-orange-400 hover:to-amber-400 disabled:opacity-50"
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
        <div className="rounded-xl border border-amber-500/25 bg-black/30 px-3.5 py-2.5 space-y-1">
          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wide">
            힌트
          </div>
          <MathView
            text={problem.hintHtml}
            html
            className={`text-xs text-amber-100 leading-relaxed ${MATH_COMPACT_HTML_CLASS}`}
          />
        </div>
      )}

      {/* 해답 (정답 + 풀이) — 문제 아래에 표시 */}
      {showSolution && (
        <div
          data-testid={`solution-panel-${problem.id}`}
          className="rounded-xl border border-emerald-500/30 bg-[#0d1117]/90 p-3.5 sm:p-4 space-y-3"
        >
          {hasAnswer && (
            <div className="space-y-1">
              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300">
                정답
              </span>
              <MathView
                text={problem.answerHtml}
                html
                className={`text-sm font-semibold text-emerald-100 leading-relaxed ${MATH_COMPACT_HTML_CLASS}`}
              />
            </div>
          )}

          {hasSolution && (
            <div
              className={`space-y-1.5 ${
                hasAnswer ? "pt-2.5 border-t border-white/10" : ""
              }`}
            >
              <span className="inline-block px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[10px] font-bold text-sky-300">
                풀이
              </span>
              <MathView
                text={problem.solutionHtml}
                html
                className={`text-xs sm:text-sm text-gray-200 leading-relaxed ${MATH_HTML_CLASS}`}
              />
            </div>
          )}

          {!hasAnswer && !hasSolution && (
            <p className="text-xs text-gray-400">등록된 해답이 없습니다.</p>
          )}
        </div>
      )}
      {playDockOpen && problem.legacyQuestionUnitId != null && (
        <DefaultPlayScriptDock
          questionUnitId={problem.legacyQuestionUnitId}
          title={`#${index + 1} 단계별 풀이 (원본 #${problem.legacyQuestionUnitId})`}
          onClose={() => setPlayDockOpen(false)}
        />
      )}
    </article>
  );
}

export function QuestionCard(props: QuestionCardProps) {
  return <QuestionCardInner key={props.problem.id} {...props} />;
}

export default QuestionCard;
