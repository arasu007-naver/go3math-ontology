"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, Eye, EyeOff, Loader2, Play, X } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import {
  computePlayScriptProgress,
  getVisibleChunkSlots,
  PLAY_SCRIPT_DOCK_CONFIG,
  stepPlayScriptIndex,
  type ChunkContentKind,
  type DefaultPlayScriptDTO,
} from "@/lib/playScriptDock";

export type { DefaultPlayScriptDTO } from "@/lib/playScriptDock";

export interface DefaultPlayScriptDockProps {
  questionUnitId: number;
  title?: string;
  onClose: () => void;
  /** Optional explicit top offset (px). Defaults to measuring the top navbar bottom automatically. */
  topOffset?: number;
  /** Optional preloaded script payload (skips client fetch; useful for porting and tests). */
  initialScript?: DefaultPlayScriptDTO | null;
}

const BASE_CHUNK_CLASS = "text-xs break-words [&_p]:m-0 [&_div]:m-0";
const IMAGE_CHUNK_CLASS =
  "[&_img]:max-w-full [&_img]:!h-auto [&_img]:max-h-[38vh] [&_img]:object-contain [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_img]:mx-auto [&_img]:block";
const TABLE_CHUNK_CLASS =
  "overflow-x-auto [&_table]:border-collapse [&_table]:my-0.5 [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_td]:py-0.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5 [&_th]:py-0.5 [&_th]:bg-white/5";

function getChunkContentClass(kind: ChunkContentKind, clampLines: 2 | null): string {
  const parts = [BASE_CHUNK_CLASS];
  if (clampLines === 2) {
    parts.push("leading-snug line-clamp-2 overflow-hidden");
  } else if (kind === "multiline-math") {
    parts.push("leading-relaxed overflow-x-auto");
  } else if (kind === "image") {
    parts.push("leading-snug", IMAGE_CHUNK_CLASS);
  } else if (kind === "table") {
    parts.push("leading-snug", TABLE_CHUNK_CLASS);
  } else {
    parts.push("leading-snug");
  }
  return parts.join(" ");
}

function measureNavbarBottom(): number {
  if (typeof document === "undefined") return 0;
  const navbar =
    document.querySelector('[data-app-navbar="true"]') ??
    document.querySelector("body > header") ??
    document.querySelector("header");
  if (!navbar) return 0;
  return Math.max(0, Math.round(navbar.getBoundingClientRect().bottom));
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * 고정 폭 · 가변 높이 3청크(이전 / 현재 / 다음) 우측 Dock 스스로 풀이 플레이어.
 * - Dock top 은 항상 상단 navbar 아래에 밀착 배치
 * - 텍스트 청크는 최대 2줄 compact 표시, 여러 줄 수식·이미지·표는 내용에 맞게 높이 자동 확장
 * - 각 청크 블록에는 인덱스/역할 레이블 없이 청크 내용만 compact 하게 렌더링
 * - 핵심 상태·분류 로직은 `@/lib/playScriptDock` 으로 분리 (student-web / RN / tutor-web 이식 기준)
 */
function DefaultPlayScriptDockInner({
  questionUnitId,
  title,
  onClose,
  topOffset,
  initialScript,
}: DefaultPlayScriptDockProps) {
  const hasInitialScript = initialScript !== undefined;
  const [script, setScript] = useState<DefaultPlayScriptDTO | null>(
    initialScript ?? null
  );
  const [loading, setLoading] = useState(!hasInitialScript);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [maxReachedIndex, setMaxReachedIndex] = useState(0);
  // false = 3청크 가변 높이 집중 모드(미도달 다음 청크 블러), true = 전체 청크 선명 열람
  const [showAllMode, setShowAllMode] = useState(false);
  const [measuredTop, setMeasuredTop] = useState<number>(() =>
    topOffset != null ? topOffset : measureNavbarBottom()
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const lastWheelStepAtRef = useRef(0);
  const wheelDeltaAccRef = useRef(0);

  const dockTop = topOffset ?? measuredTop;

  // 상단 navbar 높이를 실시간 추적해 Dock top 이 항상 navbar 아래에 위치하도록 유지
  useIsomorphicLayoutEffect(() => {
    if (topOffset != null) return;
    const syncTop = () => setMeasuredTop(measureNavbarBottom());
    syncTop();

    const navbar =
      document.querySelector('[data-app-navbar="true"]') ??
      document.querySelector("body > header") ??
      document.querySelector("header");

    let observer: ResizeObserver | null = null;
    if (navbar && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(syncTop);
      observer.observe(navbar);
    }
    window.addEventListener("resize", syncTop);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncTop);
    };
  }, [topOffset]);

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
    if (hasInitialScript) return;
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
        if (!cancelled) {
          setError("네트워크 오류로 풀이 스크립트를 불러오지 못했습니다.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [questionUnitId, hasInitialScript]);

  const chunks = useMemo(() => script?.chunks ?? [], [script]);
  const total = chunks.length;

  const visibleSlots = useMemo(
    () => getVisibleChunkSlots(chunks, activeIndex, maxReachedIndex, showAllMode),
    [chunks, activeIndex, maxReachedIndex, showAllMode]
  );

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      setActiveIndex(clamped);
      setMaxReachedIndex((prev) => Math.max(prev, clamped));
    },
    [total]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (total === 0) return;
      setActiveIndex((prev) => {
        const next = stepPlayScriptIndex(prev, delta, total);
        setMaxReachedIndex((maxPrev) => Math.max(maxPrev, next));
        return next;
      });
    },
    [total]
  );

  // 전체 보기 모드에서는 현재 청크로 스크롤 정렬, 3청크 모드에서는 내부 스크롤 초기화
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || total === 0) return;

    if (showAllMode) {
      const el = itemRefs.current.get(activeIndex);
      if (!el) return;
      const targetTop = Math.max(
        0,
        el.offsetTop - container.clientHeight / 2 + el.offsetHeight / 2
      );
      if (typeof container.scrollTo === "function") {
        container.scrollTo({
          top: targetTop,
          behavior: "smooth",
        });
      } else {
        container.scrollTop = targetTop;
      }
    } else {
      container.scrollTop = 0;
    }
  }, [activeIndex, showAllMode, total]);

  // 3청크 모드에서 마우스 휠로 이전/다음 청크 이동 (내부 스크롤이 필요할 때는 우선 스크롤)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || showAllMode || total <= 1) return;

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      const hasVerticalOverflow =
        container.scrollHeight > container.clientHeight + 1;
      if (hasVerticalOverflow) {
        const atTop = container.scrollTop <= 2;
        const atBottom =
          container.scrollTop + container.clientHeight >=
          container.scrollHeight - 2;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
          return;
        }
      }

      e.preventDefault();
      const now = Date.now();
      if (now - lastWheelStepAtRef.current < PLAY_SCRIPT_DOCK_CONFIG.wheelCooldownMs) {
        return;
      }

      wheelDeltaAccRef.current += e.deltaY;
      if (Math.abs(wheelDeltaAccRef.current) >= PLAY_SCRIPT_DOCK_CONFIG.wheelThresholdPx) {
        const direction = wheelDeltaAccRef.current > 0 ? 1 : -1;
        wheelDeltaAccRef.current = 0;
        lastWheelStepAtRef.current = now;
        stepBy(direction);
      }
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, [showAllMode, total, stepBy]);

  // 키보드 ↑ / ↓ / Esc 지원 (입력 필드 포커스 시 방해하지 않음)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target != null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        onClose();
      } else if (!isEditable && e.key === "ArrowDown") {
        e.preventDefault();
        stepBy(1);
      } else if (!isEditable && e.key === "ArrowUp") {
        e.preventDefault();
        stepBy(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepBy, onClose]);

  const progressPct = computePlayScriptProgress(activeIndex, total);

  const dockNode = (
    <aside
      data-testid="default-play-script-dock"
      aria-label="단계별 스스로 풀이 Dock"
      style={{
        top: `${dockTop}px`,
        maxHeight: `calc(100vh - ${dockTop}px - ${PLAY_SCRIPT_DOCK_CONFIG.viewportBottomGapPx}px)`,
      }}
      className="fixed right-0 z-[70] w-full sm:w-1/3 sm:min-w-[340px] max-w-[560px] flex flex-col rounded-bl-2xl border-l border-b border-emerald-400/25 bg-[#0d1320]/95 backdrop-blur-md shadow-[-12px_12px_36px_rgba(0,0,0,0.6)] text-gray-100 overflow-hidden"
    >
      {/* 컴팩트 헤더 */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[#0a0f1a] shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Play className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <div className="truncate text-xs font-semibold text-gray-100">
            {title || `단계별 풀이 #${questionUnitId}`}
          </div>
          {total > 0 && (
            <span
              data-testid="play-script-progress-counter"
              className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono text-emerald-300 shrink-0"
            >
              {activeIndex + 1}/{total}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowAllMode((v) => !v)}
            title={
              showAllMode
                ? "3청크 컴팩트 모드로 돌아가기"
                : "해답 전체 선명하게 보기"
            }
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[10px] transition-colors ${
              showAllMode
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-white/15 bg-white/5 hover:bg-white/10 text-gray-300"
            }`}
          >
            {showAllMode ? (
              <Eye className="w-3 h-3" />
            ) : (
              <EyeOff className="w-3 h-3" />
            )}
            <span>{showAllMode ? "전체 보기" : "단계 잠금"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dock 닫기"
            className="p-1 rounded-md border border-white/10 bg-white/5 hover:bg-white/15 text-gray-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 얇은 진행 바 */}
      {total > 0 && (
        <div className="h-0.5 w-full bg-white/5 shrink-0">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* 가변 높이 본문: 좌측 3청크(이전/현재/다음) 영역 + 우측 컴팩트 ▲/▼ 레일 */}
      <div className="min-h-0 flex">
        {loading ? (
          <div className="flex-1 flex items-center justify-center gap-2 py-5 text-xs text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>풀이 스크립트를 불러오는 중...</span>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-1.5">
            <p className="text-xs text-amber-300 font-medium">{error}</p>
            <p className="text-[11px] text-gray-400">
              `default_play_script` 테이블에 해당 문항의 스크립트가 등록되어 있는지 확인해 주세요.
            </p>
          </div>
        ) : total === 0 ? (
          <div className="flex-1 flex items-center justify-center py-5 text-xs text-gray-400">
            표시할 풀이 어구가 없습니다.
          </div>
        ) : (
          <>
            <div
              ref={scrollRef}
              data-testid="play-script-slots-container"
              className="flex-1 min-w-0 min-h-0 overflow-y-auto px-2.5 py-2 space-y-1.5"
            >
              {visibleSlots.map((slot) => {
                const isCurrent = slot.role === "current";
                const contentClass = getChunkContentClass(
                  slot.kind,
                  slot.clampLines
                );

                return (
                  <div
                    key={slot.index}
                    ref={(el) => {
                      if (el) itemRefs.current.set(slot.index, el);
                      else itemRefs.current.delete(slot.index);
                    }}
                    role="button"
                    tabIndex={0}
                    data-testid={`play-script-chunk-${slot.index}`}
                    data-slot-role={slot.role}
                    data-chunk-kind={slot.kind}
                    data-clamped={slot.clampLines ? "true" : "false"}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToIndex(slot.index)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        goToIndex(slot.index);
                      }
                    }}
                    className={`rounded-lg border transition-[border-color,background-color,opacity] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                      isCurrent
                        ? "border-emerald-400/75 border-l-[3px] border-l-emerald-400 bg-emerald-500/15 px-2.5 py-2 text-white shadow-sm shadow-emerald-950/40"
                        : showAllMode
                          ? "border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-gray-200 opacity-90 hover:opacity-100 hover:border-white/25"
                          : "border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-gray-300 opacity-65 hover:opacity-95 hover:border-white/25"
                    }`}
                  >
                    <div
                      className={
                        slot.isBlurred
                          ? "blur-[4px] select-none pointer-events-none"
                          : undefined
                      }
                    >
                      <MathView
                        text={slot.displayHtml}
                        html
                        className={contentClass}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 우측 테두리 컴팩트 ▲ / ▼ 컨트롤 레일 */}
            <div className="w-10 shrink-0 border-l border-white/10 bg-[#0a0f1a] flex flex-col items-center justify-center gap-1.5 py-1.5">
              <button
                type="button"
                aria-label="이전 어구"
                title="이전 어구 (↑)"
                disabled={activeIndex <= 0}
                onClick={() => stepBy(-1)}
                className="w-7 h-7 rounded-md border border-white/15 bg-white/5 hover:bg-emerald-500/25 hover:border-emerald-400/50 disabled:opacity-25 disabled:pointer-events-none flex items-center justify-center text-gray-100 transition-colors"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                aria-label="다음 어구"
                title="다음 어구 (↓)"
                disabled={activeIndex >= total - 1}
                onClick={() => stepBy(1)}
                className="w-7 h-7 rounded-md border border-emerald-400/45 bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-25 disabled:pointer-events-none flex items-center justify-center text-emerald-200 transition-colors"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );

  if (typeof document === "undefined") return null;
  return createPortal(dockNode, document.body);
}

export default function DefaultPlayScriptDock(props: DefaultPlayScriptDockProps) {
  return <DefaultPlayScriptDockInner key={props.questionUnitId} {...props} />;
}
