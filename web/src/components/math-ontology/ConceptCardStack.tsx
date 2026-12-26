"use client";

import { useEffect, useRef } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  Loader2,
  Wrench,
  X,
} from "lucide-react";
import MathView from "@/components/MathView";
import type { OntologyConceptDTO, OntologyTrackId } from "@/lib/mathOntology";

export interface StackedConceptItem {
  concept: OntologyConceptDTO;
  trackId: OntologyTrackId;
  subjectName: string;
  chapterName: string;
}

export interface ConceptCardStackProps {
  items: StackedConceptItem[];
  highlightedConceptId: number | null;
  fixStates: Record<
    number,
    { busy?: boolean; ok?: boolean; err?: boolean; msg?: string }
  >;
  onCloseCard: (conceptId: number) => void;
  onClearAll: () => void;
  onRequestFix: (concept: OntologyConceptDTO) => void;
  onOpenExamples?: (concept: OntologyConceptDTO) => void;
}

const MATH_BODY_CLASS =
  "db-item-body text-xs text-gray-200 leading-relaxed break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-1.5 [&_table]:border-collapse [&_table]:my-1.5 [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_td]:py-0.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5 [&_th]:py-0.5 [&_th]:bg-white/5";

function hasMathMarkup(text: string): boolean {
  return text.includes("$") || text.includes("\\(") || text.includes("\\[");
}

export function ConceptCardStack({
  items,
  highlightedConceptId,
  fixStates,
  onCloseCard,
  onClearAll,
  onRequestFix,
  onOpenExamples,
}: ConceptCardStackProps) {
  const cardRefs = useRef<Map<number, HTMLElement>>(new Map());
  const prevCountRef = useRef(0);

  // Scroll highlighted card (or newly appended card) into view smoothly
  useEffect(() => {
    if (highlightedConceptId != null) {
      const el = cardRefs.current.get(highlightedConceptId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } else if (items.length > prevCountRef.current && items.length > 0) {
      const lastItem = items[items.length - 1];
      const el = cardRefs.current.get(lastItem.concept.id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
    prevCountRef.current = items.length;
  }, [highlightedConceptId, items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <aside
      aria-label="열린 개념 카드 목록"
      data-testid="concept-card-stack"
      className="absolute left-3 top-3 bottom-3 z-30 pointer-events-none flex flex-col gap-2 w-[712px] max-w-[min(744px,calc(100%-24px))]"
    >
      {/* Slim Top Pill Bar when 2+ cards are stacked */}
      {items.length >= 2 && (
        <div
          data-testid="concept-stack-header"
          className="pointer-events-auto shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-white/15 bg-[#121824]/95 backdrop-blur-md shadow-xl shadow-black/60"
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-200">
            <Layers className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span>
              열린 개념{" "}
              <span className="font-bold text-white">{items.length}</span>개
            </span>
          </div>
          <button
            type="button"
            data-testid="concept-stack-clear-all"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-white/10 bg-white/[0.04] text-[11px] font-semibold text-gray-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3 shrink-0" />
            <span>모두 닫기</span>
          </button>
        </div>
      )}

      {/* Vertically Stacked Concept Cards (natural height up to viewport, scrollable when overflowing) */}
      <div className="pointer-events-auto min-h-0 overflow-y-auto flex flex-col gap-2.5 pr-0.5 select-text">
        {items.map((item) => {
          const { concept, trackId, subjectName, chapterName } = item;
          const isBasic = trackId === "basic";
          const isHighlighted = highlightedConceptId === concept.id;
          const fixState = fixStates[concept.id];
          const canFix = Number.isInteger(concept.sourceId) && concept.sourceId > 0;
          const isBusy = Boolean(fixState?.busy);
          const isOk = Boolean(fixState?.ok);
          const isErr = Boolean(fixState?.err);

          const fixLabel = isBusy
            ? "전송중…"
            : isOk
            ? "요청됨 ✓"
            : "수정요청";

          const badgeClass = isBasic
            ? "border-sky-400/35 bg-sky-500/15 text-sky-200"
            : "border-orange-400/35 bg-orange-500/15 text-orange-200";

          const interactiveBadgeClass = isBasic
            ? "hover:bg-sky-500/25 hover:border-sky-300/60"
            : "hover:bg-orange-500/25 hover:border-orange-300/60";

          return (
            <article
              key={concept.id}
              ref={(el) => {
                if (el) cardRefs.current.set(concept.id, el);
                else cardRefs.current.delete(concept.id);
              }}
              data-testid={`concept-stack-card-${concept.id}`}
              data-highlighted={isHighlighted ? "true" : undefined}
              className={`shrink-0 flex flex-col overflow-hidden rounded-xl border bg-[#121824]/95 backdrop-blur-md shadow-2xl shadow-black/75 transition-all duration-200 ${
                isHighlighted
                  ? "border-amber-400/75 ring-2 ring-amber-400/35"
                  : "border-white/15 hover:border-white/25"
              }`}
            >
              {/* 1. Card Header: Track/Subject/Chapter Meta + Bold Title + '예제 N개' + Close */}
              <div className="px-3.5 py-2.5 border-b border-white/10 bg-white/[0.03] shrink-0">
                {/* Compact Meta Line */}
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="min-w-0 flex items-center gap-1 text-[10px] text-gray-400 truncate">
                    <BookOpen
                      className={`w-3 h-3 shrink-0 ${
                        isBasic ? "text-sky-400" : "text-orange-400"
                      }`}
                    />
                    <span
                      className={`shrink-0 font-semibold ${
                        isBasic ? "text-sky-300" : "text-orange-300"
                      }`}
                    >
                      {isBasic ? "기본" : "고등"}
                    </span>
                    <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                    <span className="shrink-0 text-gray-300">{subjectName}</span>
                    <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                    <span className="truncate" title={chapterName}>
                      {chapterName}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid={`concept-stack-close-${concept.id}`}
                    aria-label={`${concept.title} 카드 닫기`}
                    title="카드 닫기"
                    onClick={() => onCloseCard(concept.id)}
                    className="shrink-0 p-1 -mr-1 -mt-0.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Title + Example Count Badge */}
                <div className="flex items-start justify-between gap-2">
                  <h4 className="min-w-0 flex-1 text-[13px] font-bold text-white leading-snug break-words">
                    {hasMathMarkup(concept.title) ? (
                      <MathView text={concept.title} inline />
                    ) : (
                      concept.title
                    )}
                  </h4>

                  {onOpenExamples ? (
                    <button
                      type="button"
                      data-testid={`concept-stack-examples-${concept.id}`}
                      onClick={() => onOpenExamples(concept)}
                      title={`${concept.title} 예제 ${concept.exampleCount}개 보기`}
                      className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${badgeClass} ${interactiveBadgeClass}`}
                    >
                      예제 {concept.exampleCount}개
                    </button>
                  ) : (
                    <span
                      data-testid={`concept-stack-examples-${concept.id}`}
                      className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${badgeClass}`}
                    >
                      예제 {concept.exampleCount}개
                    </span>
                  )}
                </div>
              </div>

              {/* 2. Card Body: Scrollable Concept Statement */}
              <div className="px-3.5 py-2.5 max-h-[240px] overflow-y-auto text-xs text-gray-200 leading-relaxed">
                {concept.statementHtml?.trim() ? (
                  <MathView
                    text={concept.statementHtml}
                    html
                    className={MATH_BODY_CLASS}
                  />
                ) : (
                  <p className="text-gray-400 italic">
                    {concept.statementPreview?.trim() ||
                      "개념 설명이 등록되어 있지 않습니다."}
                  </p>
                )}
              </div>

              {/* 3. Card Footer: Single Horizontal Action Row */}
              <div className="px-3.5 py-2 border-t border-white/10 bg-black/25 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  data-testid={`concept-stack-fix-${concept.id}`}
                  disabled={!canFix || isBusy}
                  onClick={() => {
                    if (canFix && !isBusy) {
                      onRequestFix(concept);
                    }
                  }}
                  title={
                    canFix
                      ? `원본 개념 #${concept.sourceId} 수정요청 보내기`
                      : "원본 개념 ID가 없어 수정요청을 보낼 수 없습니다"
                  }
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    !canFix
                      ? "border-white/10 bg-white/[0.04] text-gray-500 cursor-not-allowed opacity-60"
                      : isOk
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                      : isBusy
                      ? "border-orange-500/35 bg-orange-500/10 text-orange-300 cursor-wait opacity-80"
                      : "border-orange-500/45 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25 hover:border-orange-400/65 cursor-pointer"
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="w-3 h-3 shrink-0 animate-spin" />
                  ) : isOk ? (
                    <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-300" />
                  ) : (
                    <Wrench className="w-3 h-3 shrink-0" />
                  )}
                  <span>{fixLabel}</span>
                </button>

                {/* Inline Status Message or Subtle Concept Type */}
                <div className="min-w-0 flex-1 flex items-center justify-end">
                  {fixState?.msg ? (
                    <span
                      data-testid={`concept-stack-fix-msg-${concept.id}`}
                      title={fixState.msg}
                      className={`inline-flex items-center gap-1 text-[10px] font-medium truncate ${
                        isErr
                          ? "text-red-300"
                          : isOk
                          ? "text-emerald-300"
                          : "text-gray-300"
                      }`}
                    >
                      {isErr && (
                        <AlertCircle className="w-3 h-3 shrink-0 text-red-400" />
                      )}
                      <span className="truncate">{fixState.msg}</span>
                    </span>
                  ) : concept.conceptType ? (
                    <span className="text-[10px] font-mono text-gray-500 truncate">
                      {concept.conceptType}
                    </span>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

export default ConceptCardStack;
