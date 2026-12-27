"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
 * - 세로 3슬롯 중앙 포커스(위: 이전 어구 / 가운데: 현재 어구 / 아래: 다음 어구)
 * - 미도달 다음 어구 블러(스포일러 방지) 토글
 * - 우측 ▲/▼ 화살표 이동 + 자유 스크롤 중앙 스냅 + 키보드 ↑/↓ 지원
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
  const [blurUnreached, setBlurUnreached] = useState(true);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const programmaticScrollRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      setActiveIndex(clamped);
      setMaxReachedIndex((prev) => Math.max(prev, clamped));

      const targetEl = itemRefs.current[clamped];
      if (targetEl) {
        programmaticScrollRef.current = true;
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(() => {
          programmaticScrollRef.current = false;
        }, 380);
      }
    },
    [total]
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

  // 스크롤 시 Dock 세로 중앙선에 가장 가까운 청크를 activeIndex 로 동기화
  const handleScroll = useCallback(() => {
    if (programmaticScrollRef.current) return;
    const container = scrollRef.current;
    if (!container || total === 0) return;

    const rect = container.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;

    let closestIdx = activeIndex;
    let closestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < total; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const itemCenterY = r.top + r.height / 2;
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

  return (
    <aside
      data-testid="default-play-script-dock"
      aria-label="단계별 스스로 풀이 Dock"
      className="fixed top-0 right-0 z-50 h-screen w-full sm:w-1/3 sm:min-w-[320px] max-w-[540px] flex flex-col border-l border-white/15 bg-[#0e1420]/95 backdrop-blur-xl shadow-2xl text-gray-100"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 shrink-0">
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
            onClick={() => setBlurUnreached((v) => !v)}
            title={blurUnreached ? "다음 어구 블러 해제" : "다음 어구 블러(스포일러 방지)"}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] text-gray-300 transition-colors"
          >
            {blurUnreached ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blurUnreached ? "잠금" : "공개"}</span>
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

      {/* 본문: 스크롤 3슬롯 중앙 포커스 영역 + 우측 ▲/▼ 컨트롤 */}
      <div className="relative flex-1 min-h-0 flex">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-xs text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
            <span>풀이 스크립트를 불러오는 중...</span>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
            <p className="text-sm text-amber-300 font-medium">{error}</p>
            <p className="text-xs text-gray-400">
              `npm run chunk:solutions` 로 해당 문항을 `default_play_script` 에 생성하면 단계별 풀이를 사용할 수 있습니다.
            </p>
          </div>
        ) : total === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-gray-400">
            표시할 풀이 어구가 없습니다.
          </div>
        ) : (
          <>
            {/* 중앙 스냅 스크롤 리스트 (상·하 35% 여백으로 맨 처음/끝 어구도 자연스럽게 중앙 정렬) */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-3.5 pr-12 snap-y snap-mandatory scroll-smooth"
              style={{ paddingTop: "32vh", paddingBottom: "32vh" }}
            >
              <div className="space-y-4">
                {chunks.map((chunk, idx) => {
                  const isCurrent = idx === activeIndex;
                  const isImmediateNeighbor = Math.abs(idx - activeIndex) === 1;
                  const isBlurred = blurUnreached && idx > maxReachedIndex;

                  return (
                    <div
                      key={idx}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      onClick={() => goToIndex(idx)}
                      className={`snap-center rounded-xl border p-3.5 transition-all duration-200 cursor-pointer ${
                        isCurrent
                          ? "border-emerald-400/70 bg-emerald-500/12 shadow-lg shadow-emerald-950/40 opacity-100 scale-[1.01]"
                          : isImmediateNeighbor
                            ? "border-white/10 bg-white/[0.04] opacity-55 hover:opacity-80"
                            : "border-white/5 bg-white/[0.02] opacity-25 hover:opacity-55"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            isCurrent
                              ? "bg-emerald-500/25 text-emerald-200 font-bold"
                              : "bg-white/10 text-gray-400"
                          }`}
                        >
                          {idx + 1} / {total}
                        </span>
                        {isBlurred && (
                          <span className="text-[10px] text-gray-400">
                            탭 또는 ▼ 로 확인
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-sm transition-all duration-200 ${
                          isCurrent ? "text-gray-100" : "text-gray-300"
                        } ${isBlurred ? "blur-sm select-none pointer-events-none" : ""}`}
                      >
                        <MathView text={chunk} html className={CHUNK_HTML_CLASS} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dock 오른쪽 위/아래 화살표 컨트롤 */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-2">
              <button
                type="button"
                aria-label="이전 어구"
                disabled={activeIndex <= 0}
                onClick={() => goToIndex(activeIndex - 1)}
                className="w-9 h-9 rounded-full border border-white/15 bg-[#151d2e]/90 hover:bg-emerald-500/25 hover:border-emerald-400/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center text-gray-100 shadow-md transition-colors"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="다음 어구"
                disabled={activeIndex >= total - 1}
                onClick={() => goToIndex(activeIndex + 1)}
                className="w-9 h-9 rounded-full border border-emerald-400/40 bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center text-emerald-200 shadow-md transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* 하단 상태 정보 */}
      {script && (
        <div className="px-4 py-2 border-t border-white/10 text-[11px] text-gray-400 flex items-center justify-between shrink-0">
          <span>↑/↓ 화살표 또는 스크롤로 이동</span>
          <span className="font-mono text-[10px] text-gray-500">
            {script.source}
            {script.jevIntroSplit ? ` · JEV:${script.jevIntroSplit}/${script.jevBreathRhythm ?? "-"}` : ""}
          </span>
        </div>
      )}
    </aside>
  );
}

export default function DefaultPlayScriptDock(props: DefaultPlayScriptDockProps) {
  return <DefaultPlayScriptDockInner key={props.questionUnitId} {...props} />;
}
