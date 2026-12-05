// 책 한 권의 색인·딕셔너리·플래시카드·서술형 퀴즈 JSON 4개를 색인 기준으로 kg 스키마에 넣는다 (/utilities 색인 zip 업로드와 같은 저장 규칙).
//   색인(kg.book_index)·딕셔너리는 (book_stem, 색인명) 로 덮어쓰고, 플래시카드·퀴즈는 들어오는 단원 단위로 교체한다.
//   딕셔너리·플래시카드·퀴즈는 색인명으로 book_index_id 를 잇는다. 파일에 없는 기존 색인·딕셔너리는 남는다.
//   평평한 배열 파일(장 정보 없음)은 같은 book_stem 의 기존 색인에서 색인명으로 단원을 찾는다.
// 사용: npm run db:import-book-indices -- <book_stem> <indices.json> <dictionary.json> <flashcard.json> <quizzes.json> [--apply]
//   --apply 가 없으면 DB 에 쓰지 않고 장별 개수만 보여 준다.
import fs from "node:fs";
import pg from "pg";
import { chaptersFromBookFiles } from "../src/lib/bookIndicesFile.ts";
import { getBookIndex, saveBookIndexChapters } from "../src/lib/dictionaryDb.ts";
import { indexKey } from "../src/lib/bookIndices.ts";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const [stemArg, ...paths] = args.filter((a) => a !== "--apply");
if (!stemArg || paths.length !== 4) {
  console.error("사용: db-import-book-indices <book_stem> <indices.json> <dictionary.json> <flashcard.json> <quizzes.json> [--apply]");
  process.exit(2);
}
const bookStem = stemArg.normalize("NFC").trim();
const [indices, dictionary, flashcards, quizzes] = paths.map((p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^﻿/, "")));

let chapterOfTerm: Map<string, string> | undefined;
if (Array.isArray(indices)) {
  const existing = await getBookIndex(bookStem);
  chapterOfTerm = new Map(existing.filter((r) => r.chapter_title).map((r) => [indexKey(r.term), r.chapter_title as string]));
}
const { chapters, missingChapter } = chaptersFromBookFiles({ indices, dictionary, flashcards, quizzes }, chapterOfTerm);
if (missingChapter.length) {
  console.error(`단원을 정할 수 없는 색인 ${missingChapter.length}개 (기존 '${bookStem}' 색인에 없음): ${missingChapter.slice(0, 20).join(", ")}`);
  process.exit(1);
}

for (const c of chapters) {
  const ch = c.indices[0]?.chapter_title ?? `제${c.n}장`;
  console.log(`${ch}: 색인 ${c.indices.length}, 딕셔너리 ${c.dictionary.length}, 플래시카드 ${c.flashcards.length}, 서술형 퀴즈 ${c.quizzes.length}`);
}
if (!apply) {
  console.log(`(dry-run) '${bookStem}' 에 쓰지 않았습니다. 쓰려면 --apply 를 붙이세요.`);
  process.exit(0);
}

const counts = await saveBookIndexChapters(bookStem, chapters);
console.log(`'${bookStem}' 저장 완료: ${JSON.stringify(counts)}`);

// 작업 이력 (/work-log). 실패해도 저장 결과는 그대로 둔다.
const chapterNos = chapters.map((c) => c.n);
const logs = [
  ["book_index", "색인", counts.indices, {}],
  ["dictionary", "딕셔너리", counts.dictionary, {}],
  ["flashcard", "플래시카드", counts.flashcards, { replaced: counts.replaced.flashcards }],
  ["descriptive_quiz", "서술형 퀴즈", counts.descriptiveQuizzes, { replaced: counts.replaced.quizzes }],
] as const;
const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
try {
  await client.connect();
  for (const [category, label, n, extra] of logs) {
    if (n <= 0) continue;
    await client.query(
      `INSERT INTO kg.work_log (category, action, summary, item_count, book_stem, detail, actor) VALUES ($1, 'create', $2, $3, $4, $5, 'system')`,
      [category, `${label} ${n}건 등록 (${bookStem}, 스크립트)`, n, bookStem, JSON.stringify({ chapters: chapterNos, unlinked: counts.unlinked, ...extra })]
    );
  }
} catch (e) {
  console.warn("작업 이력 기록 실패:", (e as Error).message);
} finally {
  await client.end().catch(() => {});
}
process.exit(0);
