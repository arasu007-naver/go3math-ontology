"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import type {
  OntologyChapterDTO,
  OntologyConceptDTO,
  OntologySubjectDTO,
  OntologyTrackDTO,
  OntologyTrackId,
  OntologyTreeResponse,
} from "@/lib/mathOntology";
import {
  CHART_HEIGHT,
  MAX_SCALE,
  MIN_SCALE,
  clampScale,
  computeFitTransform,
  computeFocusTransform,
  computeRadialLayout,
  getRadialLabelPlacement,
  zoomAtPoint,
  type RadialLayoutResult,
  type RadialPositionedNode,
  type RadialTreeNode,
  type ViewportTransform,
} from "@/lib/radialLayout";

export type ChartNodePayload =
  | { kind: "root" }
  | { kind: "track"; track: OntologyTrackDTO }
  | { kind: "subject"; track: OntologyTrackDTO; subject: OntologySubjectDTO }
  | {
      kind: "chapter";
      track: OntologyTrackDTO;
      subject: OntologySubjectDTO;
      chapter: OntologyChapterDTO;
    }
  | {
      kind: "chapter_problems";
      track: OntologyTrackDTO;
      subject: OntologySubjectDTO;
      chapter: OntologyChapterDTO;
    }
  | {
      kind: "concept";
      track: OntologyTrackDTO;
      subject: OntologySubjectDTO;
      chapter: OntologyChapterDTO;
      concept: OntologyConceptDTO;
    };

export type ConceptFixStatus = {
  busy?: boolean;
  ok?: boolean;
  err?: boolean;
  msg?: string;
};

export interface RadialOntologyChartProps {
  tree: OntologyTreeResponse;
  expandedIds: Set<string>;
  loadingIds: Set<string>;
  chapterConceptsMap: Record<string, OntologyConceptDTO[]>;
  conceptFixStates: Record<number, ConceptFixStatus>;
  selectedNodeId: string | null;
  focusTargetId: string | null;
  focusToken: number;
  onToggleTrack: (track: OntologyTrackDTO) => void;
  onToggleSubject: (subject: OntologySubjectDTO, track: OntologyTrackDTO) => void;
  onToggleChapter: (
    chapter: OntologyChapterDTO,
    subject: OntologySubjectDTO,
    track: OntologyTrackDTO
  ) => void;
  onOpenConceptCard: (
    concept: OntologyConceptDTO,
    chapter: OntologyChapterDTO,
    subject: OntologySubjectDTO,
    track: OntologyTrackDTO
  ) => void;
  onRequestConceptFix: (concept: OntologyConceptDTO) => void;
  onOpenQuestionDock: (concept: OntologyConceptDTO) => void;
  onClickChapterProblems: (
    chapter: OntologyChapterDTO,
    subject: OntologySubjectDTO,
    track: OntologyTrackDTO
  ) => void;
  onResetExpansion: () => void;
}

function truncateLabel(text: string, maxLen: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

function getTrackIdOfPayload(payload: ChartNodePayload): OntologyTrackId | null {
  if (payload.kind === "root") return null;
  return payload.track.id;
}

interface RadialGraphSceneProps {
  layout: RadialLayoutResult<ChartNodePayload>;
  nodeById: Map<string, RadialPositionedNode<ChartNodePayload>>;
  expandedIds: Set<string>;
  loadingIds: Set<string>;
  selectedNodeId: string | null;
  conceptFixStates: Record<number, ConceptFixStatus>;
  onNodeClick: (e: React.MouseEvent, node: RadialPositionedNode<ChartNodePayload>) => void;
  onOpenConceptCard: RadialOntologyChartProps["onOpenConceptCard"];
  onRequestConceptFix: RadialOntologyChartProps["onRequestConceptFix"];
  onOpenQuestionDock: RadialOntologyChartProps["onOpenQuestionDock"];
}

// Memoized SVG graph content: pan, zoom, and pointer hover NEVER trigger React re-renders here.
const RadialGraphScene = memo(function RadialGraphScene({
  layout,
  nodeById,
  expandedIds,
  loadingIds,
  selectedNodeId,
  conceptFixStates,
  onNodeClick,
  onOpenConceptCard,
  onRequestConceptFix,
  onOpenQuestionDock,
}: RadialGraphSceneProps) {
  const highlightedIds = useMemo(() => {
    const set = new Set<string>();
    let cur = selectedNodeId ? nodeById.get(selectedNodeId) : undefined;
    while (cur) {
      set.add(cur.id);
      cur = cur.parentId ? nodeById.get(cur.parentId) : undefined;
    }
    return set;
  }, [selectedNodeId, nodeById]);

  return (
    <>
      {/* Concentric Depth Guide Rings */}
      <g className="pointer-events-none">
        {layout.depthRadii.slice(1).map((r, idx) => (
          <circle
            key={`ring-${idx + 1}`}
            cx={0}
            cy={0}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.055)"
            strokeWidth={1}
            strokeDasharray="4 6"
          />
        ))}
      </g>

      {/* Curved Radial Links */}
      <g className="pointer-events-none">
        {layout.links.map((link) => {
          const targetNode = nodeById.get(link.targetId);
          const trackId = targetNode ? getTrackIdOfPayload(targetNode.data) : null;
          const isHighlighted =
            highlightedIds.has(link.sourceId) && highlightedIds.has(link.targetId);
          const isChapterProblemLink = targetNode?.kind === "chapter_problems";

          let stroke = "rgba(148,163,184,0.28)";
          if (isChapterProblemLink) {
            stroke = isHighlighted
              ? "rgba(251,191,36,0.95)"
              : "rgba(249,115,22,0.55)";
          } else if (trackId === "basic") {
            stroke = isHighlighted
              ? "rgba(56,189,248,0.92)"
              : "rgba(56,189,248,0.32)";
          } else if (trackId === "high") {
            stroke = isHighlighted
              ? "rgba(251,146,60,0.92)"
              : "rgba(251,146,60,0.32)";
          }

          return (
            <path
              key={link.id}
              d={link.path}
              fill="none"
              stroke={stroke}
              strokeWidth={isHighlighted ? 2.4 : link.targetDepth <= 2 ? 1.8 : 1.25}
              strokeDasharray={isChapterProblemLink ? "5 3" : undefined}
            />
          );
        })}
      </g>

      {/* Radial Nodes */}
      <g>
        {layout.nodes.map((node) => {
          const payload = node.data;
          const isSelected = selectedNodeId === node.id;
          const isExpanded = expandedIds.has(node.id);
          const isLoading = loadingIds.has(node.id);
          const trackId = getTrackIdOfPayload(payload);
          const isBasic = trackId === "basic";

          // DEPTH 0: ROOT ("Go3 Math") — translucent aura circle instead of expensive feGaussianBlur
          if (payload.kind === "root") {
            return (
              <g
                key={node.id}
                data-testid="radial-node-root"
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => onNodeClick(e, node)}
                className="cursor-pointer hover:brightness-110"
              >
                <circle r={66} fill="url(#go3-root-aura)" />
                <circle r={50} fill="rgba(249,115,22,0.18)" />
                <circle
                  r={44}
                  fill="url(#go3-root-grad)"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth={2}
                />
                <text
                  textAnchor="middle"
                  y={-3}
                  fill="#ffffff"
                  fontSize={14}
                  fontWeight={800}
                  letterSpacing="-0.02em"
                >
                  Go3 Math
                </text>
                <text
                  textAnchor="middle"
                  y={14}
                  fill="rgba(255,255,255,0.85)"
                  fontSize={9.5}
                  fontWeight={600}
                >
                  ONTOLOGY
                </text>
              </g>
            );
          }

          // DEPTH 1: TRACKS ("기본 과정" / "고등학교 과정")
          if (payload.kind === "track") {
            const pillW = isBasic ? 132 : 146;
            const pillH = 44;
            const borderColor = isBasic
              ? isExpanded
                ? "#38bdf8"
                : "rgba(56,189,248,0.55)"
              : isExpanded
              ? "#fb923c"
              : "rgba(249,115,22,0.55)";

            return (
              <g
                key={node.id}
                data-testid={`radial-node-track-${payload.track.id}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => onNodeClick(e, node)}
                className="cursor-pointer hover:brightness-115"
              >
                <rect
                  x={-pillW / 2}
                  y={-pillH / 2}
                  width={pillW}
                  height={pillH}
                  rx={22}
                  fill="#0f172a"
                  stroke={borderColor}
                  strokeWidth={isExpanded ? 2.2 : 1.6}
                />
                <rect
                  x={-pillW / 2}
                  y={-pillH / 2}
                  width={pillW}
                  height={pillH}
                  rx={22}
                  fill={isBasic ? "url(#go3-basic-pill)" : "url(#go3-high-pill)"}
                />
                <text
                  textAnchor="middle"
                  y={-2}
                  fill="#ffffff"
                  fontSize={13}
                  fontWeight={800}
                >
                  {payload.track.name}
                </text>
                <text
                  textAnchor="middle"
                  y={13}
                  fill={isBasic ? "#7dd3fc" : "#fdba74"}
                  fontSize={9.5}
                  fontWeight={600}
                >
                  {payload.track.subjects.length}과목 · {isExpanded ? "접기 −" : "펼치기 +"}
                </text>
              </g>
            );
          }

          // DEPTH 2: SUBJECTS
          if (payload.kind === "subject") {
            const r = isExpanded ? 10 : 8.5;
            const placement = getRadialLabelPlacement(node.angle, node.depth, r);
            const fill = isBasic ? "#0ea5e9" : "#f59e0b";
            const stroke = isBasic ? "#bae6fd" : "#fde68a";

            return (
              <g
                key={node.id}
                data-testid={`radial-node-subject-${payload.subject.id}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => onNodeClick(e, node)}
                className="cursor-pointer hover:brightness-125"
              >
                {isExpanded && (
                  <circle
                    r={r + 5}
                    fill={isBasic ? "rgba(56,189,248,0.2)" : "rgba(251,191,36,0.2)"}
                  />
                )}
                <circle
                  r={r}
                  fill={isExpanded ? fill : "#0f172a"}
                  stroke={stroke}
                  strokeWidth={2.2}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isExpanded ? "#0b0f19" : stroke}
                  fontSize={10}
                  fontWeight={800}
                >
                  {isExpanded ? "−" : "+"}
                </text>
                <g transform={`rotate(${placement.rotationDeg})`}>
                  <text
                    x={placement.offsetX}
                    dy="0.34em"
                    textAnchor={placement.textAnchor}
                    fill={isExpanded ? "#ffffff" : "#e5e7eb"}
                    fontSize={12.5}
                    fontWeight={700}
                  >
                    {payload.subject.name}
                    <tspan
                      dx={5}
                      fill={isBasic ? "#7dd3fc" : "#fcd34d"}
                      fontSize={10}
                      fontWeight={600}
                    >
                      ({payload.subject.chapterCount})
                    </tspan>
                  </text>
                </g>
              </g>
            );
          }

          // DEPTH 3: CHAPTERS
          if (payload.kind === "chapter") {
            const r = isExpanded ? 8.5 : 7;
            const placement = getRadialLabelPlacement(node.angle, node.depth, r);
            const accent = isBasic ? "#10b981" : "#f97316";
            const lightAccent = isBasic ? "#6ee7b7" : "#fdba74";
            const shortLabel = truncateLabel(node.label, 24);

            return (
              <g
                key={node.id}
                data-testid={`radial-node-chapter-${payload.chapter.unitId}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => onNodeClick(e, node)}
                className="cursor-pointer hover:brightness-125"
              >
                {isLoading && (
                  <circle
                    r={r + 7}
                    fill="none"
                    stroke={lightAccent}
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 0 0"
                      to="360 0 0"
                      dur="1s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
                {isExpanded && !isLoading && (
                  <circle
                    r={r + 4.5}
                    fill={isBasic ? "rgba(16,185,129,0.22)" : "rgba(249,115,22,0.22)"}
                  />
                )}
                <circle
                  r={r}
                  fill={isExpanded ? accent : "#111827"}
                  stroke={lightAccent}
                  strokeWidth={2}
                />
                <g transform={`rotate(${placement.rotationDeg})`}>
                  <text
                    x={placement.offsetX}
                    dy="0.34em"
                    textAnchor={placement.textAnchor}
                    fill={isExpanded ? "#ffffff" : "#d1d5db"}
                    fontSize={11.5}
                    fontWeight={600}
                  >
                    {shortLabel}
                    <tspan dx={5} fill={lightAccent} fontSize={9.5} fontWeight={600}>
                      {isLoading
                        ? "로딩…"
                        : `개념 ${payload.chapter.conceptCount} · 문제 ${payload.chapter.chapterProblemCount}`}
                    </tspan>
                  </text>
                </g>
              </g>
            );
          }

          // DEPTH 4A: CHAPTER PROBLEMS ("단원문제 N개") — lightweight aura halo (no SVG blur filter)
          if (payload.kind === "chapter_problems") {
            const r = 9;
            const placement = getRadialLabelPlacement(node.angle, node.depth, r);

            return (
              <g
                key={node.id}
                data-testid={`radial-node-chapter-problems-${payload.chapter.unitId}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => onNodeClick(e, node)}
                className="cursor-pointer hover:brightness-125"
              >
                <circle r={14} fill="rgba(249,115,22,0.24)" />
                <polygon
                  points="0,-9 9,0 0,9 -9,0"
                  fill="url(#go3-chprob-pill)"
                  stroke="#fef3c7"
                  strokeWidth={1.6}
                />
                <g transform={`rotate(${placement.rotationDeg})`}>
                  <text
                    x={placement.offsetX}
                    dy="0.34em"
                    textAnchor={placement.textAnchor}
                    fill="#fbbf24"
                    fontSize={11.5}
                    fontWeight={800}
                  >
                    ★ 단원문제 {payload.chapter.chapterProblemCount}개
                    <tspan dx={4} fill="#fdba74" fontSize={9.5} fontWeight={600}>
                      ↗
                    </tspan>
                  </text>
                </g>
              </g>
            );
          }

          // DEPTH 4B: CONCEPTS (Leaf) — Rounded Card
          const onRight = Math.cos(node.angle) >= -0.0001;
          const cardW = 216;
          const cardH = 60;
          const cardX = onRight ? 12 : -12 - cardW;
          const cardY = -cardH / 2;
          const dotR = isSelected ? 6 : 5;
          const dotFill = isBasic ? "#22d3ee" : "#a78bfa";
          const dotRing = isBasic ? "#a5f3fc" : "#ddd6fe";
          const cardBorder = isSelected
            ? "#fbbf24"
            : isBasic
            ? "rgba(56,189,248,0.45)"
            : "rgba(167,139,250,0.45)";
          const shortTitle = truncateLabel(payload.concept.title, 15);
          const fixState = conceptFixStates[payload.concept.id];
          const canFix = payload.concept.sourceId > 0;
          const fixLabel = fixState?.busy
            ? "전송중…"
            : fixState?.ok
            ? "요청됨 ✓"
            : "수정요청";
          const fixBtnW = 54;
          const exBtnW = 46;
          const btnH = 20;
          const btnY = cardY + 34;
          const fixBtnX = cardX + 10;
          const exBtnX = fixBtnX + fixBtnW + 6;

          return (
            <g
              key={node.id}
              data-testid={`radial-node-concept-${payload.concept.id}`}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={(e) => onNodeClick(e, node)}
              className="cursor-pointer group/card"
            >
              {/* Connector line from ring point to card */}
              <line
                x1={0}
                y1={0}
                x2={onRight ? cardX : cardX + cardW}
                y2={0}
                stroke={cardBorder}
                strokeWidth={1.4}
              />
              <circle
                r={dotR}
                fill={isSelected ? dotFill : "#121824"}
                stroke={dotRing}
                strokeWidth={1.8}
              />

              {/* Rounded Concept Card */}
              <rect
                x={cardX}
                y={cardY}
                width={cardW}
                height={cardH}
                rx={10}
                ry={10}
                fill={isSelected ? "#182133" : "#121824"}
                stroke={cardBorder}
                strokeWidth={isSelected ? 1.8 : 1.2}
                className="group-hover/card:fill-[#182133]"
              />

              {/* Top Clickable Title Area: Bold Concept Title + Example Count Pill */}
              <g
                role="button"
                tabIndex={0}
                data-testid={`concept-card-title-${payload.concept.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenConceptCard(
                    payload.concept,
                    payload.chapter,
                    payload.subject,
                    payload.track
                  );
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenConceptCard(
                      payload.concept,
                      payload.chapter,
                      payload.subject,
                      payload.track
                    );
                  }
                }}
                className="cursor-pointer group"
              >
                <title>클릭하여 왼쪽에 개념 카드 열기</title>
                <rect
                  x={cardX + 2}
                  y={cardY + 2}
                  width={cardW - 4}
                  height={26}
                  rx={8}
                  ry={8}
                  className="fill-transparent group-hover:fill-white/10"
                />
                <text
                  x={cardX + 10}
                  y={cardY + 20}
                  fill="#f9fafb"
                  fontSize={11.5}
                  fontWeight={700}
                >
                  {shortTitle}
                </text>
                <g transform={`translate(${cardX + cardW - 50}, ${cardY + 8})`}>
                  <rect
                    width={42}
                    height={16}
                    rx={8}
                    fill={
                      isBasic
                        ? "rgba(56,189,248,0.16)"
                        : "rgba(167,139,250,0.18)"
                    }
                    stroke={
                      isBasic
                        ? "rgba(56,189,248,0.4)"
                        : "rgba(167,139,250,0.42)"
                    }
                    strokeWidth={0.8}
                  />
                  <text
                    x={21}
                    y={11}
                    textAnchor="middle"
                    fill={isBasic ? "#7dd3fc" : "#ddd6fe"}
                    fontSize={8.5}
                    fontWeight={700}
                  >
                    예제 {payload.concept.exampleCount}
                  </text>
                </g>
              </g>

              {/* Divider */}
              <line
                x1={cardX + 8}
                y1={cardY + 29}
                x2={cardX + cardW - 8}
                y2={cardY + 29}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1}
              />

              {/* Bottom Row (Left-Aligned Action Buttons): '수정요청', '예제' */}
              <g
                role="button"
                tabIndex={0}
                data-testid={`concept-card-fix-${payload.concept.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!fixState?.busy) {
                    onRequestConceptFix(payload.concept);
                  }
                }}
                className={canFix ? "cursor-pointer hover:brightness-125" : "cursor-not-allowed"}
                opacity={canFix ? 1 : 0.45}
              >
                <title>
                  {canFix
                    ? `원본 개념 #${payload.concept.sourceId} 수정 요청 보내기`
                    : "원본 개념 ID가 없어 수정 요청을 보낼 수 없습니다"}
                </title>
                <rect
                  x={fixBtnX}
                  y={btnY}
                  width={fixBtnW}
                  height={btnH}
                  rx={5}
                  fill={
                    fixState?.ok
                      ? "rgba(16,185,129,0.22)"
                      : "rgba(249,115,22,0.18)"
                  }
                  stroke={
                    fixState?.ok
                      ? "rgba(16,185,129,0.6)"
                      : "rgba(249,115,22,0.55)"
                  }
                  strokeWidth={1}
                />
                <text
                  x={fixBtnX + fixBtnW / 2}
                  y={btnY + 13}
                  textAnchor="middle"
                  fill={fixState?.ok ? "#6ee7b7" : "#fdba74"}
                  fontSize={9.5}
                  fontWeight={700}
                >
                  {fixLabel}
                </text>
              </g>

              <g
                role="button"
                tabIndex={0}
                data-testid={`concept-card-examples-${payload.concept.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenQuestionDock(payload.concept);
                }}
                className="cursor-pointer hover:brightness-125"
              >
                <title>{`${payload.concept.title} 예제 Dock 열기`}</title>
                <rect
                  x={exBtnX}
                  y={btnY}
                  width={exBtnW}
                  height={btnH}
                  rx={5}
                  fill="rgba(56,189,248,0.18)"
                  stroke="rgba(56,189,248,0.55)"
                  strokeWidth={1}
                />
                <text
                  x={exBtnX + exBtnW / 2}
                  y={btnY + 13}
                  textAnchor="middle"
                  fill="#bae6fd"
                  fontSize={9.5}
                  fontWeight={700}
                >
                  예제
                </text>
              </g>
            </g>
          );
        })}
      </g>
    </>
  );
});

const RadialOntologyChart = memo(function RadialOntologyChart({
  tree,
  expandedIds,
  loadingIds,
  chapterConceptsMap,
  conceptFixStates,
  selectedNodeId,
  focusTargetId,
  focusToken,
  onToggleTrack,
  onToggleSubject,
  onToggleChapter,
  onOpenConceptCard,
  onRequestConceptFix,
  onOpenQuestionDock,
  onClickChapterProblems,
  onResetExpansion,
}: RadialOntologyChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const viewportGroupRef = useRef<SVGGElement | null>(null);
  const scaleReadoutRef = useRef<HTMLSpanElement | null>(null);
  const zoomOutBtnRef = useRef<HTMLButtonElement | null>(null);
  const zoomInBtnRef = useRef<HTMLButtonElement | null>(null);

  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({
    w: 1120,
    h: 720,
  });

  // Live transform lives in a ref and mutates the SVG <g> directly inside rAF -> 0 React re-renders on pan/zoom!
  const transformRef = useRef<ViewportTransform>({
    x: 560,
    y: 360,
    scale: 1,
  });
  const rafIdRef = useRef<number | null>(null);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const userManuallyMovedRef = useRef(false);
  const hasFittedInitialRef = useRef(false);

  const flushTransformToDom = useCallback((animate: boolean) => {
    const t = transformRef.current;
    const g = viewportGroupRef.current;
    if (g) {
      g.style.transition = animate
        ? "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)"
        : "none";
      g.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.scale})`;
    }
    if (scaleReadoutRef.current) {
      scaleReadoutRef.current.textContent = `${Math.round(clampScale(t.scale) * 100)}%`;
    }
    if (zoomOutBtnRef.current) {
      zoomOutBtnRef.current.disabled = t.scale <= MIN_SCALE + 0.001;
    }
    if (zoomInBtnRef.current) {
      zoomInBtnRef.current.disabled = t.scale >= MAX_SCALE - 0.001;
    }
  }, []);

  const scheduleDomTransform = useCallback(
    (next: ViewportTransform, animate = false) => {
      transformRef.current = next;
      if (animTimerRef.current) {
        clearTimeout(animTimerRef.current);
        animTimerRef.current = null;
      }
      if (animate) {
        if (rafIdRef.current != null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        flushTransformToDom(true);
        animTimerRef.current = setTimeout(() => {
          if (viewportGroupRef.current) {
            viewportGroupRef.current.style.transition = "none";
          }
          animTimerRef.current = null;
        }, 260);
        return;
      }

      if (rafIdRef.current == null) {
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          flushTransformToDom(false);
        });
      }
    },
    [flushTransformToDom]
  );

  useEffect(() => {
    flushTransformToDom(false);
    return () => {
      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
    };
  }, [flushTransformToDom]);

  // Observe container dimensions (width & 100% height)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize((prev) =>
          Math.abs(prev.w - rect.width) > 1 || Math.abs(prev.h - rect.height) > 1
            ? { w: rect.width, h: rect.height }
            : prev
        );
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build visible radial tree from current expanded state & lazy caches
  const radialTree = useMemo<RadialTreeNode<ChartNodePayload>>(() => {
    const rootChildren: RadialTreeNode<ChartNodePayload>[] = tree.tracks.map((track) => {
      const trackNodeId = `track:${track.id}`;
      const trackExpanded = expandedIds.has(trackNodeId);

      const subjectChildren: RadialTreeNode<ChartNodePayload>[] = trackExpanded
        ? track.subjects.map((subject) => {
            const subjectNodeId = `subject:${subject.id}`;
            const subjectExpanded = expandedIds.has(subjectNodeId);

            const chapterChildren: RadialTreeNode<ChartNodePayload>[] = subjectExpanded
              ? subject.chapters.map((chapter) => {
                  const chapterNodeId = `chapter:${chapter.id}`;
                  const chapterExpanded = expandedIds.has(chapterNodeId);

                  let depth4Children: RadialTreeNode<ChartNodePayload>[] | undefined;
                  if (chapterExpanded) {
                    const loadedConcepts = chapterConceptsMap[chapter.unitId] ?? [];
                    const conceptNodes: RadialTreeNode<ChartNodePayload>[] = loadedConcepts.map(
                      (concept) => ({
                        id: `concept:${concept.id}`,
                        kind: "concept",
                        label: concept.title,
                        badge: `예제 ${concept.exampleCount}`,
                        depth: 4,
                        data: {
                          kind: "concept",
                          track,
                          subject,
                          chapter,
                          concept,
                        },
                      })
                    );

                    const chapterProblemsNode: RadialTreeNode<ChartNodePayload> = {
                      id: `chapter-problems:${chapter.unitId}`,
                      kind: "chapter_problems",
                      label: `단원문제 ${chapter.chapterProblemCount}개`,
                      depth: 4,
                      weight: 1.35,
                      data: {
                        kind: "chapter_problems",
                        track,
                        subject,
                        chapter,
                      },
                    };

                    depth4Children = [chapterProblemsNode, ...conceptNodes];
                  }

                  const gradeTag = chapter.grade != null ? `[중${chapter.grade}] ` : "";
                  return {
                    id: chapterNodeId,
                    kind: "chapter",
                    label: `${gradeTag}${chapter.name}`,
                    badge: `개념 ${chapter.conceptCount}`,
                    depth: 3,
                    children: depth4Children,
                    data: {
                      kind: "chapter",
                      track,
                      subject,
                      chapter,
                    },
                  };
                })
              : [];

            return {
              id: subjectNodeId,
              kind: "subject",
              label: subject.name,
              badge: `${subject.chapterCount}단원`,
              depth: 2,
              children: chapterChildren.length > 0 ? chapterChildren : undefined,
              data: {
                kind: "subject",
                track,
                subject,
              },
            };
          })
        : [];

      return {
        id: trackNodeId,
        kind: "track",
        label: track.name,
        badge: `${track.subjects.length}과목`,
        depth: 1,
        children: subjectChildren.length > 0 ? subjectChildren : undefined,
        data: {
          kind: "track",
          track,
        },
      };
    });

    return {
      id: tree.root.id,
      kind: "root",
      label: tree.root.label,
      depth: 0,
      children: rootChildren,
      data: { kind: "root" },
    };
  }, [tree, expandedIds, chapterConceptsMap]);

  const layout = useMemo(() => computeRadialLayout(radialTree), [radialTree]);

  const nodeById = useMemo(() => {
    const map = new Map<string, RadialPositionedNode<ChartNodePayload>>();
    for (const n of layout.nodes) map.set(n.id, n);
    return map;
  }, [layout.nodes]);

  // Initial fit once container size is known
  useEffect(() => {
    if (containerSize.w <= 0 || hasFittedInitialRef.current) return;
    hasFittedInitialRef.current = true;
    const fit = computeFitTransform(layout.bounds, containerSize.w, containerSize.h, 190);
    scheduleDomTransform(fit, false);
  }, [containerSize.w, containerSize.h, layout.bounds, scheduleDomTransform]);

  // Auto-refit gently when expanding nodes if user hasn't manually panned/zoomed
  const nodeCount = layout.nodes.length;
  useEffect(() => {
    if (!hasFittedInitialRef.current || userManuallyMovedRef.current) return;
    const fit = computeFitTransform(layout.bounds, containerSize.w, containerSize.h, 195);
    scheduleDomTransform(fit, true);
  }, [nodeCount, layout.bounds, containerSize.w, containerSize.h, scheduleDomTransform]);

  // Focus specific node when search result triggers focusToken
  useEffect(() => {
    if (!focusTargetId || focusToken <= 0) return;
    const target = nodeById.get(focusTargetId);
    if (!target) return;
    userManuallyMovedRef.current = true;
    const desiredScale = target.depth >= 4 ? 1.05 : 0.95;
    const next = computeFocusTransform(
      target.x,
      target.y,
      containerSize.w,
      containerSize.h,
      desiredScale
    );
    scheduleDomTransform(next, true);
  }, [focusTargetId, focusToken, nodeById, containerSize.w, containerSize.h, scheduleDomTransform]);

  // Non-passive wheel zoom centered on cursor (direct rAF DOM mutation, 0 React re-renders)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const factor = Math.exp(-e.deltaY * 0.0014);

      userManuallyMovedRef.current = true;
      const next = zoomAtPoint(
        transformRef.current,
        transformRef.current.scale * factor,
        localX,
        localY
      );
      scheduleDomTransform(next, false);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [scheduleDomTransform]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    if (viewportGroupRef.current) {
      viewportGroupRef.current.style.transition = "none";
    }
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: transformRef.current.x,
      originY: transformRef.current.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      userManuallyMovedRef.current = true;
      if (svgRef.current) {
        svgRef.current.style.cursor = "grabbing";
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer is no longer active
      }
    }
    if (drag.moved) {
      scheduleDomTransform(
        {
          x: drag.originX + dx,
          y: drag.originY + dy,
          scale: transformRef.current.scale,
        },
        false
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    if (svgRef.current) {
      svgRef.current.style.cursor = "grab";
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture was not set
    }
  };

  const handleZoomBy = useCallback(
    (multiplier: number) => {
      userManuallyMovedRef.current = true;
      const next = zoomAtPoint(
        transformRef.current,
        transformRef.current.scale * multiplier,
        containerSize.w / 2,
        containerSize.h / 2
      );
      scheduleDomTransform(next, true);
    },
    [containerSize.w, containerSize.h, scheduleDomTransform]
  );

  const handleFit = useCallback(() => {
    userManuallyMovedRef.current = false;
    const fit = computeFitTransform(layout.bounds, containerSize.w, containerSize.h, 195);
    scheduleDomTransform(fit, true);
  }, [layout.bounds, containerSize.w, containerSize.h, scheduleDomTransform]);

  const handleReset = useCallback(() => {
    userManuallyMovedRef.current = false;
    onResetExpansion();
  }, [onResetExpansion]);

  const handleNodeClick = useCallback(
    (e: React.MouseEvent, node: RadialPositionedNode<ChartNodePayload>) => {
      e.stopPropagation();
      if (dragRef.current.moved) return;

      const payload = node.data;
      switch (payload.kind) {
        case "root":
          handleFit();
          break;
        case "track":
          onToggleTrack(payload.track);
          break;
        case "subject":
          onToggleSubject(payload.subject, payload.track);
          break;
        case "chapter":
          onToggleChapter(payload.chapter, payload.subject, payload.track);
          break;
        case "chapter_problems":
          onClickChapterProblems(payload.chapter, payload.subject, payload.track);
          break;
        case "concept":
          onOpenConceptCard(
            payload.concept,
            payload.chapter,
            payload.subject,
            payload.track
          );
          break;
      }
    },
    [
      handleFit,
      onToggleTrack,
      onToggleSubject,
      onToggleChapter,
      onClickChapterProblems,
      onOpenConceptCard,
    ]
  );

  return (
    <div
      ref={containerRef}
      data-testid="radial-ontology-chart"
      data-min-scale={MIN_SCALE}
      data-max-scale={MAX_SCALE}
      style={{ height: CHART_HEIGHT }}
      className="relative w-full h-full rounded-2xl border border-white/10 bg-[#0d1117] overflow-hidden select-none shadow-2xl shadow-black/50"
    >
      {/* Subtle radial ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(249,115,22,0.08) 0%, rgba(56,189,248,0.04) 36%, rgba(11,15,25,0.92) 78%)",
        }}
      />

      {/* Interactive SVG Canvas */}
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ cursor: "grab" }}
        className="relative z-10 w-full h-full touch-none"
      >
        <defs>
          <radialGradient id="go3-root-grad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
          <radialGradient id="go3-root-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(249,115,22,0.34)" />
            <stop offset="100%" stopColor="rgba(249,115,22,0)" />
          </radialGradient>
          <linearGradient id="go3-basic-pill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(14,165,233,0.28)" />
            <stop offset="100%" stopColor="rgba(16,185,129,0.22)" />
          </linearGradient>
          <linearGradient id="go3-high-pill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(249,115,22,0.28)" />
            <stop offset="100%" stopColor="rgba(245,158,11,0.22)" />
          </linearGradient>
          <linearGradient id="go3-chprob-pill" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        <g
          ref={viewportGroupRef}
          style={{
            transformOrigin: "0 0",
            willChange: "transform",
          }}
        >
          <RadialGraphScene
            layout={layout}
            nodeById={nodeById}
            expandedIds={expandedIds}
            loadingIds={loadingIds}
            selectedNodeId={selectedNodeId}
            conceptFixStates={conceptFixStates}
            onNodeClick={handleNodeClick}
            onOpenConceptCard={onOpenConceptCard}
            onRequestConceptFix={onRequestConceptFix}
            onOpenQuestionDock={onOpenQuestionDock}
          />
        </g>
      </svg>

      {/* Top-Left Subtle Interaction Guide (opaque dark surface — no costly backdrop-blur over moving SVG) */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-20 flex flex-wrap items-center gap-2">
        <span className="px-2.5 py-1 rounded-full bg-[#121824]/95 border border-white/10 text-[10px] font-semibold text-gray-300">
          Hierarchical Radial Chart
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[#121824]/92 border border-white/10 text-[10px] text-gray-400">
          클릭: 펼치기 · 개념 제목 클릭: 왼쪽 개념 카드 · 예제: 오른쪽 Dock · 휠: 줌 (30%~500%)
        </span>
      </div>

      {/* Top-Right Floating Zoom & Viewport Toolbar */}
      <div className="absolute top-3.5 right-4 z-20 flex items-center gap-1 rounded-xl border border-white/12 bg-[#121824]/95 p-1 shadow-xl shadow-black/50">
        <button
          ref={zoomOutBtnRef}
          type="button"
          data-testid="radial-zoom-out"
          onClick={() => handleZoomBy(1 / 1.25)}
          title="축소 (최소 30%)"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span
          ref={scaleReadoutRef}
          data-testid="radial-scale-readout"
          className="min-w-[46px] text-center text-[11px] font-mono font-bold text-orange-300 select-text"
        >
          100%
        </span>
        <button
          ref={zoomInBtnRef}
          type="button"
          data-testid="radial-zoom-in"
          onClick={() => handleZoomBy(1.25)}
          title="확대 (최대 500%)"
          className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-white/10 mx-0.5" />
        <button
          type="button"
          data-testid="radial-fit"
          onClick={handleFit}
          title="화면에 맞춤"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Maximize2 className="w-3 h-3" />
          <span>맞춤</span>
        </button>
        <button
          type="button"
          data-testid="radial-reset"
          onClick={handleReset}
          title="초기 상태로 접기"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>초기화</span>
        </button>
      </div>

      {/* Bottom-Left Compact Legend */}
      <div className="pointer-events-none absolute bottom-3 left-4 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#121824]/95 px-3 py-1.5 text-[10px] text-gray-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
          기본 과정 (중1~3)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
          고등학교 과정
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-300 ring-1 ring-violet-300" />
          개념 (예제수)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rotate-45 bg-gradient-to-tr from-orange-500 to-amber-400 inline-block" />
          단원문제 (이동)
        </span>
      </div>
    </div>
  );
});

export default RadialOntologyChart;
