import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultCaption, planSlides, validateCaption } from "./carousel.ts";

const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, composedKey: `k${i}`, altText: `a${i}` }));
test("planSlides 개수", () => {
  for (const [n, want] of [[12, 12], [20, 20], [21, 11], [45, 15], [60, 20]] as const) assert.equal(planSlides(mk(n)).length, want);
  assert.deepEqual(planSlides(mk(21)).at(-1)?.panelIds, ["p20"]);
  assert.deepEqual(planSlides(mk(21))[0].keys, ["k0", "k1"]);
});
test("planSlides 오류", () => {
  assert.throws(() => planSlides(mk(61)), { code: "too_many_panels" });
  assert.throws(() => planSlides([]), { code: "no_panels" });
  assert.throws(() => planSlides([...mk(2), { id: "x", composedKey: null }]), { code: "missing_panel_image" });
});
test("alt 이어붙이기·자르기", () => {
  assert.equal(planSlides(mk(21))[0].alt, "a0 / a1");
  const long = [{ id: "a", composedKey: "k", altText: "가".repeat(2000) }];
  assert.equal(planSlides(long)[0].alt.length, 1000);
});
test("validateCaption", () => {
  assert.equal(validateCaption("  ").ok, false);
  assert.equal(validateCaption("a".repeat(2201)).ok, false);
  assert.equal(validateCaption(Array.from({ length: 31 }, (_, i) => `#t${i}`).join(" ")).ok, false);
  assert.equal(validateCaption(Array.from({ length: 30 }, (_, i) => `#t${i}`).join(" ")).ok, true);
  assert.equal(validateCaption("a".repeat(2200)).ok, true);
});
test("defaultCaption", () => {
  assert.equal(defaultCaption("T", undefined), "T");
  assert.equal(defaultCaption("T", "#x"), "T\n\n#x");
});
