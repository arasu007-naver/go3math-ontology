import { test } from "node:test";
import assert from "node:assert/strict";
import { assertCaptureSize, pdfCaptureOptions } from "./mdPdfOptions.ts";

test("pdfCaptureOptions overrides position and sets size", () => {
  const o = pdfCaptureOptions(794, 1200);
  assert.equal(o.width, 794);
  assert.equal(o.height, 1200);
  assert.equal(o.backgroundColor, "#ffffff");
  assert.equal(o.style.position, "static");
  assert.equal(o.style.left, "0");
  assert.equal(o.style.top, "0");
});

test("assertCaptureSize rejects empty sizes", () => {
  assert.throws(() => assertCaptureSize(0, 100));
  assert.throws(() => assertCaptureSize(100, 0));
  assert.throws(() => assertCaptureSize(NaN, 100));
  assert.doesNotThrow(() => assertCaptureSize(794, 100));
});

import { KATEX_FONT_SPECS, pdfKatexCss } from "./mdPdfOptions.ts";

test("pdfKatexCss overrides dark theme katex styles", () => {
  const css = pdfKatexCss("mdgen-pdf-source");
  assert.match(css, /\.mdgen-pdf-source \.katex \{[^}]*color: #111 !important/);
  const m = css.match(/\.mdgen-pdf-source \.katex \.mord\.mathnormal \{([^}]*)\}/);
  assert.ok(m);
  assert.ok(!m[1].includes("#fbbf24"));
  const d = css.match(/\.mdgen-pdf-source \.katex-display \{([^}]*)\}/);
  assert.ok(d);
  assert.match(d[1], /background: transparent !important/);
  assert.match(d[1], /border: none !important/);
  assert.match(d[1], /overflow: visible !important/);
});

test("KATEX_FONT_SPECS includes Main and Math", () => {
  assert.ok(KATEX_FONT_SPECS.some((s) => s.includes("KaTeX_Main")));
  assert.ok(KATEX_FONT_SPECS.some((s) => s.includes("KaTeX_Math")));
});
