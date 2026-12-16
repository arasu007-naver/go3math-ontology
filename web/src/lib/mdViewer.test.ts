import test from "node:test";
import assert from "node:assert/strict";
import { MD_VIEWER_PAGE_SIZE, paginateMdKeys, isAllowedMdKey, sliceLines, lineStartOffset } from "./mdViewer.ts";

const fifty = Array.from({ length: 50 }, (_, i) => `mathpix/f${String(i).padStart(2, "0")}.md`);

test("paginate filters, sorts, names", () => {
  const r = paginateMdKeys(["mathpix/b.md", "mathpix/a.md", "mathpix/x.toc.json", "origin/c.md", "mathpix/sub/c.MD"], "mathpix/", 1);
  assert.equal(r.total, 3);
  assert.deepEqual(r.items.map((i) => i.key), ["mathpix/a.md", "mathpix/b.md", "mathpix/sub/c.MD"]);
  assert.deepEqual(r.items.map((i) => i.name), ["a.md", "b.md", "sub/c.MD"]);
});
test("paginate pages", () => {
  const r = paginateMdKeys(fifty, "mathpix/", 3);
  assert.equal(r.pageSize, 24);
  assert.equal(r.totalPages, 3);
  assert.equal(r.page, 3);
  assert.equal(r.items.length, 2);
  assert.equal(paginateMdKeys(fifty, "mathpix/", 99).page, 3);
  for (const p of [0, -1, NaN]) assert.equal(paginateMdKeys(fifty, "mathpix/", p).page, 1);
});
test("paginate empty", () => {
  const r = paginateMdKeys([], "mathpix/", 5);
  assert.equal(r.page, 1);
  assert.equal(r.total, 0);
  assert.equal(r.totalPages, 1);
  assert.deepEqual(r.items, []);
  assert.equal(MD_VIEWER_PAGE_SIZE, 24);
});
test("isAllowedMdKey", () => {
  assert.equal(isAllowedMdKey("mathpix/a.md", "mathpix/"), true);
  assert.equal(isAllowedMdKey("mathpix/../secret.md", "mathpix/"), false);
  assert.equal(isAllowedMdKey("origin/a.md", "mathpix/"), false);
  assert.equal(isAllowedMdKey("mathpix/a.pdf", "mathpix/"), false);
  assert.equal(isAllowedMdKey("mathpix\\a.md", "mathpix/"), false);
});
test("sliceLines", () => {
  assert.equal(sliceLines("l1\nl2\nl3\nl4", 3, 2), "l2\nl3");
  assert.equal(sliceLines("l1\nl2", 2, 9), "l2");
});
test("lineStartOffset", () => {
  assert.equal(lineStartOffset("ab\ncd\nef", 1), 0);
  assert.equal(lineStartOffset("ab\ncd\nef", 3), 6);
  assert.equal(lineStartOffset("ab\ncd\nef", 9), 6);
  assert.equal(lineStartOffset("ab\ncd\nef", 0), 0);
});
