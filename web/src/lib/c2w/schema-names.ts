// c2w 가 읽고 쓰는 이름은 이 파일에만 둔다(docs/c2w-schema.md). 개념 마스터·순서 키는 p2c 의 KG 를 재사용한다.
export { KG } from "../p2c/schema-names.ts";

export const KG_C2W = {
  conceptAchievements: "kg.concept_achievements",
  indexConcept: "kg.book_index_concept_edges", // i2c 반영 테이블(is_active, is_primary)
  bookIndex: "kg.book_index",
  dictionary: "kg.dictionary",
  flashcards: "kg.flashcards",
  quizzes: "kg.quizzes",
  webtoons: "kg.concept_webtoons", // 게시 테이블
  workLog: "kg.work_log",
} as const;

export const P2C_RESULT = "p2c.problem_result"; // 대표 문제 선택(primary_concept_id 는 text)
export const P2C_DONE = ["auto_confirmed", "reviewed", "overridden"] as const;

export const C2W = {
  jobRun: "c2w.job_run",
  conceptJob: "c2w.concept_job",
  script: "c2w.script",
  modelCall: "c2w.model_call",
  asset: "c2w.asset",
  bible: "c2w.character_bible",
  review: "c2w.review",
  config: "c2w.config",
  webtoonDraft: "c2w.webtoon_draft", // 뷰어 편집 초안(개념당 1행)
} as const;
