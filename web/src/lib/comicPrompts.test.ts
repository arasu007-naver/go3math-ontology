import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildComicPrompt,
  defaultMdFileName,
  fileStem,
  normalizeMdFileName,
  STORY_PROMPT_TEMPLATE,
} from "./comicPrompts.ts";

test("normalizeMdFileName", () => {
  assert.equal(normalizeMdFileName(" a/b "), "a_b.md");
  assert.equal(normalizeMdFileName("x.MD"), "x.MD");
  assert.equal(normalizeMdFileName("  "), "");
  assert.equal(normalizeMdFileName(".md"), "");
});

test("fileStem", () => {
  assert.equal(fileStem("소피스트.md"), "소피스트");
});

test("buildComicPrompt story", () => {
  const p = buildComicPrompt("story", "소피스트.md");
  assert.ok(p.includes("# 소피스트-콘티"));
  assert.ok(!p.includes("[원본파일명]"));
  assert.ok(p.includes("`소피스트.md` → `소피스트-콘티.md`"));
  assert.ok(p.includes("`\\(...\\)`"));
});

test("buildComicPrompt concept", () => {
  const p = buildComicPrompt("concept", "미분계수");
  assert.ok(p.startsWith("너는 수학 교육용"));
  assert.ok(p.includes("5. 캐릭터 고정:"));
  assert.ok(!p.includes("[원본파일명]"));
  assert.ok(STORY_PROMPT_TEMPLATE.includes("[원본파일명]"));
});

test("defaultMdFileName", () => {
  assert.equal(defaultMdFileName("sample-math.md", 3, 10), "sample-math_L3-L10.md");
  assert.equal(defaultMdFileName("", 1, 2), "document_L1-L2.md");
});
