import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CHART_HEIGHT,
  MAX_SCALE,
  MIN_SCALE,
  buildRadialLinkPath,
  clampScale,
  clampTooltipPosition,
  computeFitTransform,
  computeFocusTransform,
  computeRadialLayout,
  getRadialLabelPlacement,
  polarToCartesian,
  zoomAtPoint,
  type RadialTreeNode,
} from "./radialLayout.ts";

describe("radialLayout constants & scale clamping", () => {
  it("enforces exact chart height and scale bounds", () => {
    assert.equal(CHART_HEIGHT, "100%");
    assert.equal(MIN_SCALE, 0.3);
    assert.equal(MAX_SCALE, 5);
  });

  it("clamps zoom scale to [0.3, 5] and guards non-finite values", () => {
    assert.equal(clampScale(0.05), 0.3);
    assert.equal(clampScale(0.3), 0.3);
    assert.equal(clampScale(1.75), 1.75);
    assert.equal(clampScale(5), 5);
    assert.equal(clampScale(12), 5);
    assert.equal(clampScale(Number.NaN), 1);
    assert.equal(clampScale(Number.POSITIVE_INFINITY), 1);
  });

  it("keeps the world focal point invariant during pointer-centered zoom", () => {
    const start = { x: 400, y: 360, scale: 1 };
    const focalX = 520;
    const focalY = 260;
    const worldBeforeX = (focalX - start.x) / start.scale;
    const worldBeforeY = (focalY - start.y) / start.scale;

    const zoomed = zoomAtPoint(start, 2.5, focalX, focalY);
    assert.equal(zoomed.scale, 2.5);
    const worldAfterX = (focalX - zoomed.x) / zoomed.scale;
    const worldAfterY = (focalY - zoomed.y) / zoomed.scale;

    assert.ok(Math.abs(worldAfterX - worldBeforeX) < 1e-9);
    assert.ok(Math.abs(worldAfterY - worldBeforeY) < 1e-9);

    const clampedLow = zoomAtPoint(start, 0.01, focalX, focalY);
    assert.equal(clampedLow.scale, MIN_SCALE);

    const clampedHigh = zoomAtPoint(start, 99, focalX, focalY);
    assert.equal(clampedHigh.scale, MAX_SCALE);
  });
});

describe("polar geometry & label orientation", () => {
  it("converts polar coordinates to cartesian", () => {
    const right = polarToCartesian(100, 0);
    assert.ok(Math.abs(right.x - 100) < 1e-9);
    assert.ok(Math.abs(right.y) < 1e-9);

    const left = polarToCartesian(100, Math.PI);
    assert.ok(Math.abs(left.x + 100) < 1e-9);
    assert.ok(Math.abs(left.y) < 1e-9);
  });

  it("flips left-hemisphere labels upright so text is never upside down", () => {
    const rightLabel = getRadialLabelPlacement(0.2, 3, 8);
    assert.equal(rightLabel.flipped, false);
    assert.equal(rightLabel.textAnchor, "start");
    assert.ok(rightLabel.offsetX > 0);

    const leftLabel = getRadialLabelPlacement(Math.PI * 0.85, 3, 8);
    assert.equal(leftLabel.flipped, true);
    assert.equal(leftLabel.textAnchor, "end");
    assert.ok(leftLabel.offsetX < 0);
  });

  it("builds valid SVG cubic bezier paths for radial links", () => {
    const fromRoot = buildRadialLinkPath(0, 0, 145, 0);
    assert.match(fromRoot, /^M 0\.00 0\.00 C /);

    const deepLink = buildRadialLinkPath(145, 0.2, 305, 0.6);
    assert.match(deepLink, /^M .* C .*, .*, /);
  });
});

describe("computeRadialLayout", () => {
  it("places ROOT at origin and balances two initial tracks horizontally", () => {
    const tree: RadialTreeNode<null> = {
      id: "root:go3-math",
      kind: "root",
      label: "Go3 Math",
      depth: 0,
      data: null,
      children: [
        { id: "track:basic", kind: "track", label: "기본 과정", depth: 1, data: null },
        { id: "track:high", kind: "track", label: "고등학교 과정", depth: 1, data: null },
      ],
    };

    const layout = computeRadialLayout(tree);
    assert.equal(layout.nodes.length, 3);
    assert.equal(layout.links.length, 2);

    const root = layout.nodes.find((n) => n.id === "root:go3-math")!;
    const basic = layout.nodes.find((n) => n.id === "track:basic")!;
    const high = layout.nodes.find((n) => n.id === "track:high")!;

    assert.equal(root.x, 0);
    assert.equal(root.y, 0);
    // Basic on left (x < 0), High on right (x > 0)
    assert.ok(basic.x < -100, `expected basic on left, got x=${basic.x}`);
    assert.ok(high.x > 100, `expected high on right, got x=${high.x}`);
  });

  it("allocates wider angular wedge to expanded branches and prevents sibling overlap", () => {
    const concepts: RadialTreeNode<null>[] = Array.from({ length: 24 }, (_, i) => ({
      id: `concept:${i}`,
      kind: "concept",
      label: `개념 ${i + 1}`,
      badge: `예제 ${i % 5}`,
      depth: 4,
      data: null,
    }));

    const tree: RadialTreeNode<null> = {
      id: "root:go3-math",
      kind: "root",
      label: "Go3 Math",
      depth: 0,
      data: null,
      children: [
        {
          id: "track:basic",
          kind: "track",
          label: "기본 과정",
          depth: 1,
          data: null,
          children: [
            {
              id: "subject:L1-NUM",
              kind: "subject",
              label: "수와 연산",
              depth: 2,
              data: null,
              children: [
                {
                  id: "chapter:L3-MID1-01",
                  kind: "chapter",
                  label: "소인수분해",
                  depth: 3,
                  data: null,
                  children: [
                    ...concepts,
                    {
                      id: "chapter-problems:L3-MID1-01",
                      kind: "chapter_problems",
                      label: "단원문제 42개",
                      depth: 4,
                      data: null,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "track:high",
          kind: "track",
          label: "고등학교 과정",
          depth: 1,
          data: null,
        },
      ],
    };

    const layout = computeRadialLayout(tree);
    const depth4 = layout.nodes.filter((n) => n.depth === 4);
    assert.equal(depth4.length, 25);

    // Verify no two depth-4 concept cards overlap (Euclidean distance >= 60px)
    for (let i = 0; i < depth4.length; i++) {
      for (let j = i + 1; j < depth4.length; j++) {
        const dx = depth4[i].x - depth4[j].x;
        const dy = depth4[i].y - depth4[j].y;
        const dist = Math.hypot(dx, dy);
        assert.ok(
          dist >= 60,
          `depth-4 nodes ${depth4[i].id} and ${depth4[j].id} too close: ${dist.toFixed(2)}px`
        );
      }
    }
  });

  it("computes fit and focus transforms within scale bounds", () => {
    const fit = computeFitTransform({ minX: -900, maxX: 900, minY: -900, maxY: 900 }, 1200, 720);
    assert.ok(fit.scale >= MIN_SCALE && fit.scale <= MAX_SCALE);

    const focus = computeFocusTransform(350, -220, 1200, 720, 1.4);
    assert.equal(focus.scale, 1.4);
    // Target world coordinate maps to viewport center
    assert.ok(Math.abs(350 * focus.scale + focus.x - 600) < 1e-9);
    assert.ok(Math.abs(-220 * focus.scale + focus.y - 360) < 1e-9);
  });
});

describe("clampTooltipPosition", () => {
  it("clamps floating tooltip strictly within container bounds", () => {
    // Near right-bottom corner -> flips left and clamps inside viewport
    const nearCorner = clampTooltipPosition(1160, 690, 360, 280, 1200, 720);
    assert.equal(nearCorner.placement, "left");
    assert.ok(nearCorner.left >= 12);
    assert.ok(nearCorner.left + 360 <= 1200 - 12);
    assert.ok(nearCorner.top >= 12);
    assert.ok(nearCorner.top + 280 <= 720 - 12);

    // Near top-left corner -> prefers right and clamps top >= padding
    const nearTopLeft = clampTooltipPosition(20, 10, 360, 280, 1200, 720);
    assert.equal(nearTopLeft.placement, "right");
    assert.ok(nearTopLeft.left >= 12);
    assert.ok(nearTopLeft.top >= 12);
  });
});
