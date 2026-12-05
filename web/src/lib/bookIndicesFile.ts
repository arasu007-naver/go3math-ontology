// 책 한 권 분량의 색인 4종 JSON(indices·dictionary·flashcard·quizzes)을 saveBookIndexChapters 가 받는 장별 한 벌로 바꾼다.
// DB 에 의존하지 않는 순수 함수. 두 가지 파일 형식을 받는다.
//   장별 객체: { "제n장": [...] } (dictionary 는 { "제n장": { 색인명: {...} } }) — 단원명은 장 키를 쓴다.
//     (항목 안의 chapter_title 은 엉뚱한 장 제목이 섞여 있어 쓰지 않는다)
//   평평한 배열: [...] — 단원은 chapterOfTerm(색인명 → 단원명)으로 정한다. 없으면 missingChapter 로 돌려준다.
// 색인과의 연결 키는 term 이다(평평한 배열의 index 는 번호인 경우가 있다). 없으면 index 를 쓴다.
import { indexKey } from "./bookIndices.ts";
import type { BookIndexChapter } from "./dictionaryDb.ts";

type Raw = Record<string, unknown>;
export type BookFiles = { indices: unknown; dictionary: unknown; flashcards: unknown; quizzes: unknown };

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
const keyOf = (it: Raw) => indexKey(it.term) || indexKey(it.index);
const chapterNo = (title: string) => Number(/\d+/.exec(title)?.[0] ?? 0);

const toIndex = (it: Raw, ch: string) => ({
  term: keyOf(it), chapter_title: ch, category: text(it.category), definition: text(it.definition), formula: text(it.formula),
});
const toDictionary = (it: Raw, ch: string) => ({
  term: keyOf(it), index: keyOf(it), chapter_title: ch, definition: text(it.definition) ?? "", formula: text(it.formula),
});
const toFlashcard = (it: Raw, ch: string) => ({
  index: keyOf(it), chapter_title: ch, front: text(it.front) ?? "", back: text(it.back) ?? "",
  hint: text(it.hint), formula: text(it.formula) ?? text(it.key_formula),
});
const toQuiz = (it: Raw, ch: string) => ({
  index: keyOf(it), chapter_title: ch, question: text(it.question) ?? "", options: [], correct_option_id: 0,
  explanation: text(it.answer) ?? text(it.model_answer) ?? "",
  socratic_hints: Array.isArray(it.socratic_hints) ? it.socratic_hints : Array.isArray(it.hints) ? it.hints : [],
});

// 파일 하나를 [단원명, 항목] 목록으로 편다
function flatten(data: unknown, chapterOfTerm?: Map<string, string>): [string | undefined, Raw][] {
  if (Array.isArray(data)) return (data as Raw[]).map((it) => [chapterOfTerm?.get(keyOf(it)), it]);
  if (data && typeof data === "object") {
    return Object.entries(data as Record<string, unknown>).flatMap(([ch, v]) =>
      (Array.isArray(v) ? v : Object.values(v as Record<string, unknown>)).map((it) => [ch.normalize("NFC").trim(), it as Raw] as [string, Raw])
    );
  }
  throw new Error("색인 파일은 배열 또는 장별 객체여야 합니다.");
}

export function chaptersFromBookFiles(files: BookFiles, chapterOfTerm?: Map<string, string>) {
  const byChapter = new Map<string, BookIndexChapter>();
  const missingChapter = new Set<string>();
  const add = (kind: keyof BookFiles, map: (it: Raw, ch: string) => Raw) => {
    for (const [ch, it] of flatten(files[kind], chapterOfTerm)) {
      if (!ch) {
        missingChapter.add(keyOf(it));
        continue;
      }
      if (!byChapter.has(ch)) byChapter.set(ch, { n: chapterNo(ch), indices: [], dictionary: [], flashcards: [], quizzes: [] });
      byChapter.get(ch)![kind].push(map(it, ch));
    }
  };
  add("indices", toIndex);
  add("dictionary", toDictionary);
  add("flashcards", toFlashcard);
  add("quizzes", toQuiz);
  const chapters = [...byChapter.values()].sort((a, b) => a.n - b.n);
  return { chapters, missingChapter: [...missingChapter] };
}
