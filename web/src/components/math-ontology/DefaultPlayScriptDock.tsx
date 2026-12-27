"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, Eye, EyeOff, Loader2, Play, X } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";

export interface DefaultPlayScriptDTO {
  questionUnitId: number;
  chunkCount: number;
  chunks: string[];
  source: string;
  model: string | null;
  jevIntroSplit: string | null;
  jevBreathRhythm: string | null;
  updatedAt: string | null;
}

export interface DefaultPlayScriptDockProps {
  questionUnitId: number;
  title?: string;
  onClose: () => void;
}

const CHUNK_HTML_CLASS =
  "break-words leading-relaxed [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:my-1.5 [&_table]:border-collapse [&_table]:my-1.5 [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_td]:py-0.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5 [&_th]:py-0.5";

/**
 * 화면 width × 1/3 우측 Dock 형태의 호흡 단위 스스로 풀이 플레이어.
 * - createPortal(document.body)로 .glass(backdrop-filter) stacking context 탈출
 * - 3슬롯 중앙 포커스(이전 / 현재 / 다음) + 우측 테두리 ▲/▼ 이동 버튼
 * - 자유 스크롤 + '전체 보기' 토글로 해답 전체 열람 지원
 */
function DefaultPlayScriptDockInner({
  questionUnitId,
  title,
  onClose,
}: DefaultPlayScriptDockProps) {
  const [script, setScript] = useState<DefaultPlayScriptDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [maxReachedIndex, setMaxReachedIndex] = useState(0);
  // false = 단계별 3슬롯 집중(미도달 어구 블러), true = 해답 전체 선명 열람
  const [showAllMode, setShowAllMode] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const programmaticScrollRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 다른 문제 카드에서 Dock 을 열면 기존 Dock 을 자동으로 닫아 겹침 방지
  useEffect(() => {
    const eventName = "default-play-script-dock:open";
    window.dispatchEvent(new CustomEvent(eventName, { detail: questionUnitId }));
    const onOtherOpen = (e: Event) => {
      const otherId = (e as CustomEvent<number>).detail;
      if (otherId !== questionUnitId) onClose();
    };
    window.addEventListener(eventName, onOtherOpen);
    return () => window.removeEventListener(eventName, onOtherOpen);
  }, [questionUnitId, onClose]);

  useEffect(() => {
    let cancelled = false;

    api(`/api/default-play-script/${questionUnitId}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          script?: DefaultPlayScriptDTO | null;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.script) {
          setError(data.error || "기본 풀이 스크립트를 불러오지 못했습니다.");
        } else {
          setScript(data.script);
        }
      })
      .catch(() => {
        if (!cancelled) setError("네트워크 오류로 풀이 스크립트를 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [questionUnitId]);

  const chunks = script?.chunks ?? [];
  const total = chunks.length;

  /**
   * 배경 페이지를 건드리지 않고 Dock 내부 스크롤 컨테이너만 정확히 중앙 정렬한다.
   */
  const scrollItemToCenter = useCallback((idx: number, behavior: ScrollBehavior = "smooth") => {
    const container = scrollRef.current;
    const el = itemRefs.current[idx];
    if (!container || !el) return;

    const targetTop = el.offsetTop - container.clientHeight / 2 + el.offsetHeight / 2;
    programmaticScrollRef.current = true;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior,
    });
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => {
      programmaticScrollRef.current = false;
    }, behavior === "instant" ? 60 : 380);
  }, []);

  // 스크립트 로드 직후 첫 번째 청크(index 0)를 Dock 정중앙에 즉시 배치
  useEffect(() => {
    if (!loading && total > 0) {
      const raf = requestAnimationFrame(() => {
        scrollItemToCenter(0, "instant");
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [loading, total, scrollItemToCenter]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      setActiveIndex(clamped);
      setMaxReachedIndex((prev) => Math.max(prev, clamped));
      scrollItemToCenter(clamped, "smooth");
    },
    [total, scrollItemToCenter]
  );

  // 키보드 ↑ / ↓ / Esc 지원
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        goToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goToIndex(activeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goToIndex, onClose]);

  // 자유 스크롤 시 Dock 세로 중앙선에 가장 가까운 청크를 activeIndex 로 동기화
  const handleScroll = useCallback(() => {
    if (programmaticScrollRef.current) return;
    const container = scrollRef.current;
    if (!container || total === 0) return;

    const centerY = container.scrollTop + container.clientHeight / 2;

    let closestIdx = activeIndex;
    let closestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < total; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const itemCenterY = el.offsetTop + el.offsetHeight / 2;
      const dist = Math.abs(itemCenterY - centerY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
      setMaxReachedIndex((prev) => Math.max(prev, closestIdx));
    }
  }, [activeIndex, total]);

  const dockNode = (
    <aside
      data-testid="default-play-script-dock"
      aria-label="단계별 스스로 풀이 Dock"
      className="fixed top-0 right-0 z-[100] h-screen w-full sm:w-1/3 sm:min-w-[340px] max-w-[560px] flex flex-col border-l border-emerald-400/25 bg-[#0d1320] shadow-[-12px_0_40px_rgba(0,0,0,0.65)] text-gray-100"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#0a0f1a] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Play className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="truncate text-sm font-semibold text-gray-100">
            {title || `단계별 풀이 #${questionUnitId}`}
          </div>
          {total > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-mono text-emerald-300 shrink-0">
              {activeIndex + 1} / {total}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAllMode((v) => !v)}
            title={showAllMode ? "3단계 집중 모드(미도달 어구 잠금)" : "해답 전체 선명하게 보기"}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] transition-colors ${
              showAllMode
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-white/15 bg-white/5 hover:bg-white/10 text-gray-300"
            }`}
          >
            {showAllMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showAllMode ? "전체 보기" : "단계 잠금"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dock 닫기"
            className="p-1.5 rounded-md border border-white/10 bg-white/5 hover:bg-white/15 text-gray-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 진행 바 */}
      {total > 0 && (
        <div className="h-1 w-full bg-white/5 shrink-0">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-200"
            style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
          />
        </div>
      )}

      {/* 본문: 좌측 스크롤 리스트(3슬롯 뷰포트 + 전체 스크롤 열람) + 우측 테두리 ▲/▼ 컨트롤 레일 */}
      <div className="flex-1 min-h-0 flex">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-xs text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
            <span>풀이 스크립트를 불러오는 중...</span>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
            <p className="text-sm text-amber-300 font-medium">{error}</p>
            <p className="text-xs text-gray-400">
              `default_play_script` 테이블에 해당 문항의 스크립트가 등록되어 있는지 확인해 주세요.
            </p>
          </div>
        ) : total === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-gray-400">
            표시할 풀이 어구가 없습니다.
          </div>
        ) : (
          <>
            {/* 스크롤 영역: 전체 청크를 스크롤로 열람 가능 + 기본 뷰포트는 3개(이전/현재/다음)가 깔끔히 들어오도록 구성 */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="relative flex-1 min-w-0 overflow-y-auto px-3.5 snap-y snap-proximity"
            >
              {/* 상단 여백: 맨 처음 어구(0번)도 정중앙에 위치 */}
              <div className="h-[28vh] flex items-end justify-center pb-3 pointer-events-none select-none">
                {activeIndex === 0 && (
                  <span className="text-[11px] text-gray-500">첫 번째 호흡입니다</span>
                )}
              </div>

              <div className="space-y-3.5">
                {chunks.map((chunk, idx) => {
                  const diff = idx - activeIndex;
                  const isCurrent = diff === 0;
                  const isInThreeWindow = Math.abs(diff) <= 1;
                  const isBlurred = !showAllMode && idx > maxReachedIndex;

                  return (
                    <div
                      key={idx}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      onClick={() => goToIndex(idx)}
                      className={`snap-center rounded-xl border p-4 min-h-[22vh] flex flex-col justify-center transition-all duration-200 cursor-pointer ${
                        isCurrent
                          ? "border-emerald-400/75 bg-emerald-500/15 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/30 opacity-100"
                          : showAllMode
                            ? "border-white/15 bg-white/[0.05] opacity-90 hover:border-white/30"
                            : isInThreeWindow
                              ? "border-white/10 bg-white/[0.04] opacity-55 hover:opacity-85"
                              : "border-white/5 bg-white/[0.02] opacity-20 hover:opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isCurrent
                                ? "bg-emerald-500/30 text-emerald-100 font-bold"
                                : "bg-white/10 text-gray-400"
                            }`}
                          >
                            {idx + 1} / {total}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-semibold text-emerald-300">
                              현재 호흡
                            </span>
                          )}
                          {diff === -1 && (
                            <span className="text-[10px] text-gray-400">이전</span>
                          )}
                          {diff === 1 && (
                            <span className="text-[10px] text-gray-400">다음</span>
                          )}
                        </div>
                        {isBlurred && (
                          <span className="text-[10px] text-emerald-300/80">
                            탭·▼·스크롤로 공개
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-sm transition-all duration-200 ${
                          isCurrent ? "text-white" : "text-gray-200"
                        } ${isBlurred ? "blur-sm select-none pointer-events-none" : ""}`}
                      >
                        <MathView text={chunk} html className={CHUNK_HTML_CLASS} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 하단 여백: 맨 마지막 어구도 정중앙에 위치 */}
              <div className="h-[28vh] flex items-start justify-center pt-3 pointer-events-none select-none">
                {activeIndex === total - 1 && (
                  <span className="text-[11px] text-emerald-400/70">풀이의 마지막 호흡입니다</span>
                )}
              </div>
            </div>

            {/* Dock 오른쪽 테두리 전용 ▲ / ▼ 컨트롤 레일 (스크롤바·본문과 겹치지 않음) */}
            <div className="w-11 shrink-0 border-l border-white/10 bg-[#0a0f1a] flex flex-col items-center justify-center gap-3 py-4">
              <button
                type="button"
                aria-label="이전 어구"
                title="이전 어구 (↑)"
                disabled={activeIndex <= 0}
                onClick={() => goToIndex(activeIndex - 1)}
                className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 hover:bg-emerald-500/25 hover:border-emerald-400/50 disabled:opacity-25 disabled:pointer-events-none flex items-center justify-center text-gray-100 transition-colors"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <span className="text-[10px] font-mono text-gray-400 select-none">
                {activeIndex + 1}/{total}
              </span>

              <button
                type="button"
                aria-label="다음 어구"
                title="다음 어구 (↓)"
                disabled={activeIndex >= total - 1}
                onClick={() => goToIndex(activeIndex + 1)}
                className="w-8 h-8 rounded-lg border border-emerald-400/45 bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-25 disabled:pointer-events-none flex items-center justify-center text-emerald-200 transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* 하단 안내 바 */}
      {script && (
        <div className="px-4 py-2 border-t border-white/10 bg-[#0a0f1a] text-[11px] text-gray-400 flex items-center justify-between shrink-0">
          <span>▲/▼ · 키보드 ↑/↓ 이동 · 스크롤로 전체 조회</span>
          <span className="font-mono text-[10px] text-gray-500">
            {script.source}
          </span>
        </div>
      )}
    </aside>
  );

  if (typeof document === "undefined") return null;
  return createPortal(dockNode, document.body);
}

export default function DefaultPlayScriptDock(props: DefaultPlayScriptDockProps) {
  return <DefaultPlayScriptDockInner key={props.questionUnitId} {...props} />;
}
