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
