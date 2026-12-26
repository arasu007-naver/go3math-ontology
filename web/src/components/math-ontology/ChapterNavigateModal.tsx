"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, BookOpenCheck, X } from "lucide-react";
import type {
  OntologyChapterDTO,
  OntologySubjectDTO,
  OntologyTrackDTO,
} from "@/lib/mathOntology";

export interface ChapterNavigateTarget {
  track: OntologyTrackDTO;
  subject: OntologySubjectDTO;
  chapter: OntologyChapterDTO;
}

export interface ChapterNavigateModalProps {
  target: ChapterNavigateTarget | null;
  onCancel: () => void;
  onConfirm: (target: ChapterNavigateTarget) => void;
}

export default function ChapterNavigateModal({
  target,
  onCancel,
  onConfirm,
}: ChapterNavigateModalProps) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, onCancel]);

  if (!target || typeof document === "undefined") return null;

  const { track, subject, chapter } = target;
  const isBasic = track.id === "basic";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-nav-modal-title"
      data-testid="chapter-navigate-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121824] shadow-2xl shadow-black/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <BookOpenCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3
                id="chapter-nav-modal-title"
                className="text-sm font-bold text-white"
              >
                단원 문제 페이지 이동 확인
              </h3>
              <p className="text-[10px] text-gray-400">
                선택한 단원의 문제 목록으로 이동합니다
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3.5">
          <p className="text-xs text-gray-200 leading-relaxed">
            단원 문제 페이지로 이동하시겠습니까?
          </p>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isBasic
                    ? "border-sky-500/35 bg-sky-500/15 text-sky-200"
                    : "border-orange-500/35 bg-orange-500/15 text-orange-200"
                }`}
              >
                {track.name}
              </span>
              <span className="text-[10px] text-gray-500">›</span>
              <span className="text-[11px] font-medium text-gray-300">
                {subject.name}
              </span>
              {chapter.grade != null && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                  중{chapter.grade}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="text-sm font-bold text-white leading-snug">
                {chapter.name}
              </div>
              <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-[11px] font-bold text-orange-300">
                총 {chapter.chapterProblemCount}개
              </span>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-black/20 flex items-center justify-end gap-2">
          <button
            type="button"
            data-testid="chapter-navigate-cancel"
            onClick={onCancel}
            className="px-4 py-1.5 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            data-testid="chapter-navigate-confirm"
            onClick={() => onConfirm(target)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-xs font-bold text-white shadow-lg shadow-orange-500/25 hover:from-orange-400 hover:to-amber-400 transition-all"
          >
            <span>확인</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
