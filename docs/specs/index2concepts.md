# index2concepts — 색인 → 개념 바인딩 스펙 (v1.0)

> 대상: Claude(코딩 에이전트). 이 문서만으로 구현할 수 있도록 작성했다. 비밀값은 코드·문서·DB에 넣지 않고 `.env`의 변수 이름만 쓴다. **사용자 지시 없이 배포·push·운영 DB 반영 금지.**
> 흐름은 `problem2concepts`(p2c)와 같다: Gemini·Claude가 각각 바인딩하고, 주 개념이 같으면 확정, 다르면 JEV가 둘 중 하나를 고른다. 어댑터·JEV 클라이언트·상태·CLI·검토 UI 패턴은 p2c를 재사용한다.
> 조사 기준: `go3math-ontology` origin/main `aae4371`(PR #9, 색인 JSON 적재), 2026-12-05 dev DB 읽기 전용 조회. 로컬 `main`은 당시 이 커밋보다 2개 뒤처져 있었다.

## 0. 요약
- 위치: `go3math-ontology` 프로젝트(Next.js App Router). 작업 스키마는 `i2c`(KG PostgreSQL), CLI `npm run i2c`, 검토 페이지 `/index2concepts`.
- 소스: 이미 KG에 들어 있는 색인(`kg.book_index`). 각 색인에 딕셔너리·플래시카드·서술형 퀴즈가 `book_index_id`로 한 묶음으로 붙어 있다. **읽기 전용**(색인 본문은 수정하지 않음).
- 대상: `kg.math_concepts`(활성 주 단원 연결이 있는 개념). 2026-12-05 dev 기준 530개, 이 중 고등 단원(`L4-H*`) 427개.
- 한 색인은 **주 개념 0 또는 1개 + 관련 개념 0~2개**(합계 최대 3개)에 바인딩한다. 주 개념은 "이 색인 항목이 가리키는 개념"이며, p2c와 달리 교육과정 순서로 다시 고르지 않는다(§5.2).
- 흐름
  1. 색인 한 건의 묶음(용어, 색인 정의, 딕셔너리, 플래시카드, 퀴즈)을 만든다.
  2. 같은 개념 후보 목록을 **Gemini API**와 **Claude API**에 같은 프롬프트로 보낸다.
  3. 각 모델이 주 개념 0~1개와 관련 개념 0~2개를 고른다.
  4. 두 모델의 **주 개념이 같으면**(둘 다 없음 포함) `auto_confirmed`.
  5. **다르면 JEV**에 색인 묶음과 두 제안을 보내고, JEV가 **둘 중 하나**를 고른다(`needs_review` → `reviewed`).
- JEV = TypeSafe 판정 모델 Jev. 기존 `web/src/lib/p2c/adapters/jev.ts`를 재사용한다.

### 0.1 흐름도
```
[0] 전처리: 색인 + 딕셔너리 + 플래시카드 + 퀴즈 묶음, input_hash
      │
[1] 개념 후보 목록 생성(코드, 두 모델 공통)
      │
[2] Gemini ──┐ (병렬, 같은 프롬프트·후보, 주 0~1 + 관련 0~2)
    Claude ──┘
      │
[3] 비교 (주 개념 id 일치 여부. 교육과정 순서로 주 개념을 바꾸지 않음)
      ├─ 주 개념 같음(둘 다 없음 포함) ─► auto_confirmed (관련 개념 병합 §5.3)
      ├─ 주 개념 다름 ─► needs_review ─► JEV Choice(제안 A | 제안 B) ─► reviewed
      │                                    └─ JEV 실패·낮은 확신도 ─► human_review
      └─ 한 모델 이상 최종 실패 ─► 재시도 대기 ─► 한도 초과 시 human_review
      │
[검토 UI] human_review 처리, 수동 수정(overridden, 이력 보존)
[apply] kg.book_index_concept_edges 에 반영 (신규 테이블)
```

## 1. 목표 / 비목표
**목표**
1. 색인마다 주 개념 0~1개, 관련 개념 0~2개를 `kg.math_concepts.id`로 확정한다.
2. 딕셔너리 정의·플래시카드·퀴즈를 함께 넣어 단서 부족으로 인한 오분류를 줄인다.
3. 두 모델이 합의하면 자동 확정, 불일치일 때만 JEV를 호출한다.
4. 모든 모델 호출의 원본 출력·버전·토큰·비용을 덮어쓰지 않고 기록한다.
5. 멱등 재실행, 중단 후 재개, 수동 수정 보존.
6. 파일럿(사람 라벨 100~200건, 도서·내적/외적 범주를 고르게) 후 전체 실행.

**비목표**
- 색인·딕셔너리·플래시카드·퀴즈 본문 수정, MariaDB 쓰기.
- 개념 마스터·교육과정 순서 편집.
- 기출문제 연동(p2c). p2c 결과는 모델 정확도 추정에만 쓴다(§16).
- 묶음이 없는 색인을 새로 추출하는 작업(NotebookLM 재실행).

## 2. 실제 스키마 (조사 결과, 2026-12-05)
placeholder는 쓰지 않는다. 이름 상수는 `lib/i2c/schema-names.ts` 한 곳에만 둔다. 개념 마스터·순서 키는 p2c와 같다(`docs/p2c-schema.md`, `lib/p2c/schema-names.ts`의 `KG`).

### 2.1 색인 묶음 (이미 KG에 있음)
| 테이블 | 역할 | 주요 컬럼 |
|---|---|---|
| `kg.book_index` | 색인 1행 = 바인딩 단위. PK `id`, UNIQUE(`book_stem`, `term`) | `book_stem`, `book_title`, `chapter_title`, `term`, `category`, `definition`, `formula`, `pages`, `created_at` |
| `kg.dictionary` | 딕셔너리. UNIQUE(`book_stem`, `term`) | `term`, `english_term`, `definition`, `formula`, `geometric_meaning`, `theorems`, `misconceptions`, `examples`, `prerequisites`, `subsequent_concepts`, `pages`, **`book_index_id`** |
| `kg.flashcards` | 플래시카드(유니크 키 없음, 단원 단위로 교체 저장) | `front`, `back`, `hint`, `formula`, `pages`, **`book_index_id`** |
| `kg.quizzes` | 퀴즈. 서술형도 이 테이블에 둔다(`options` 빈 배열, 모범 답안은 `explanation`) | `question`, `options`, `correct_option_id`, `explanation`, `socratic_hints`, `pages`, **`book_index_id`** |

- 연결 키는 색인명이다. 적재 스크립트(`web/scripts/db-import-book-indices.ts`, `saveBookIndexChapters`)가 `index`/`term`을 `indexKey`(NFC·trim)로 정규화해 `book_index_id`를 붙인다.
- JSON 원본의 `domain`(`수학 내적`/`수학 외적`)은 **DB 컬럼이 없다**. 범주는 `category`로 구분한다. 내적: 정의·정리·공식·성질·방법. 외적: 역사·유래, 교육과정·정책, 학습법, 문제해결 전략, 교수법, 응용·맥락, 태도·역량.
- 개념 연결 테이블은 **아직 없다**. 반영 대상은 이 스펙의 `kg.book_index_concept_edges`(§11.2).

### 2.2 개념 마스터 (p2c와 동일)
- `kg.math_concepts`: `id`(bigint), `title`, `statement`. 활성 플래그 없음. 활성 주 단원 연결이 있는 개념만 후보로 쓴다.
- `kg.concept_unit_edges` (`is_active AND is_primary`): 개념마다 단원 1개.
- 교육과정 순서 키는 p2c와 같이 계산해 `i2c.concept_order`에 스냅샷한다(관련 개념 병합·표시용. 주 개념을 뒤집지 않음).

### 2.3 dev DB 수량 (읽기 전용, 2026-12-05)
| `book_stem` | 색인 | 딕셔너리(연결됨) | 플래시카드(연결됨) | 퀴즈(연결됨) |
|---|---:|---:|---:|---:|
| 수학독본 | 752 | 752 | 786 | 786 |
| 이론수학대전색인 | 751 | 751 | 758 | 758 |
| PSS | 336 | 336 | 343 | 343 |
| 이론 수학 대전 | 439 | 0 (행은 384, `book_index_id` 없음) | 0 (432, 미연결) | 0 (574, 미연결) |
| 수학독본 (6) | 201 | 0 | 0 | 0 |
| 합계 | 2,479 | — | — | — |

- 묶음이 완전한 색인(딕셔너리가 `book_index_id`로 연결됨): **1,839건**(수학독본 + 이론수학대전색인 + PSS). 묶음 없는 색인 640건.
- 연결 완료 묶음에서 색인당 플래시카드·퀴즈 개수 중앙값 1, 최대 3. 퀴즈는 모두 서술형(`options` 없음).
- 같은 날 22:00(Asia/Seoul)에 스크립트로 수학독본·이론수학대전색인을 넣었고, 22:31에 이론수학대전색인 제1장 "수학과 무관" 68건을 삭제했다는 작업 이력이 있다.
- `kg.math_concepts` 530개, 활성 주 단원 530개, 고등(`L4-H*`) 427개. `school_type`은 대부분 비어 있어 후보 필터에 쓰지 않는다.

## 3. 환경변수와 보안
`.env`에서만 읽는다. **CLI 인자·프롬프트 입력으로 키를 받지 않는다.** `.env`는 `.gitignore`에 등록하고 `.env.example`에는 이름만 둔다. p2c와 같은 키를 쓴다.

| 이름 | 용도 |
|---|---|
| `KG_DATABASE_URL_DEV`, `KG_DATABASE_URL_PROD` | 없으면 `DATABASE_URL` 또는 `PG*`(dev만, p2c와 동일) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini 바인딩 |
| `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` | Claude 바인딩 |
| `JEV_API_KEY`, `JEV_MODEL` | JEV 판정. 없으면 `JEV_KEY` |
| `EMBEDDING_MODEL` | 후보 축소(p2c·e2c 캐시 `e2c.embedding_cache` 재사용) |
| `I2C_MAX_CANDIDATES` | 개념 후보 상한(기본 40) |
| `I2C_CONCURRENCY_{GEMINI,CLAUDE,JEV}` | 없으면 `P2C_CONCURRENCY_*`(기본 4) |
| `I2C_BUDGET_USD` | 실행당 비용 상한. 초과 예상 시 시작 거부, 실행 중 초과 시 `paused` |

**보안 규칙** (p2c `lib/p2c/mask.ts` 재사용)
- 키는 로그·리포트·DB·캐시·에러 메시지에 남기지 않는다. `Authorization`, `x-api-key`, `x-goog-api-key`, `key=` 쿼리, `.env` 값과 일치하는 문자열 → 앞 4자 + `****`.
- `model_call.raw_response`에는 응답 본문만 저장하고 요청 헤더는 저장하지 않는다.
- 키가 없으면 해당 어댑터는 `error='not_configured'`로 기록하고 §7 실패 규칙을 따른다.
- 기본은 dev DB, dry-run이다. 운영 쓰기는 `--env prod --write --confirm-prod`가 모두 있어야 한다.

## 4. 입력 준비
### 4.1 묶음 `buildIndexInput(indexId)`
```ts
interface IndexInput {
  indexId: number;                 // kg.book_index.id
  bookStem: string;
  bookTitle?: string;
  chapterTitle?: string;
  term: string;
  category?: string;               // 정의/정리/… 또는 외적 범주
  domain: "math_internal" | "math_external"; // category로 계산, §2.1
  indexDefinition?: string;
  formula?: string;
  pages: number[];
  dictionary: null | {
    definition: string; englishTerm?: string; formula?: string;
    geometricMeaning?: string; theorems: unknown[]; misconceptions: string[];
    examples: unknown[]; prerequisites: string[]; subsequent: string[];
  };
  flashcards: { front: string; back: string; hint?: string; formula?: string }[];
  quizzes: { question: string; answer: string; hints: string[]; isDescriptive: boolean }[];
  truncated: boolean;
  bundleIncomplete: boolean;       // 딕셔너리·카드·퀴즈가 모두 없음
  inputHash: string;               // sha256(정규화된 묶음 JSON)
}
```
- 텍스트는 NFC 정규화, HTML 제거, backtick 수식은 그대로 둔다.
- 퀴즈 `answer` = `kg.quizzes.explanation`. 객관식이면(options 길이 > 0) 정답 선택지 텍스트도 붙인다.
- 플래시카드·퀴즈는 `id` 오름차순, 최대 각 5개(넘으면 앞 5개 + `truncated=true`).
- 딕셔너리 `examples`는 최대 2개, 각 200자. `theorems`는 이름+설명만, 항목당 200자.
- 묶음 전체 6,000자를 넘으면 퀴즈 답안·플래시카드 뒷면·딕셔너리 부가 필드 순으로 줄이고 중략 표시, `truncated=true`.
- 용어가 비면 `skipped_no_term`. 묶음이 없으면(`bundleIncomplete`) 색인의 `definition`/`formula`만 넣고 `bundle_incomplete` 사유를 붙인 채 진행한다(기본 실행 범위에서는 제외, §12).

### 4.2 개념 후보 목록(코드, 두 모델 공통)
1. 활성 주 단원 연결이 있는 `kg.math_concepts`를 모은다(기본 전체 530개, D8에서 고등만으로 좁힐 수 있음).
2. `I2C_MAX_CANDIDATES`(기본 40)를 넘으면 임베딩 유사도(묶음 텍스트 vs `title` + `statement`) 상위 N개.
3. 용어·영문 용어와 `title`이 정규화 후 일치하는 개념은 유사도와 무관하게 포함한다.
- 형식: `{ id: String(conceptId), text: "과목 > 단원 > 개념명 — 한 줄 정의" }`. 정렬은 conceptId 오름차순(교육과정 순서로 정렬하지 않음).
- `candidate_set_hash = sha256(정렬된 id 목록)`. **두 모델은 반드시 같은 목록을 받는다.**

## 5. 바인딩과 일치 판정
### 5.1 모델별 바인딩(Gemini·Claude, 병렬)
- 각 모델은 후보 목록에서만 고른다.
  - `primary`: 이 색인이 가리키는 개념 **0 또는 1개**. 색인 용어와 같은 개념, 또는 정의가 그 개념을 직접 설명할 때만 고른다. 없으면 `null`.
  - `secondary`: 풀이·연관에 쓰이는 관련 개념 0~2개. `primary`와 중복 금지.
- 개념마다 근거 위치(`INDEX`/`DICT`/`FC1`/`Q1` …)와 0~1 확신도를 준다(§9).
- 검증(코드): 후보 밖 id, 중복, 관련 개념 3개 이상, primary가 배열인 경우 → 1회 재요청 → 다시 실패하면 그 모델은 실패.

### 5.2 p2c와의 차이 (주 개념을 코드가 다시 고르지 않음)
기출문제(p2c)는 "풀이에 쓰인 개념 중 교육과정상 가장 마지막"이 주 개념이라 코드가 `rankByCurriculum`으로 순서를 정한다. 색인은 용어 자체가 한 개념인 경우가 많다. 관련 개념으로 더 뒤 학년 개념이 섞이면, 같은 함수를 쓰면 주 개념이 바뀐다. **모델이 고른 `primary`를 그대로 주 개념으로 쓴다.** 순서 키는 관련 개념 병합·검토 UI 정렬에만 쓴다.

### 5.3 일치와 자동 확정
"같다"의 정의(기본, D1): **정규화한 주 개념 id가 같다.** 둘 다 `null`(해당 개념 없음)도 일치로 보고 `auto_confirmed`, `decision_source='agreement'`, 바인딩 없음(`unbound=true`).
- 관련 개념 병합(주 개념이 있을 때만, D2)
  1. 두 모델이 낸 관련 개념의 합집합에서 주 개념을 뺀다.
  2. 정렬: 두 모델 모두 낸 개념 먼저 → 그다음 교육과정 순서 내림차순 → conceptId.
  3. 상위 2개를 관련 개념으로 한다.
- 주 개념만 같고 관련 개념이 달라도 자동 확정한다(병합 규칙을 적용).

## 6. JEV 판정 (주 개념 불일치 시)
p2c §6과 같다. 어댑터·요청 형식은 `docs/jev-api.md`(p2c, 2026-11-29 확인)를 따른다.

- 선택 범위는 **두 모델 제안뿐**이다. 옵션 이름은 모델명을 숨긴 `A`/`B`. 배정은 `hash(indexId)` 홀짝, 매핑은 `jev_option_map`에 저장.
- `state`에는 색인 묶음(용어, 범주, 정의, 카드·퀴즈 요약)을 넣고, `criteria`에는 각 제안의 주/관련 개념 텍스트를 넣는다. 주 개념이 없는 제안은 "해당 개념 없음"으로 적는다.
- 결과: `choice`의 제안을 채택(`decision_source='jev'`, `status='reviewed'`).
- `choice`가 옵션 밖이면 1회 재요청 → 실패 시 `human_review`(`jev_invalid`).
- `confidence < jev_min_confidence`(기본 0.60, D3) → 결과는 저장하되 `human_review`(`jev_low_conf`).
- 429/5xx/timeout 재시도 후 실패 또는 미설정 → `human_review`(`jev_failed`).

## 7. 상태와 실패 처리
### 7.1 상태(`i2c.index_result.status`)
| 상태 | 의미 | 다음 |
|---|---|---|
| `pending` | 대기 또는 재시도 대기 | 바인딩 실행 |
| `auto_confirmed` | 주 개념 일치(없음 포함) | 반영 대상 |
| `needs_review` | 주 개념 불일치, JEV 대기 | JEV 호출 |
| `reviewed` | JEV가 제안 선택 완료 | 반영 대상 |
| `human_review` | 사람 확인 필요 | 검토 UI |
| `overridden` | 사람이 수정 | 반영, 재실행이 덮어쓰지 않음 |
| `applied` | `kg.book_index_concept_edges` 반영 완료 | — |
| `skipped_no_term` | 용어 없음 | 제외 |

### 7.2 사유 코드(`review_reasons`, 복수 가능)
| 코드 | 조건 | 사람 확인 |
|---|---|---|
| `model_failed` | 한 모델 이상이 재시도 한도까지 실패 | Y |
| `jev_failed`, `jev_invalid`, `jev_low_conf` | §6 | Y |
| `order_missing` | 관련 개념 병합에 쓸 순서 필드 누락(확정은 하되 표시) | 정보용 |
| `truncated` | 입력 잘림 | 정보용 |
| `bundle_incomplete` | 딕셔너리·카드·퀴즈 없음 | 정보용 |
| `math_external` | 외적 범주(참고) | 정보용 |

### 7.3 한 모델 실패 (p2c와 동일, D4)
1. 429/5xx/timeout은 지수 백오프(1s→2s→4s→8s→16s, 최대 5회, `Retry-After` 우선). 스키마 위반은 1회 재요청.
2. 실패하면 성공한 모델만 저장하고 `status='pending'`, `retry_count+1`. 다음 실행에서 실패한 모델만 다시 호출한다(성공 호출은 멱등 캐시).
3. `retry_count >= 2`이면 `human_review`(`model_failed`). 한 모델 결과만으로 자동 확정하거나 JEV에 보내지 않는다.

## 8. 어댑터 인터페이스
p2c 어댑터(`web/src/lib/p2c/adapters/{gemini,claude,jev}.ts`)를 감싼다. HTTP·재시도·마스킹·JSON 파싱은 그대로 두고, 프롬프트·스키마·`state` 생성만 i2c가 담당한다.
```ts
// lib/i2c/adapters/types.ts  (p2c 타입을 확장)
export type Extractor = "gemini" | "claude";
export interface BindInput { item: IndexInput; candidates: Option[]; promptVersion: string }
export interface BindOutput extends CallMeta {
  primary: Pick | null;
  secondary: Pick[];           // 0~2
}
export interface Proposal { primary: Option | null; secondary: Option[] }
export interface JevInput { item: IndexInput; proposals: { A: Proposal; B: Proposal }; promptVersion: string }

export function compare(g: BindOutput | null, c: BindOutput | null, order: OrderMap):
  | { kind: "agree"; primary: string | null; secondary: string[] }
  | { kind: "disagree"; gemini: Proposal; claude: Proposal }
  | { kind: "incomplete"; failed: Extractor[] };
export function mergeSecondary(primary: string | null, g: string[], c: string[], order: OrderMap, max = 2): string[];
export function assignAB(indexId: number): { A: Extractor; B: Extractor }; // p2c.assignAB 재사용
```
- Gemini / Claude / JEV 호출 옵션(temperature 0, JSON 스키마, 타임아웃)은 p2c와 같다. Claude 스키마의 `enum`은 p2c와 같이 넣지 않는다(배치 문법 컴파일 한도). 후보 밖 id는 코드가 걸러 1회 재요청한다.

## 9. 출력 스키마(Gemini·Claude 공통)
```json
{
  "type": "object",
  "required": ["primary", "secondary"],
  "properties": {
    "primary": {
      "type": ["object", "null"],
      "required": ["id", "prob", "evidence", "reason"],
      "properties": {
        "id": { "type": "string" },
        "prob": { "type": "number", "minimum": 0, "maximum": 1 },
        "evidence": { "type": "array", "items": { "type": "string" } },
        "reason": { "type": "string", "maxLength": 300 }
      }
    },
    "secondary": {
      "type": "array", "maxItems": 2,
      "items": { "$ref": "#/properties/primary" }
    }
  }
}
```
`evidence`는 `INDEX`, `DICT`, `FC1`…, `Q1`… 만 허용한다(코드 검증).

## 10. 프롬프트(버전 `i2c-bind-v1`, `i2c-jev-v1`)
System(두 모델 동일, 고정 접두):
```
당신은 한국 2022 개정 교육과정 수학 개념 분류기입니다.
교과서 색인 항목(용어, 정의, 플래시카드, 퀴즈)을 읽고, 이 항목이 가리키는 개념을 후보 목록에서만 고르세요.
- 주 개념(primary)은 0 또는 1개입니다. 색인 용어가 그 개념 자체이거나, 정의가 그 개념을 직접 설명할 때만 고르세요.
- 알맞은 개념이 후보에 없으면 primary는 null 로 두세요. 억지로 고르지 마세요.
- 관련 개념(secondary)은 0~2개입니다. 주 개념을 이해하는 데 필요하지만 용어 자체는 아닌 개념입니다. 주 개념과 중복 금지.
- 후보에 없는 id를 만들지 마세요.
- 수학 외적 항목(인물, 학습법, 교수법 등)도 관련된 수학 개념이 분명하면 그 개념을 고를 수 있습니다. 분명하지 않으면 primary는 null 입니다.
- 각 개념에 근거 위치(INDEX/DICT/FC번호/Q번호)와 0~1 확신도를 주세요.
JSON만 출력합니다.
```
User: 메타(도서, 단원, 용어, 범주), 색인 정의·공식, 딕셔너리, 번호 붙은 플래시카드와 퀴즈, 후보 목록(`id | text`).

JEV `instructions`:
```
두 분류기가 이 색인 항목의 주 개념을 다르게 보았습니다. 항목의 정의·플래시카드·퀴즈를 근거로, 주 개념이 더 알맞은 제안을 고르세요. 해당 개념이 없다고 한 제안이 맞으면 그 쪽을 고르세요. 주어진 두 제안 밖에서 고르지 마세요.
```

## 11. 저장 테이블
### 11.1 작업 스키마 `i2c` (`web/db/i2c-schema.sql`, `npm run db:i2c`)
p2c 테이블을 색인 기준으로 옮긴다. `job_run`, `concept_order`, `config` 구조는 p2c와 같다(`kind`에 `judge` 포함, `cursor_index_id`).
```sql
create schema if not exists i2c;

create table if not exists i2c.model_call (
  id bigserial primary key, job_run_id uuid references i2c.job_run(id),
  index_id bigint not null,                         -- kg.book_index.id
  model_name text not null check (model_name in ('gemini','claude','jev')),
  model text, prompt_version text not null, candidate_set_hash text,
  request_summary jsonb not null,                   -- 후보 id 또는 JEV 옵션(키 미포함)
  output jsonb, raw_response jsonb,
  input_tokens int, output_tokens int, cost_usd numeric(10,6),
  latency_ms int, attempt int default 1, error text,
  input_hash text not null,                         -- item.inputHash + candidate_set_hash + prompt_version + model
  created_at timestamptz default now()
);
create unique index if not exists i2c_model_call_ok_hash on i2c.model_call (input_hash) where error is null;
create index if not exists i2c_model_call_index on i2c.model_call (index_id, model_name, created_at desc);

create table if not exists i2c.index_result (
  index_id bigint primary key,                      -- kg.book_index.id
  status text not null check (status in ('pending','auto_confirmed','needs_review','reviewed',
    'human_review','overridden','applied','skipped_no_term')),
  gemini_primary text, gemini_secondary text[],
  claude_primary text, claude_secondary text[],
  primary_agree boolean,
  jev_option_map jsonb, jev_choice text, jev_confidence real, jev_probabilities jsonb,
  decision_source text check (decision_source in ('agreement','jev','manual')),
  primary_concept_id text,                          -- null 이면 바인딩 없음
  secondary_concept_ids text[] default '{}',
  unbound boolean not null default false,
  review_reasons text[] default '{}', retry_count int default 0,
  candidate_set_hash text, order_snapshot_id uuid, input_hash text,
  last_job_run_id uuid, updated_at timestamptz default now(),
  check (coalesce(array_length(secondary_concept_ids, 1), 0) <= 2)
);

create table if not exists i2c.manual_override (
  id bigserial primary key, index_id bigint not null,
  before jsonb, after jsonb not null, reason text, actor text not null,
  created_at timestamptz default now()
);
create table if not exists i2c.pilot_label (
  index_id bigint primary key,
  primary_concept_id text,                          -- null 허용(바인딩 없음)
  secondary_concept_ids text[] default '{}',
  labeled_by text not null, created_at timestamptz default now()
);
```
- **멱등**: 같은 `input_hash`의 성공 호출은 재사용한다. 프롬프트·모델·후보·묶음 내용이 바뀌면 재호출한다.
- **덮어쓰기 금지**: `overridden`, `applied` 행은 재실행에서 건너뛴다. 재실행 결과는 `model_call`에만 남긴다.
- 수동 수정은 후보 + 두 모델 제안 안에서 주 0~1·관련 0~2를 고른다. 후보 밖은 "후보 밖 추가" 체크와 사유가 있을 때만 허용한다.

### 11.2 KG 반영 테이블 (신규)
```sql
create table if not exists kg.book_index_concept_edges (
  id            bigserial primary key,
  index_id      bigint not null references kg.book_index(id) on delete cascade,
  concept_id    bigint not null references kg.math_concepts(id) on delete cascade,
  is_primary    boolean not null,
  decision_source text not null check (decision_source in ('agreement','jev','manual')),
  job_run_id    uuid,
  is_active     boolean not null default true,
  superseded_at timestamptz,
  superseded_by bigint references kg.book_index_concept_edges(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists book_index_concept_primary_active
  on kg.book_index_concept_edges (index_id) where is_primary and is_active;
create unique index if not exists book_index_concept_active
  on kg.book_index_concept_edges (index_id, concept_id) where is_active;
```
- `apply`는 기존 활성 엣지를 지우지 않고 비활성화한 뒤 새로 만든다(개념-단원 엣지와 같은 방식). `unbound`로 확정된 항목은 활성 엣지를 모두 비활성화한다.
- 반영 후 `kg.work_log`에 `category='book_index'`, `action='update'`로 건수를 남긴다.

## 12. 배치 러너(CLI) `npm run i2c -- <command>`
플래그 검증은 p2c `lib/p2c/cli.ts`와 같다(운영 쓰기는 세 플래그, `--write`는 `--call-models`와 함께, 빠지면 exit 2·DB 연결 없음).
| 명령 | 동작 |
|---|---|
| `plan --scope <pilot\|ids\|all\|bundled>` | API 호출·DB 쓰기 없음. 대상 수, 묶음 완비 여부, 후보 크기, 예상 토큰·비용 |
| `run --scope … [--call-models]` | 기본 dry-run. `--call-models` 없으면 프롬프트만 `reports/` JSONL |
| `run … --call-models --write` | 결과를 **dev** `i2c`에 저장 |
| `run … --env prod --write --confirm-prod` | 운영 쓰기 |
| `retry-pending` / `judge` / `report --run <id>` | p2c와 동일 |
| `apply --env … --confirm-prod` | `kg.book_index_concept_edges` 반영(기본 dry-run) |

- `--scope bundled`(기본 권장): 딕셔너리가 `book_index_id`로 연결된 색인만(dev 기준 1,839건). `--scope all`은 묶음 없는 640건도 포함.
- `--book <stem>`으로 도서 제한, `--ids`는 `kg.book_index.id`, `--domain internal|external`로 범주 필터.
- `--batch`는 p2c와 같이 Gemini·Claude Batch API를 쓰고, JEV는 불일치 건만 realtime으로 부른다.
- 처리 순서(1건): 전처리 → 후보 → Gemini·Claude 병렬 → `compare` → (불일치) JEV → 검증 → 저장.

## 13. 비용과 로깅
- 토큰·지연·비용은 `i2c.model_call`에 기록한다. 단가는 p2c의 `p2c.config.pricing`을 재사용한다(문서에 숫자를 고정하지 않음).
- 추정식(색인당): Gemini + Claude 2회 + 불일치율 × JEV 1회. 입력은 시스템 300 + 묶음(대개 400~1,200자) + 후보 40×40 ≈ 2,000~3,000토큰, 출력 ≈ 200토큰. p2c 전량(7,079문항, 불일치율 약 23%, 비용 $102.46, 2026-11-29~30 dev)보다 대상이 적고 입력이 짧다.
- 불일치율 초깃값은 p2c 실측 23%로 잡고, 파일럿 후 `plan`이 다시 계산한다.
- 로그는 색인 id·도서·모델·상태·지연·토큰만 남긴다. 키는 어떤 레벨에서도 남기지 않는다.

## 14. 검토 UI (`/index2concepts`)
`/problem2concepts` 레이아웃을 재사용한다(좌우 분할, J/K 이동, Enter 확인).
- 상단: 필터(상태·사유·결정 경로·도서·단원·내적/외적), 누적 비용, JEV 호출 수.
- 좌측: 용어, 범주, 색인 정의·공식, 딕셔너리, 플래시카드, 퀴즈(근거 위치 하이라이트), MathJax.
- 우측
  1. Gemini·Claude 제안(주/관련, 확신도, 근거).
  2. 일치 여부와 병합 결과, 또는 JEV 선택(A/B 실제 모델, confidence).
  3. 수동 수정: 주 0~1·관련 0~2 → 사유 → `overridden`. "개념 없음"도 선택할 수 있다.

## 15. 리포트(`reports/i2c-<kind>-<date>.md`)
```
실행 id / env / dry-run / 범위 / 프롬프트·모델 버전
처리 N / auto_confirmed N(일치율 %, 그중 unbound N) / reviewed N(JEV 호출률 %) / human_review N(사유별) / skipped N
도서·내적/외적 범주별 일치율
JEV 선택 분포: Gemini 제안 N / Claude 제안 N, confidence 분포
모델별 실패율·지연·토큰, 비용
(파일럿) 사람 라벨 대비 주 개념 정확도: 일치 경로 / JEV 경로 / 전체, 관련 개념 정밀도·재현율
```

## 16. 파일럿과 p2c로 보는 모델 성향
1. 묶음이 있는 색인에서 도서·내적/외적 범주를 고르게 100~200건을 뽑아 `pilot_label`에 사람 정답을 넣는다. 외적 항목을 빠뜨리지 않는다(D5).
2. 목표 예시(D6): 일치 경로 주 개념 정확도 ≥ 95%, JEV 경로(`reviewed`) ≥ 85%. 못 미치면 `auto_confirmed`도 확인 후 반영하도록 config를 바꾼다.

### 16.1 기존 p2c 결과로 Gemini·Claude 성향을 보는 방법
색인 정답이 생기기 전에, 이미 끝난 p2c 불일치 건으로 "어느 모델의 주 개념을 채택했는지"를 본다. **기출문제 정확도를 색인 정확도로 바꾸어 읽지는 않는다.** 같은 어댑터·모델 버전의 치우침을 보는 참고치다.

dev `p2c.problem_result`(2026-12-05 조회, 7,079행):

| 경로 | 건수 | 설명 |
|---|---:|---|
| 주 개념 일치(`primary_agree`) | 5,398 (76.3%) | 대부분 `auto_confirmed` |
| 불일치 | 1,640 (23.2%) | JEV 호출 대상 |
| `reviewed`(JEV, 확신도 ≥ 0.60, 평균 0.75) | 547 | Gemini 제안 337 (61.6%), Claude 210 (38.4%) |
| `human_review`(JEV, 확신도 < 0.60, 평균 0.29) | 990 | Gemini 515, Claude 475 — 은 라벨로 쓰지 않음 |
| `overridden`(수동, JEV 이후 103건) | 105 | JEV 선택을 유지 101, 변경 2 |

권장 측정:
1. **은 라벨 집합**: `status='reviewed'`(고확신 JEV) + 사람이 JEV와 다르게 고친 수동 수정. 저확신 `human_review`는 제외한다.
2. 모델별 채택률 = 은 라벨 중 그 모델의 주 개념이 채택된 비율. 위 숫자는 Gemini가 불일치·고확신 구간에서 더 자주 채택되었음을 뜻할 뿐, Gemini가 항상 맞다는 뜻은 아니다.
3. i2c 파일럿이 끝나면 같은 방식으로 i2c의 `reviewed`·수동 수정을 집계하고, p2c 채택률과 비교한다. 한 모델이 양쪽에서 크게 지면 프롬프트·후보 축소부터 점검한다.
4. 스크립트: `npm run i2c -- p2c-bias --write-report`. p2c 테이블은 읽기만 한다.

## 17. 테스트
**단위**
| # | 입력 | 기대 |
|---|---|---|
| T1 | 두 모델 주 개념이 같은 id | `auto_confirmed`, 관련 개념은 D2 병합 |
| T2 | 둘 다 `primary=null` | `auto_confirmed`, `unbound=true` |
| T3 | 주 개념만 같고 관련 개념이 다름 | `auto_confirmed`(불일치 아님) |
| T4 | 주 개념이 다름 | `needs_review` → JEV |
| T5 | 한쪽만 `null` | `needs_review` |
| T6 | JEV `choice=B` | 해당 제안 채택, `reviewed` |
| T7 | JEV confidence 0.4 | `human_review`, `jev_low_conf` |
| T8 | JEV 옵션 밖 `choice` | 1회 재요청 → 실패 시 `jev_invalid` |
| T9 | 관련 개념 3개 / 후보 밖 id / 주·관련 중복 | 1회 재요청 → 실패 시 그 모델 실패 |
| T10 | Claude 429 5회 | `pending` → 2회째 실패 시 `human_review` |
| T11 | 같은 묶음 재실행 | 성공 호출 재사용, API 0회 |
| T12 | `overridden` 재실행 | `index_result` 불변 |
| T13 | 묶음 6,000자 초과 | `truncated`, 근거 번호 유지 |
| T14 | A/B 배정 | `hash(indexId)`로 고정 |
| T15 | `rankByCurriculum`을 주 개념에 적용하지 않음 | 모델 primary가 앞 학년, 관련이 뒤 학년이어도 주 개념 유지 |

**통합·보안**
- msw로 Gemini·Claude·JEV 모킹(정상·429·스키마 위반·범위 밖·미설정).
- `--env prod --write`만 있고 `--confirm-prod`가 없으면 즉시 종료(exit 2), DB 연결 없음.
- 기본 실행은 DB 쓰기 0건, API 호출 0건.
- 로그·리포트·`model_call`에서 키·`Authorization`이 검출되지 않음.
- `.env`가 `.gitignore`에 있는지 CI에서 확인.
- `apply` dry-run은 엣지를 만들지 않음. `--confirm-prod` 있는 적용은 기존 활성 엣지를 비활성화한 뒤 추가함.

## 18. 수용 기준
- [ ] `docs/i2c-schema.md` 작성, 실측 컬럼명과 §2가 일치
- [ ] 두 모델이 같은 후보 목록을 받음(`candidate_set_hash` 동일)
- [ ] 주 개념은 모델 `primary` 그대로(T15). p2c `rankByCurriculum`으로 뒤집지 않음
- [ ] 묶음(정의·카드·퀴즈)이 프롬프트에 들어가고, 잘림 규칙이 동작함
- [ ] 일치 / 둘 다 없음 / 불일치→JEV 경로가 T1~T15로 확인됨
- [ ] JEV는 두 제안 밖을 고를 수 없음
- [ ] 호출 기록 보존, 멱등, 수동 수정 보존, 중단 후 재개
- [ ] `apply`가 `kg.book_index_concept_edges`에 이력을 남기며 반영
- [ ] `/index2concepts` 페이지에서 `/problem2concepts`처럼 작업 결과(상태·제안·JEV 선택·수동 수정)를 조회할 수 있음
- [ ] 보안 규칙(§3) 통과, dev 우선·dry-run 기본·`--confirm-prod` 강제
- [ ] 파일럿 리포트 제출 후 사용자 승인 → 전체 실행
- [ ] lint/typecheck/test 통과. 배포·push·운영 반영은 사용자 지시 후에만

## 19. 결정 필요 항목
| # | 항목 | 기본값(제안) | 대안 |
|---|---|---|---|
| D1 | "같다"의 정의 | 주 개념 id만 비교(둘 다 없음 포함). 관련 개념은 무시 | 주+관련 집합이 완전히 같을 때만 확정 |
| D2 | 일치 시 관련 개념 병합 | 합집합, 공통 우선 → 교육과정 뒤쪽, 최대 2개 | 교집합만 / 한 모델만 |
| D3 | JEV 확신도 임계값 | 0.60 미만이면 `human_review`(p2c 실측과 같음) | 임계 없이 채택 / 0.8 |
| D4 | 한 모델 최종 실패 | 2회 재시도 후 `human_review` | 남은 모델로 확정(플래그) |
| D5 | 수학 외적 색인 | 같이 돌리되, 분명한 관련 개념이 없으면 `primary=null` 허용 | 외적은 제외 / 별도 라벨만 |
| D6 | 파일럿 목표 | 일치 경로 ≥95%, JEV 경로 ≥85% | 사용자 지정 |
| D7 | `auto_confirmed` 반영 | 확인 없이 `apply` 대상 | 사람 확인 후에만 |
| D8 | 후보 범위 | 활성 개념 전체(530) | 고등(`L4-H*`, 427)만 / 도서별 학년 매핑 |
| D9 | 기본 실행 범위 | `--scope bundled`(1,839건). 미연결 도서(이론 수학 대전, 수학독본 (6))는 제외 | 전부 / 특정 `book_stem`만 |
| D10 | 모델 버전·batch | p2c와 같은 `GEMINI_MODEL`·`CLAUDE_MODEL`·`JEV_MODEL`, batch는 p2c와 동일 | 별도 모델 |
