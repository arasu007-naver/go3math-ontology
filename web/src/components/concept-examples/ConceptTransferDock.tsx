"use client";

import { useEffect, useMemo } from "react";
import { ArrowRightLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import ProblemConceptTransferPanel, {
  type BatchProblemTransferPayload,
} from "@/components/math-ontology/ProblemConceptTransferPanel";

export interface TransferDockProblemRef {
  id: number;
  externalId: string;
}

export interface ConceptTransferDockProps {
  open: boolean;
  fromConceptId: number;
  fromUnitId: string;
  selectedExamples: TransferDockProblemRef[];
  selectedCandidates: TransferDockProblemRef[];
  onToggleOpen: () => void;
  onClose: () => void;
  onRemoveExample: (problemId: number) => void;
  onRemoveCandidate: (problemId: number) => void;
  onClearAll: () => void;
  onBatchTransferred: (result: BatchProblemTransferPayload) => void;
}

/**
 * `/concept-examples` 오른쪽 중앙에 붙는 일괄 개념·단원 전이 Dock.
 * 왼쪽 중앙 핸들바를 클릭해 열고 닫으며, 3열 레이아웃을 밀어내지 않고 오버레이로 동작한다.
 */
export function ConceptTransferDock({
  open,
  fromConceptId,
  fromUnitId,
  selectedExamples,
  selectedCandidates,
  onToggleOpen,
  onClose,
  onRemoveExample,
  onRemoveCandidate,
  onClearAll,
  onBatchTransferred,
}: ConceptTransferDockProps) {
  const exampleIds = useMemo(() => selectedExamples.map((p) => p.id), [selectedExamples]);
  const candidateIds = useMemo(() => selectedCandidates.map((p) => p.id), [selectedCandidates]);
  const totalCount = useMemo(
    () => new Set([...exampleIds, ...candidateIds]).size,
    [exampleIds, candidateIds]
  );

  // Esc 키로 열린 Dock 닫기
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const highlighted = totalCount > 0 || open;

  return (
    <div
      data-testid="concept-transfer-dock"
      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-40 flex items-center max-h-[calc(100%-1.5rem)]"
    >
      {/* 왼쪽 중앙 핸들바 */}
      <button
        type="button"
        data-testid="concept-transfer-dock-handle"
        aria-expanded={open}
        aria-label={open ? "개념 전이 Dock 닫기" : "개념 전이 Dock 열기"}
        title={open ? "개념 전이 Dock 닫기 (Esc)" : "일괄 개념 전이 Dock 열기"}
        onClick={onToggleOpen}
        className={`pointer-events-auto shrink-0 flex flex-col items-center justify-center gap-1.5 rounded-l-xl border border-r-0 px-1.5 py-3 shadow-xl backdrop-blur-md transition-colors ${
          highlighted
            ? "border-violet-400/60 bg-violet-950/95 text-violet-100 hover:bg-violet-900/95"
            : "border-white/15 bg-[#12192b]/90 text-gray-400 hover:text-gray-100 hover:bg-[#182238]"
        }`}
      >
        {open ? (
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
        )}
        <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[10px] font-bold leading-tight tracking-tight [writing-mode:vertical-rl]">
          개념전이
        </span>
        {totalCount > 0 && (
          <span
            data-testid="concept-transfer-dock-badge"
            className="min-w-[18px] px-1 py-0.5 rounded-full bg-violet-500 text-[10px] font-bold text-white text-center leading-none"
          >
            {totalCount}
          </span>
        )}
      </button>

      {/* Dock 본문 */}
      {open && (
        <aside
          data-testid="concept-transfer-dock-panel"
          aria-label="일괄 개념 전이 Dock"
          className="pointer-events-auto w-[420px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-7rem)] overflow-y-auto rounded-l-xl border border-r-0 border-violet-500/40 bg-[#0f1628]/95 backdrop-blur-md shadow-2xl p-3 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <ArrowRightLeft className="w-3.5 h-3.5 text-violet-300 shrink-0" />
              <h3 className="text-xs font-bold text-white truncate">개념 전이 Dock</h3>
              <span
                data-testid="batch-transfer-count"
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                  totalCount > 0
                    ? "border-violet-400/50 bg-violet-500/20 text-violet-200"
                    : "border-white/10 bg-white/5 text-gray-400"
                }`}
              >
                {totalCount > 0 ? `선택 ${totalCount}개` : "선택 0개"}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {totalCount > 0 && (
                <button
                  type="button"
                  data-testid="batch-transfer-clear"
                  onClick={onClearAll}
                  className="px-2 py-0.5 rounded-lg border border-white/15 text-[10px] text-gray-300 hover:text-white hover:bg-white/10"
                >
                  선택 해제
                </button>
              )}
              <button
                type="button"
                data-testid="concept-transfer-dock-close"
                aria-label="개념 전이 Dock 닫기"
                onClick={onClose}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {totalCount === 0 ? (
            <div
              data-testid="concept-transfer-dock-empty"
              className="rounded-lg border border-dashed border-white/15 bg-black/25 px-3 py-5 text-center space-y-1.5"
            >
              <p className="text-xs font-semibold text-gray-200">전이할 문제를 선택하세요</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                가운데 예제 목록이나 오른쪽 후보 문제에서 체크박스로 여러 문제를 고른 뒤, 하나의 대상 개념 또는 단원으로 한 번에 전이할 수 있습니다.
              </p>
            </div>
          ) : (
            <>
              <div
                data-testid="concept-transfer-dock-chips"
                className="flex flex-wrap gap-1 max-h-20 overflow-y-auto"
              >
                {selectedExamples.map((p) => (
                  <span
                    key={`ex-${p.id}`}
                    data-testid={`dock-chip-example-${p.id}`}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-sky-400/35 bg-sky-500/15 text-[10px] text-sky-200"
                  >
                    <span className="font-semibold">예제</span>
                    <span className="font-mono">{p.externalId}</span>
                    <button
                      type="button"
                      data-testid={`dock-chip-remove-example-${p.id}`}
                      aria-label={`예제 #${p.externalId} 선택 해제`}
                      onClick={() => onRemoveExample(p.id)}
                      className="text-sky-200/70 hover:text-white"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
                {selectedCandidates.map((p) => (
                  <span
                    key={`cand-${p.id}`}
                    data-testid={`dock-chip-candidate-${p.id}`}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-orange-400/35 bg-orange-500/15 text-[10px] text-orange-200"
                  >
                    <span className="font-semibold">후보</span>
                    <span className="font-mono">{p.externalId}</span>
                    <button
                      type="button"
                      data-testid={`dock-chip-remove-candidate-${p.id}`}
                      aria-label={`후보 #${p.externalId} 선택 해제`}
                      onClick={() => onRemoveCandidate(p.id)}
                      className="text-orange-200/70 hover:text-white"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>

              <ProblemConceptTransferPanel
                batch={{
                  exampleProblemIds: exampleIds,
                  candidateProblemIds: candidateIds,
                }}
                fromConceptId={fromConceptId}
                fromUnitId={fromUnitId}
                onCancel={onClose}
                onBatchTransferred={onBatchTransferred}
              />
            </>
          )}
        </aside>
      )}
    </div>
  );
}

export default ConceptTransferDock;
