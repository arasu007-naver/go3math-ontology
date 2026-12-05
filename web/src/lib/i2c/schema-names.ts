// i2c 가 읽고 쓰는 테이블·컬럼 이름은 이 파일에만 둔다(docs/i2c-schema.md). 개념 마스터·순서 키 이름은 p2c 와 같다.
export { KG } from "../p2c/schema-names.ts";

export const I2C = {
  jobRun: "i2c.job_run",
  conceptOrder: "i2c.concept_order",
  modelCall: "i2c.model_call",
  indexResult: "i2c.index_result",
  manualOverride: "i2c.manual_override",
  pilotLabel: "i2c.pilot_label",
  config: "i2c.config",
  embeddingCache: "e2c.embedding_cache", // e2c·p2c 와 같이 쓴다
} as const;

// 색인 묶음(읽기 전용). 컬럼은 web/db/schema.sql 과 같다.
export const BOOK = {
  index: "kg.book_index",
  dictionary: "kg.dictionary",
  flashcards: "kg.flashcards",
  quizzes: "kg.quizzes",
  workLog: "kg.work_log",
  edges: "kg.book_index_concept_edges", // 반영 대상(신규)
  link: "book_index_id",
} as const;

export const BOOK_INDEX_COLS = ["id", "book_stem", "book_title", "chapter_title", "term", "category", "definition", "formula", "pages"] as const;
export const DICTIONARY_COLS = [
  "term", "english_term", "definition", "formula", "geometric_meaning", "theorems", "misconceptions", "examples", "prerequisites", "subsequent_concepts", "pages",
] as const;
export const FLASHCARD_COLS = ["id", "front", "back", "hint", "formula", "pages"] as const;
export const QUIZ_COLS = ["id", "question", "options", "correct_option_id", "explanation", "socratic_hints", "pages"] as const;

// §2.1 category → 내적/외적
export const INTERNAL_CATEGORIES = ["정의", "정리", "공식", "성질", "방법"];
export const EXTERNAL_CATEGORIES = ["역사·유래", "교육과정·정책", "학습법", "문제해결 전략", "교수법", "응용·맥락", "태도·역량"];

// 실행 범위: 딕셔너리가 book_index_id 로 연결된 색인(묶음 완비)
export const BUNDLED_SQL = `EXISTS (SELECT 1 FROM ${BOOK.dictionary} d WHERE d.${BOOK.link} = b.id)`;
