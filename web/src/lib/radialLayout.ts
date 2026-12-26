export const MIN_SCALE = 0.3;
export const MAX_SCALE = 5;
export const CHART_HEIGHT = "100%";

export type RadialNodeKind =
  | "root"
  | "track"
  | "subject"
  | "chapter"
  | "concept"
  | "chapter_problems";

export interface RadialTreeNode<T = unknown> {
  id: string;
  kind: RadialNodeKind;
  label: string;
  badge?: string;
  depth: number;
  weight?: number;
  children?: RadialTreeNode<T>[];
  data: T;
}

export interface RadialPositionedNode<T = unknown> {
  id: string;
  parentId: string | null;
  kind: RadialNodeKind;
  label: string;
  badge?: string;
  depth: number;
  angle: number;
  radius: number;
  x: number;
  y: number;
  subtreeLeaves: number;
  childCount: number;
  data: T;
}

export interface RadialLink {
  id: string;
  sourceId: string;
  targetId: string;
  sourceDepth: number;
  targetDepth: number;
  sourceAngle: number;
  targetAngle: number;
  sourceRadius: number;
  targetRadius: number;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  path: string;
}

export interface RadialLayoutResult<T = unknown> {
  nodes: RadialPositionedNode<T>[];
  links: RadialLink[];
  depthRadii: number[];
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export interface ViewportTransform {
  x: number;
  y: number;
  scale: number;
}

export interface RadialLabelPlacement {
  rotationDeg: number;
  textAnchor: "start" | "middle" | "end";
  offsetX: number;
  flipped: boolean;
}

export interface TooltipPosition {
  left: number;
  top: number;
  placement: "right" | "left";
}

const BASE_RADII = [0, 145, 305, 490, 725];
const MIN_RING_GAPS = [0, 140, 155, 180, 225];
const MIN_ARC_SPACING = [0, 110, 64, 52, 74];
const MAX_RING_RADIUS = 3800;

export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function polarToCartesian(radius: number, angle: number): { x: number; y: number } {
  return {
    x: radius * Math.cos(angle),
    y: radius * Math.sin(angle),
  };
}

export function normalizeAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  let a = angle % twoPi;
  if (a < 0) a += twoPi;
  return a;
}

export function zoomAtPoint(
  current: ViewportTransform,
  nextScaleRaw: number,
  focalX: number,
  focalY: number
): ViewportTransform {
  const nextScale = clampScale(nextScaleRaw);
  const currentScale = clampScale(current.scale);
  const worldX = (focalX - current.x) / currentScale;
  const worldY = (focalY - current.y) / currentScale;
  return {
    x: focalX - worldX * nextScale,
    y: focalY - worldY * nextScale,
    scale: nextScale,
  };
}

export function buildRadialLinkPath(
  sourceRadius: number,
  sourceAngle: number,
  targetRadius: number,
  targetAngle: number
): string {
  const s = polarToCartesian(sourceRadius, sourceAngle);
  const t = polarToCartesian(targetRadius, targetAngle);

  if (sourceRadius <= 0.001) {
    const c1 = polarToCartesian(targetRadius * 0.38, targetAngle);
    const c2 = polarToCartesian(targetRadius * 0.68, targetAngle);
    return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)}, ${c2.x.toFixed(2)} ${c2.y.toFixed(2)}, ${t.x.toFixed(2)} ${t.y.toFixed(2)}`;
  }

  const rMid = (sourceRadius + targetRadius) / 2;
  const c1 = polarToCartesian(rMid, sourceAngle);
  const c2 = polarToCartesian(rMid, targetAngle);
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)}, ${c2.x.toFixed(2)} ${c2.y.toFixed(2)}, ${t.x.toFixed(2)} ${t.y.toFixed(2)}`;
}

export function getRadialLabelPlacement(
  angle: number,
  depth: number,
  nodeRadiusPx: number
): RadialLabelPlacement {
  if (depth === 0) {
    return {
      rotationDeg: 0,
      textAnchor: "middle",
      offsetX: 0,
      flipped: false,
    };
  }

  const cos = Math.cos(angle);
  const rawDeg = (angle * 180) / Math.PI;
  const pad = nodeRadiusPx + 8;

  if (cos < -0.0001) {
    return {
      rotationDeg: rawDeg + 180,
      textAnchor: "end",
      offsetX: -pad,
      flipped: true,
    };
  }

  return {
    rotationDeg: rawDeg,
    textAnchor: "start",
    offsetX: pad,
    flipped: false,
  };
}

function computeSubtreeWeight<T>(
  node: RadialTreeNode<T>,
  weights: Map<string, number>
): number {
  const children = node.children ?? [];
  if (children.length === 0) {
    const leafWeight = Math.max(1, node.weight ?? 1);
    weights.set(node.id, leafWeight);
    return leafWeight;
  }

  let total = 0;
  for (const child of children) {
    total += computeSubtreeWeight(child, weights);
  }
  // Small separation bonus when a branch expands so neighboring subtrees breathe.
  const expandedBonus = children.length > 1 ? 0.35 : 0;
  const resolved = Math.max(1, total + expandedBonus);
  weights.set(node.id, resolved);
  return resolved;
}

interface RawAngularNode<T> {
  node: RadialTreeNode<T>;
  parentId: string | null;
  angle: number;
  subtreeLeaves: number;
}

function assignAngles<T>(
  node: RadialTreeNode<T>,
  parentId: string | null,
  startAngle: number,
  endAngle: number,
  weights: Map<string, number>,
  out: RawAngularNode<T>[]
): void {
  const children = node.children ?? [];
  const subtreeLeaves = weights.get(node.id) ?? 1;
  const midAngle = node.depth === 0 ? 0 : (startAngle + endAngle) / 2;

  out.push({
    node,
    parentId,
    angle: midAngle,
    subtreeLeaves,
  });

  if (children.length === 0) return;

  const span = endAngle - startAngle;
  if (span <= 0) return;

  // Guarantee collapsed siblings still keep a minimum readable angular slice.
  const childWeights = children.map((c) => weights.get(c.id) ?? 1);
  const totalWeight = childWeights.reduce((acc, v) => acc + v, 0);
  const minSlice =
    node.depth === 0
      ? Math.min(0.45, span / Math.max(children.length * 2.5, 1))
      : Math.min(0.06, span / Math.max(children.length * 2, 1));

  const rawSlices = childWeights.map((w) => (w / totalWeight) * span);
  const clampedSlices = rawSlices.map((s) => Math.max(minSlice, s));
  const clampedTotal = clampedSlices.reduce((acc, v) => acc + v, 0);
  const normFactor = span / clampedTotal;

  let cursor = startAngle;
  for (let i = 0; i < children.length; i++) {
    const slice = clampedSlices[i] * normFactor;
    const childStart = cursor;
    const childEnd = cursor + slice;
    assignAngles(children[i], node.id, childStart, childEnd, weights, out);
    cursor = childEnd;
  }
}

function computeDynamicRadii<T>(rawNodes: RawAngularNode<T>[]): number[] {
  let maxDepth = 0;
  const anglesByDepth = new Map<number, number[]>();

  for (const entry of rawNodes) {
    const d = entry.node.depth;
    if (d > maxDepth) maxDepth = d;
    if (!anglesByDepth.has(d)) anglesByDepth.set(d, []);
    anglesByDepth.get(d)!.push(normalizeAngle(entry.angle));
  }

  const radii: number[] = [0];
  for (let d = 1; d <= maxDepth; d++) {
    const base = BASE_RADII[d] ?? BASE_RADII[BASE_RADII.length - 1] + (d - BASE_RADII.length + 1) * 210;
    const minGap = MIN_RING_GAPS[d] ?? 200;
    const minArc = MIN_ARC_SPACING[d] ?? 36;
    const prevR = radii[d - 1];

    const angles = (anglesByDepth.get(d) ?? []).slice().sort((a, b) => a - b);
    let requiredByDensity = 0;
    if (angles.length >= 2) {
      let minAngleDelta = Math.PI * 2;
      for (let i = 0; i < angles.length; i++) {
        const next = i === angles.length - 1 ? angles[0] + Math.PI * 2 : angles[i + 1];
        const delta = next - angles[i];
        if (delta > 0.0001 && delta < minAngleDelta) {
          minAngleDelta = delta;
        }
      }
      if (minAngleDelta < Math.PI * 2) {
        requiredByDensity = minArc / minAngleDelta;
      }
    }

    const r = Math.min(MAX_RING_RADIUS, Math.max(prevR + minGap, base, requiredByDensity));
    radii.push(r);
  }

  return radii;
}

export function computeRadialLayout<T>(root: RadialTreeNode<T>): RadialLayoutResult<T> {
  const weights = new Map<string, number>();
  computeSubtreeWeight(root, weights);

  const rawNodes: RawAngularNode<T>[] = [];
  // Start at PI/2 (6 o'clock) so two balanced tracks land at PI (left) and 0 (right).
  assignAngles(root, null, Math.PI / 2, Math.PI / 2 + Math.PI * 2, weights, rawNodes);

  const depthRadii = computeDynamicRadii(rawNodes);
  const byId = new Map<string, RadialPositionedNode<T>>();
  const nodes: RadialPositionedNode<T>[] = [];

  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;

  for (const entry of rawNodes) {
    const depth = entry.node.depth;
    const radius = depthRadii[depth] ?? 0;
    const { x, y } = polarToCartesian(radius, entry.angle);

    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;

    const positioned: RadialPositionedNode<T> = {
      id: entry.node.id,
      parentId: entry.parentId,
      kind: entry.node.kind,
      label: entry.node.label,
      badge: entry.node.badge,
      depth,
      angle: entry.angle,
      radius,
      x,
      y,
      subtreeLeaves: entry.subtreeLeaves,
      childCount: entry.node.children?.length ?? 0,
      data: entry.node.data,
    };
    nodes.push(positioned);
    byId.set(positioned.id, positioned);
  }

  const links: RadialLink[] = [];
  for (const node of nodes) {
    if (!node.parentId) continue;
    const parent = byId.get(node.parentId);
    if (!parent) continue;

    links.push({
      id: `${parent.id}->${node.id}`,
      sourceId: parent.id,
      targetId: node.id,
      sourceDepth: parent.depth,
      targetDepth: node.depth,
      sourceAngle: parent.angle,
      targetAngle: node.angle,
      sourceRadius: parent.radius,
      targetRadius: node.radius,
      sourceX: parent.x,
      sourceY: parent.y,
      targetX: node.x,
      targetY: node.y,
      path: buildRadialLinkPath(parent.radius, parent.angle, node.radius, node.angle),
    });
  }

  return {
    nodes,
    links,
    depthRadii,
    bounds: { minX, maxX, minY, maxY },
  };
}

export function computeFitTransform(
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  viewportWidth: number,
  viewportHeight: number,
  labelMargin = 190
): ViewportTransform {
  const safeW = Math.max(viewportWidth, 320);
  const safeH = Math.max(viewportHeight, 320);

  const contentW = Math.max(240, bounds.maxX - bounds.minX + labelMargin * 2);
  const contentH = Math.max(240, bounds.maxY - bounds.minY + labelMargin * 2);

  const rawScale = Math.min((safeW * 0.92) / contentW, (safeH * 0.92) / contentH);
  // Keep initial / shallow tree from zooming in excessively while still respecting [0.3, 5].
  const scale = clampScale(Math.min(rawScale, 1.15));

  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;

  return {
    x: safeW / 2 - centerX * scale,
    y: safeH / 2 - centerY * scale,
    scale,
  };
}

export function computeFocusTransform(
  targetX: number,
  targetY: number,
  viewportWidth: number,
  viewportHeight: number,
  desiredScale = 1.1
): ViewportTransform {
  const scale = clampScale(desiredScale);
  return {
    x: viewportWidth / 2 - targetX * scale,
    y: viewportHeight / 2 - targetY * scale,
    scale,
  };
}

export function clampTooltipPosition(
  anchorX: number,
  anchorY: number,
  tooltipWidth: number,
  tooltipHeight: number,
  containerWidth: number,
  containerHeight: number,
  offset = 16,
  padding = 12
): TooltipPosition {
  const preferRight = anchorX + offset + tooltipWidth + padding <= containerWidth;
  const placement: "right" | "left" = preferRight ? "right" : "left";

  const rawLeft = preferRight
    ? anchorX + offset
    : anchorX - offset - tooltipWidth;

  const maxLeft = Math.max(padding, containerWidth - tooltipWidth - padding);
  const left = Math.min(maxLeft, Math.max(padding, rawLeft));

  const rawTop = anchorY - tooltipHeight * 0.35;
  const maxTop = Math.max(padding, containerHeight - tooltipHeight - padding);
  const top = Math.min(maxTop, Math.max(padding, rawTop));

  return { left, top, placement };
}
