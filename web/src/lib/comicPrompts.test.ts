import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildComicPrompt,
  defaultMdFileName,
  fileStem,
  normalizeMdFileName,
  conceptPrompt,
  episodePrompt,
  normalizeHtmlFileName,
  normalizePdfFileName,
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
});

test("episodePrompt", () => {
  const p = episodePrompt("피타고라스");
  assert.ok(p.includes("너는 역사·과학 교양 만화 스토리보드 작가다. 대상 소스(예: `피타고라스.md`)"));
  assert.ok(p.includes("# 피타고라스-콘티"));
  assert.ok(p.includes("결과 전체를 `피타고라스-콘티.md` 파일로 저장하라. (예: `피타고라스.md` → `피타고라스-콘티.md`)"));
  assert.ok(p.includes("파일명(`피타고라스-콘티.md`)을 상단에 명시하고"));
  assert.ok(!p.includes("소피스트"));
  for (const t of ["\\(...\\)", "\\frac", "↔", "→"]) assert.ok(p.includes(t));
  assert.ok(!p.includes("${") && !p.includes("undefined"));
});

test("conceptPrompt", () => {
  const p = conceptPrompt("극한");
  assert.ok(p.startsWith("너는 수학 교육용 만화 스토리보드 작가다. 대상 소스(예: `극한.md`)"));
  assert.ok(p.includes("# 극한-콘티"));
  assert.ok(p.includes("(예: `극한.md` → `극한-콘티.md`)"));
  assert.ok(p.includes("5. 캐릭터 고정:"));
  assert.ok(!p.includes("미분계수"));
  for (const t of ["\\(...\\)", "\\frac", "↔", "→"]) assert.ok(p.includes(t));
  assert.ok(!p.includes("${") && !p.includes("undefined"));
});

test("buildComicPrompt wrapper", () => {
  assert.equal(buildComicPrompt("story", "소피스트.md"), episodePrompt("소피스트"));
  assert.equal(buildComicPrompt("concept", "미분계수"), conceptPrompt("미분계수"));
});

test("defaultMdFileName", () => {
  assert.equal(defaultMdFileName("sample-math.md", 3, 10), "sample-math_L3-L10.md");
  assert.equal(defaultMdFileName("", 1, 2), "document_L1-L2.md");
});

test("normalizeHtmlFileName", () => {
  assert.equal(normalizeHtmlFileName(" a/b "), "a_b.html");
  assert.equal(normalizeHtmlFileName("x.HTML"), "x.HTML");
  assert.equal(normalizeHtmlFileName("  "), "");
  assert.equal(normalizeHtmlFileName(".html"), "");
});

test("prompts ext argument", () => {
  assert.ok(episodePrompt("x", "html").includes("대상 소스(예: `x.html`)"));
  assert.ok(conceptPrompt("x", "html").includes("`x.html` → `x-콘티.md`"));
  assert.ok(episodePrompt("x", "html").includes("`x-콘티.md`"));
  assert.equal(episodePrompt("x"), episodePrompt("x", "md"));
  assert.ok(conceptPrompt("x").includes("`x.md` → `x-콘티.md`"));
});

test("normalizePdfFileName", () => {
  assert.equal(normalizePdfFileName(" a/b "), "a_b.pdf");
  assert.equal(normalizePdfFileName("x.PDF"), "x.PDF");
  assert.equal(normalizePdfFileName("소피스트.md"), "소피스트.pdf");
  assert.equal(normalizePdfFileName("  "), "");
  assert.equal(normalizePdfFileName(".pdf"), "");
});

test("prompts pdf ext", () => {
  const p = episodePrompt("피타고라스", "pdf");
  for (const t of [
    "대상 소스(예: `피타고라스.pdf`)",
    "(예: `피타고라스.pdf` → `피타고라스-콘티.md`)",
    "`피타고라스-콘티.md` 파일로 저장하라",
    "# 피타고라스-콘티",
    "PDF에 포함된 모든 이미지",
    "PDF p.",
  ])
    assert.ok(p.includes(t), t);
  assert.ok(!p.includes("${") && !p.includes("undefined"));
  const c = conceptPrompt("극한", "pdf");
  for (const t of ["(예: `극한.pdf` → `극한-콘티.md`)", "PDF에 포함된 모든 이미지", "5. 캐릭터 고정:"])
    assert.ok(c.includes(t), t);
  assert.ok(!c.includes("${") && !c.includes("undefined"));
  assert.ok(!episodePrompt("x").includes("PDF p."));
});

test("prompts md/html: original image placed as-is", () => {
  for (const ext of [undefined, "html"]) {
    for (const p of [episodePrompt("x", ext), conceptPrompt("x", ext)]) {
      for (const t of ["원본 이미지를 그대로", "독립된 1개 패널", "다시 그리지"]) assert.ok(p.includes(t), t);
      assert.ok(!p.includes("${") && !p.includes("undefined"));
    }
    assert.ok(!episodePrompt("x", ext).includes("원본 이미지를 기반으로 단독 클로즈업 컷에 그려야 할"));
    assert.ok(!conceptPrompt("x", ext).includes("원본 그래프·도형·다이어그램을 단독 클로즈업으로 선명하게 배치한 구도"));
  }
});

test("prompts pdf: unchanged image wording", () => {
  for (const p of [episodePrompt("x", "pdf"), conceptPrompt("x", "pdf")]) {
    assert.ok(p.includes("PDF p.<쪽번호> 그림 <순번>"));
    assert.ok(!p.includes("원본 이미지를 그대로"));
  }
  assert.ok(episodePrompt("x", "pdf").includes("원본 이미지를 기반으로 단독 클로즈업 컷에 그려야 할"));
  assert.ok(conceptPrompt("x", "pdf").includes("원본 그래프·도형·다이어그램을 단독 클로즈업으로 선명하게 배치한 구도"));
});

test("conceptPrompt: 만화다운 글씨체·말풍선 다양화 규칙 포함", () => {
  const c = conceptPrompt("극한");
  for (const t of ["6. 만화다운 글씨체·말풍선·연출", "강원교육모두체", "[일반]", "[생각]", "[외침]", "[나레이션]"]) {
    assert.ok(c.includes(t), t);
  }
});
