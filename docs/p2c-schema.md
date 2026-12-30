# p2c 스키마 조사 결과 (problem2concepts, 카드 #207)

기출문제 → 개념(주 1 + 보조 0~2) 연동(p2c)이 읽고 쓰는 이름의 확정판이다. 이름 상수는 `web/src/lib/p2c/schema-names.ts` 한 곳에만 둔다. 2026-11-29 dev DB 에서 조사했다.

## 스펙 placeholder → 실제 이름

| Placeholder | 실제 |
|---|---|
| `<<PROBLEM_TABLE>>` | MariaDB `mathdb.question_units`, PK `id`(int). 문제 `raw_statement`, 해답 `raw_note_statement` (HTML, backtick AsciiMath) |
| `<<PROBLEM_META_COLS>>` | 연도 `release_year`, 시행월 `release_month`, 시험 `subscriber`(+월로 수능/모평/학평 판정), 과목 `apply_type`, 문항번호 `q_order`, 배점 `q_point`, 사용 여부 `is_on`. 대상 필터 `subject_type='MATH' AND is_on=1` |
| `<<LEGACY_PROBLEM_CONCEPT_TABLE>>` | **없음**(카드·코드·DB 에서 확인되지 않음). legacy 힌트는 빈 배열, `hint_conflict` 는 계산 함수만 둔다 |
| `<<LEGACY_TO_REP_MAP>>` | `l2o.dedupe_member` → `l2o.dedupe_group` → `l2o.migration_result.kg_concept_id` (힌트 테이블이 없어 지금은 쓰지 않음) |
| `<<KG_CONCEPT>>` | `kg.math_concepts`: `id`(bigint), `title`, `statement`. 별도 활성 플래그는 없고, 활성 단원 연결이 있는 개념만 쓴다 |
| `<<KG_CONCEPT_UNIT>>` | `kg.concept_unit_edges` (`is_active AND is_primary`) — 고등(`L4-H*`) 개념 423개, 개념마다 1개 |
| `<<KG_ORDER_FIELDS>>` | **개념 마스터에 순서 필드가 없다.** 아래 "교육과정 순서 키" 규칙으로 계산해 `p2c.concept_order` 에 스냅샷한다 |
| `<<KG_PROBLEM_LINK>>` | `kg.problems`(`legacy_question_unit_id` = `question_units.id`), `kg.problem_concept_edges`, `kg.problem_unit_edges` (`web/db/problems-schema.sql`). 아래 "KG 반영" 참고 |

## 교육과정 순서 키 (`OrderKey`, D8)

`[학교급, 학년, 학기, 과목 순서, 단원 번호, 단원 내 개념 순서]`

중등 개념(`L3-MID*`)과 수리논술 개념(`L4-ESSAY*`, 과목 `L3-ESSAY-MATH`, 과목 순서 8)은 개념 검색 독에서 직접 지정할 때만 쓴다. 독은 영역(`L1-*`)을 기초 과목으로, 수리논술을 논술 묶음으로 보여 준다. 파이프라인 후보는 지금처럼 고등만 쓴다.

| 자리 | 값 | 출처 |
|---|---|---|
| 학교급 | 중등 = 2, 고등 = 3 | 단원 id 접두 `L3-MID` / `L4-H` |
| 학년, 학기 | 중등: 단원 `props.grade`, 0 / 고등: 0, 0 | 2022 고등 선택과목은 학년·학기가 고정되지 않아 과목 순서로 대신한다 |
| 과목 순서 | 과목 노드 `props.order` (공통수학1=1, 공통수학2=2, 대수=3, 미적분Ⅰ=4, 확률과 통계=5, 미적분Ⅱ=6, 기하=7). 중등은 영역 노드 `props.order` | `kg.nodes` `L3-HIGH-*`, 단원과 `HAS_CHILD`. 중등은 `L1-*` → `L2-*-PRE` → `L3-MID*` |
| 단원 번호 | 단원 노드 `props.order` (52개 모두 있음) | `kg.nodes` level `L4-H*` |
| 단원 내 개념 순서 | 같은 단원 안 선수관계 그래프의 깊이(선수 개념이 없으면 1, 있으면 가장 긴 선수 사슬 길이 + 1) | `kg.concept_prerequisites` (src 가 앞, `/utilities` 개념 정렬 결과) |

- 깊이가 같은 개념(서로 선후가 없는 개념)은 같은 키를 가진다. 주 개념 후보가 동순위면 conceptId 오름차순으로 정하고 `order_tie`(정보용).
- 단원 연결·단원 순서·과목 순서 중 하나라도 없으면 그 개념은 순서 누락 → 문제는 `human_review`(`order_missing`).
- 선택과목 간 순서(D8 대안)는 과목 `props.order` 를 그대로 쓴다(확률과 통계 5 < 미적분Ⅱ 6 < 기하 7).

## 시험 과목 → KG 과목 범위

e2c 와 같은 매핑(`web/src/lib/e2c/subjectMap.ts`, `p2c.config` key `subject_map` 으로 덮어쓰기).

| apply_type | KG 단원 접두 | 개념 수 |
|---|---|---|
| COMMON (2028 수능 공통) | `L4-HALG`, `L4-HCAL1` | 68 + 52 |
| CALCULUS | `L4-HCAL2` | 47 |
| STATISTICS | `L4-HPS` | 22 |
| GEOMETRY | `L4-HGEO` | 52 |
| GA_TYPE, NA_TYPE, A_TYPE, B_TYPE, null | 없음 → 고등 전체에서 임베딩 상위 N, `candidate_fallback` | 423 |

선택과목 문항도 공통 범위 개념을 쓰는 일이 많아, 선택과목 매핑은 `p2c.config` 에서 넓힐 수 있게 둔다.

## 접속(.env)

| 스펙 이름 | 없을 때 쓰는 기존 이름 |
|---|---|
| `LEGACY_MARIADB_URL` | `MARIADB_DSN` |
| `KG_DATABASE_URL_DEV` / `KG_DATABASE_URL_PROD` | `DATABASE_URL`, `PG*` (dev 만) |

## p2c 스키마 (Postgres, `web/db/p2c-schema.sql`, `npm run db:p2c`)

`p2c.job_run`, `p2c.concept_order`, `p2c.model_call`, `p2c.problem_result`, `p2c.manual_override`, `p2c.pilot_label`, `p2c.config`. 임베딩 캐시는 e2c 의 `e2c.embedding_cache` 를 같이 쓴다. `problem_id` 는 `question_units.id`.

## Open Decision

1. (해결) 문제·관계는 `kg.problems` 계열 테이블에 둔다. `p2c apply` 가 반영한다. 아래 "KG 반영".
2. legacy 문제–개념 연결 테이블이 없어 힌트(`legacyHints`)·`hint_conflict` 는 비활성이다.
3. 단원 내 개념 순서를 선수관계 깊이로 계산했다. 사람이 정한 단원 내 순서 필드가 생기면 `schema-names.ts` 의 순서 쿼리만 바꾼다.

## KG 반영 (`apply`)

`npm run p2c -- apply [--write] [--ids 1,2] [--subject …] [--year …] [--limit N]`. 기본은 dry-run 이고, 운영은 `--env prod --write --confirm-prod` 가 모두 있어야 쓴다. `kg.problems` 계열 테이블이 없는 DB 에서는 종료 코드 3 으로 거부한다(dev: `npm run db:setup-problems`).

- 대상: `p2c.problem_result` 의 `auto_confirmed`, `reviewed`, `overridden`. 반영하면 `applied` 로 바뀌어 다음 실행의 대상에서 빠진다.
- 문제: `question_units` 문항마다 `kg.problems` 1행(`external_id='QU-<id>'`, `section_type='exam'`, `school_level='high'`). `legacy_question_unit_id` 로 upsert 해 중복이 생기지 않는다. 정답이 없으면 `answer_md='정답 미등록'`, `meta.answerMissing=true`.
- 개념: 주 개념은 `primary_concept`, 보조(0~2)는 `secondary_concept`. `source='p2c'`, `judged_by='p2c:<agreement|jev|manual>'`, JEV 로 정한 것은 `confidence` 도 남긴다.
- 단원: 주 개념의 단원(`final_unit_id`)에 `exam_unit` 으로 연결한다.
- 분류가 바뀐 문제를 다시 반영하면 옛 p2c 연결은 지우지 않고 비활성화한다(`superseded_by` = 새 주 개념 연결).
- 이미 다른 경로(교재 적재)로 들어온 문제는 본문·단원을 바꾸지 않고 개념 연결만 더한다. p2c 가 만들지 않은 개념 연결이 있고 분류 결과와 다르면 건드리지 않고 "충돌"로 보고한다. 사람이 개념 연결을 고쳤거나 단원 문제로 옮긴 문제도 같아서, 끊은 개념에 다시 붙지 않는다.
- 건너뛴 문항(원본 없음, 주 개념 없음, KG 에 없는 개념, 비활성 문제, 충돌)은 상태를 그대로 두어 원인을 고친 뒤 다시 실행할 수 있다.
- 200문항마다 트랜잭션을 나눈다. 중간에 실패하면 그 묶음만 되돌리고, 다시 실행하면 이어서 반영한다. 이력은 `kg.work_log`(`category='problem'`)에 남는다.
- `apply --write` 가 끝나면(중간에 실패해도) `REDIS_*` 설정이 가리키는 그래프 화면 캐시를 비운다. 설정이 없거나 Redis 에 닿지 못하면 화면의 Cache KG 로 갱신한다.
- 실제 Postgres 테스트: `P2C_TEST_PG_URL=postgres://…@127.0.0.1:5432/<이름>_test npm run test:p2c`. 없으면 그 테스트만 건너뛴다. 해당 DB 의 `kg`·`p2c` 스키마를 지우고 다시 만드므로 로컬의 `*_test` DB 만 받는다.

## Batch 모드 (`--batch`, D6)

- Gemini·Claude 추출을 Batch API 로 보낸다(둘 다 50% 할인). JEV 는 Batch 가 없어 불일치 문항만 realtime 으로 부른다.
  - Claude: Anthropic Message Batches(`messages.batches`), `custom_id = p<problemId>`. 후보 블록의 `cache_control` 은 Batch 에서도 그대로 보낸다.
  - Gemini: `models/<model>:batchGenerateContent` inline 요청, `metadata.key = <problemId>`, 상태는 `GET /v1beta/<batch name>`.
- 묶음(`P2C_BATCH_SIZE`, 기본 500문항)마다: 캐시에 없는 추출만 제출 → 끝날 때까지 폴링(`P2C_BATCH_POLL_MS`, 기본 30초, 최대 26시간) → 성공은 `model_call` 에 Batch 단가로 저장(`request_summary.batchId`) → 같은 `input_hash` 라 러너가 캐시로 재사용한다.
- Batch 는 1회 재요청을 하지 않는다. 실패·스키마 위반·누락 항목은 `error='batch:<사유>'` 로 기록하고, 러너가 realtime(1회 재요청 포함)으로 다시 부른다.
- 진행 중인 batch id 는 `p2c.job_run.batch_state` 에 둔다. Ctrl-C 로 멈춘 뒤 `--resume <job id>` 하면 다시 제출하지 않고 그 batch 를 기다린다.
