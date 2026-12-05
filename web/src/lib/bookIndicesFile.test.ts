// 실행: node --experimental-strip-types --test src/lib/bookIndicesFile.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { chaptersFromBookFiles } from "./bookIndicesFile.ts";

test("장별 객체(수학독본 형식): 파일의 장 키를 단원명으로 쓰고 항목 안의 chapter_title 은 무시한다", () => {
  const { chapters, missingChapter } = chaptersFromBookFiles({
    indices: { 제1장: [{ term: "자연수", category: "정의", definition: "d", formula: "f", lines: [8] }], 제3장: [{ term: "방정식", chapter_title: "제 18 장 엉뚱한 제목" }] },
    dictionary: { 제1장: { 자연수: { term: "자연수", definition: "d" } }, 제3장: { 방정식: { term: "방정식", definition: "e" } } },
    flashcards: { 제1장: [{ front: "자연수", back: "b", term: "자연수", formula: "f" }], 제3장: [] },
    quizzes: { 제1장: [{ index: "자연수", question: "q", hints: ["h1", "h2", "h3"], answer: "a" }], 제3장: [] },
  });
  assert.deepEqual(missingChapter, []);
  assert.deepEqual(chapters.map((c) => c.n), [1, 3]);
  const [c1, c3] = chapters;
  assert.equal(c3.indices[0].chapter_title, "제3장");
  assert.deepEqual(c1.indices[0], { term: "자연수", chapter_title: "제1장", category: "정의", definition: "d", formula: "f" });
  assert.deepEqual(c1.dictionary[0], { term: "자연수", index: "자연수", chapter_title: "제1장", definition: "d", formula: null });
  assert.deepEqual(c1.flashcards[0], { index: "자연수", chapter_title: "제1장", front: "자연수", back: "b", hint: null, formula: "f" });
  assert.deepEqual(c1.quizzes[0], {
    index: "자연수", chapter_title: "제1장", question: "q", options: [], correct_option_id: 0, explanation: "a", socratic_hints: ["h1", "h2", "h3"],
  });
});

test("평평한 배열(이론수학대전 형식): term 으로 색인을 잇고 단원은 chapterOfTerm 으로 정한다", () => {
  const chapterOfTerm = new Map([["공리와 정리", "제2장"], ["작도", "제1장"]]);
  const { chapters, missingChapter } = chaptersFromBookFiles(
    {
      indices: [{ term: "작도" }, { term: "공리와 정리" }, { term: "새 용어" }],
      dictionary: [{ index: "3", term: "공리와 정리", definition: "d", formula: "f" }],
      flashcards: [{ index: "3", term: "공리와 정리", front: "F", back: "B", key_formula: "k", hint: "h" }],
      quizzes: [{ index: "3", term: "공리와 정리", question: "q", model_answer: "m", socratic_hints: ["a", "b", "c"] }],
    },
    chapterOfTerm
  );
  assert.deepEqual(missingChapter, ["새 용어"]);
  assert.deepEqual(chapters.map((c) => [c.n, c.indices.length]), [[1, 1], [2, 1]]);
  const c2 = chapters[1];
  assert.equal(c2.dictionary[0].index, "공리와 정리");
  assert.deepEqual(c2.flashcards[0], { index: "공리와 정리", chapter_title: "제2장", front: "F", back: "B", hint: "h", formula: "k" });
  assert.equal(c2.quizzes[0].explanation, "m");
  assert.deepEqual(c2.quizzes[0].socratic_hints, ["a", "b", "c"]);
});
