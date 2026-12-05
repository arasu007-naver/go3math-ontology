# i2c (index2concepts) 스키마

카드 #236. 원문: `docs/specs/index2concepts.md`. 이름 상수는 `web/src/lib/i2c/schema-names.ts` 한 곳에만 둔다. 개념 마스터·교육과정 순서 키는 p2c 와 같다(`docs/p2c-schema.md`).

## 읽는 테이블 (KG, 읽기 전용, 2026-12-05 dev 실측 — 스펙 §2)

| 테이블 | 역할 | 컬럼 |
|---|---|---|
| `kg.book_index` | 색인 1행 = 바인딩 단위. PK `id`, UNIQUE(`book_stem`, `term`) | `id`, `book_stem`, `book_title`, `chapter_title`, `term`, `category`, `definition`, `formula`, `pages`, `created_at` |
| `kg.dictionary` | 딕셔너리. UNIQUE(`book_stem`, `term`) | `term`, `english_term`, `definition`, `formula`, `geometric_meaning`, `theorems`, `misconceptions`, `examples`, `prerequisites`, `subsequent_concepts`, `pages`, **`book_index_id`** |
| `kg.flashcards` | 플래시카드(유니크 키 없음) | `id`, `front`, `back`, `hint`, `formula`, `pages`, **`book_index_id`** |
| `kg.quizzes` | 퀴즈(서술형도 여기, `options` 빈 배열, 모범 답안은 `explanation`) | `id`, `question`, `options`, `correct_option_id`, `explanation`, `socratic_hints`, `pages`, **`book_index_id`** |
| `kg.math_concepts` | 개념 마스터 | `id`(bigint), `title`, `statement` |
| `kg.concept_unit_edges` | 개념-단원(`is_active AND is_primary`) | `concept_id`, `unit_id` |

- 연결 키는 색인명이다(`book_index_id`). JSON 원본의 `domain`(수학 내적/외적)은 DB 컬럼이 없어 `category` 로 구분한다.
  - 내적: 정의·정리·공식·성질·방법. 외적: 역사·유래, 교육과정·정책, 학습법, 문제해결 전략, 교수법, 응용·맥락, 태도·역량. 목록에 없는 category 는 내적.
- 묶음이 완전한 색인 = 딕셔너리가 `book_index_id` 로 연결된 색인(`--scope bundled`, dev 1,839건).

## 작업 스키마 `i2c` (`web/db/i2c-schema.sql`, `npm run db:i2c`)

| 테이블 | 설명 |
|---|---|
| `i2c.job_run` | 실행 기록. `kind`(plan/pilot/run_ids/run_all/retry_pending/judge), `cursor_index_id` |
| `i2c.concept_order` | 실행 시작 시 교육과정 순서 스냅샷. 관련 개념 병합·UI 정렬에만 쓴다 |
| `i2c.model_call` | 모든 모델 호출. `input_hash` = item.inputHash + candidate_set_hash + prompt_version + model. 성공 호출은 partial unique(멱등) |
| `i2c.index_result` | 색인당 1행. 상태(`pending`/`auto_confirmed`/`needs_review`/`reviewed`/`human_review`/`overridden`/`applied`/`skipped_no_term`), 두 모델 제안, JEV 선택, 최종 주·관련 개념(≤2), `unbound` |
| `i2c.manual_override` | 수동 수정 이력(`before`/`after`/`reason`/`actor`) |
| `i2c.pilot_label` | 파일럿 사람 정답(`primary_concept_id` null 허용) |
| `i2c.config` | 임계값·단가(key → jsonb) |

## 반영 테이블 `kg.book_index_concept_edges` (신규, §11.2)

`index_id`(→ `kg.book_index`), `concept_id`(→ `kg.math_concepts`), `is_primary`, `decision_source`, `job_run_id`, `is_active`, `superseded_at`, `superseded_by`, `created_at`, `updated_at`.
활성 주 엣지는 색인당 1개(`book_index_concept_primary_active`), 활성 (index_id, concept_id)는 유일(`book_index_concept_active`).
`apply` 는 기존 활성 엣지를 지우지 않고 비활성화한 뒤 새로 넣고, unbound 항목은 비활성화만 한다. 반영 후 `kg.work_log`(`category='book_index'`, `action='update'`)에 건수를 남긴다.

## 규칙 요약

- 한 색인 = 주 개념 0~1 + 관련 개념 0~2. 주 개념은 모델 `primary` 그대로(교육과정 순서로 뒤집지 않음).
- 두 모델의 주 개념이 같으면(둘 다 없음 포함) `auto_confirmed`. 다르면 JEV 가 A/B 중 하나를 고른다(confidence < 0.60 이면 `human_review`).
- `overridden`·`applied` 행은 재실행해도 바뀌지 않는다.
- CLI: `npm run i2c -- plan|run|retry-pending|judge|report|apply|p2c-bias`. 기본은 dev, dry-run. 운영은 `--env prod --write --confirm-prod`.
