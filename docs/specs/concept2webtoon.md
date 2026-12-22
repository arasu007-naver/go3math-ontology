# concept2webtoon — 개념 웹툰 파이프라인 (v1.0)

> 대상: Claude(코딩 에이전트). 이 문서만으로 구현할 수 있도록 작성했다. 비밀값은 코드·문서·DB에 넣지 않고 `.env`의 변수 이름만 쓴다. **사용자 지시 없이 배포·push·운영 DB 반영 금지.**
> 조사 기준: `go3math-ontology` GitHub `main` `686cc83`(2026-12-10). 2026-12-13 현재 사용자의 Mac은 오프라인이고 박스에는 DB 접속 설정이 없어, **dev DB는 이번에 조회하지 못했다.** 수량은 2026-12-05 읽기 전용 조회값(i2c 조사)과 저장소 문서를 근거로 적었다.
> 앞선 작업과의 관계: 개념 마스터는 p2c·i2c와 같다. 어댑터(Gemini·Claude), JEV, 상태·CLI·마스킹 패턴은 p2c(`web/src/lib/p2c`)·i2c(`web/src/lib/i2c`)를 재사용한다.

## 0. 요약
- 목표: KG의 수학 개념(`kg.math_concepts`) 하나를 입력으로, 수능·고등 학생이 **세로 스크롤로 읽는 웹툰 1편**(개념당 1편, 여러 화로 나눌 수 있음)을 만든다.
- 입력: 개념 본문 + 단원·교육과정 위치 + 선수 개념 + 개념에 연결된 색인 묶음(색인·딕셔너리·플래시카드·퀴즈) + 대표 기출문제(p2c 결과).
- 원칙
  1. **수학 내용은 텍스트로 검증한 뒤 그린다.** 스크립트 단계에서 Gemini·Claude가 교차 검증하고, 사람이 승인해야 그림을 만든다.
  2. **글자와 수식은 이미지 모델이 그리지 않는다.** 말풍선·내레이션·수식은 코드가 합성한다(수식은 KaTeX → SVG).
  3. **캐릭터는 고정한다.** 캐릭터 바이블·참조 시트를 만들고, 패널 생성 때 참조 이미지로 넣는다.
  4. 모든 산출물은 버전으로 남기고, 개념 id로 다시 연결한다.
- 위치: `go3math-ontology` 프로젝트. 작업 스키마 `c2w`, 게시 테이블 `kg.concept_webtoons`, CLI `npm run c2w`, 검토 화면 `/concept2webtoon`.

### 0.1 흐름도
```
[1] 개념 묶음 생성(코드, 읽기 전용) ─ input_hash
      │
[2] 교육 개요: hook → 직관 → 정의 → 예제 → 흔한 오해 → 요약 퀴즈 (원고 템플릿 순서·열거는 §5.1)
      │
[3] 스크립트·스토리보드 JSON (화, 패널, 대사, 내레이션, 수식, 그림 지시)
      │
[4] 수학 정확성 검증: Gemini 작성 ↔ Claude 검증 (또는 반대) ─ 불일치 → 수정 1회 → 사람 검토
      │  ★ 사람 승인 게이트 (스크립트 승인 전 이미지 생성 금지)
[5] 캐릭터 바이블·스타일 가이드·참조 시트 (시리즈 공통, 1회 제작)
      │
[6] 패널 이미지 생성 (참조 이미지 + 그림 지시, 글자·수식 없음)
      │
[7] 합성: 말풍선·내레이션·수식 오버레이 (Noto Sans KR, KaTeX SVG)
      │
[8] 세로 스크롤 레이아웃: 폭 800px(기본), 세그먼트 분할, 썸네일
      │
[9] QA: 자동 검사 + 사람 검토 ─ ★ 게시 승인 게이트
      │
[10] 저장·게시: 객체 저장소 + kg.concept_webtoons (concept_id 연결)
```

## 1. 목표 / 범위
**목표**
1. 개념마다 웹툰 1편. 기본 1화, 패널 12~24컷(D1). 내용이 길면 최대 3화.
2. 교육 흐름: 기본(default)은 hook → 직관 → 정의 → 예제 → 흔한 오해 → 요약 퀴즈. 원고 템플릿이 순서·열거이면 §5.1 의 구성을 따른다.
3. 수학 오류 0을 목표로 교차 검증 + 사람 승인.
4. 시리즈 전체에서 캐릭터·화풍 일관성.
5. 멱등 재실행, 단계별 재시도, 비용 기록, 버전 관리.

**대상 독자**: Go3 Math 수능·고등 학생. 말투·예시는 고등 수준. 휴대폰 세로 화면 기준.

**비목표**
- 개념 마스터·색인·문제 본문 수정.
- 애니메이션·음성 더빙(추후 확장).
- 앱의 학습 화면 자체 개발(게시 API와 테이블까지만. 뷰어는 D12).
- 이미지 모델로 수식·글자 그리기.

## 2. 입력 데이터 (저장소 기준 실제 이름)
이름은 `web/src/lib/c2w/schema-names.ts` 한 곳에 둔다. 개념 마스터·순서 키는 `web/src/lib/p2c/schema-names.ts`의 `KG`를 재사용한다.

| 데이터 | 테이블·컬럼 | 용도 | 비고 |
|---|---|---|---|
| 개념 | `kg.math_concepts`: `id`, `title`, `statement`, `html_statement`, `concept_type`, `math_field`, `school_type`, `difficulty_level`, `merge_notes` | 본문 | DDL `scripts/migrate-math-concepts/ddl/001-concept-tables.sql` |
| 개념→단원 | `kg.concept_unit_edges`(`is_active AND is_primary`): `concept_id`, `unit_id` | 과목·단원 위치 | 개념마다 1개 |
| 단원·과목 | `kg.nodes`(`type='level'`, `props.order`), `kg.edges`(`HAS_CHILD`) | 교육과정 순서·제목 | 순서 키는 `docs/p2c-schema.md` |
| 선수 개념 | `kg.concept_prerequisites`: `src_concept_id`(먼저), `dst_concept_id`, `judged_by` | 직관·복습 장면 | 단원 내 선후 포함 |
| 성취기준 | `kg.concept_achievements`: `concept_id`, `achievement_code` | 개요의 학습 목표 | |
| 색인→개념 | `kg.book_index_concept_edges`: `index_id`, `concept_id`, `is_primary`, `is_active` | 개념에 연결된 색인 | i2c 반영 테이블 |
| 색인 | `kg.book_index`: `id`, `book_stem`, `chapter_title`, `term`, `category`, `definition`, `formula`, `pages` | 용어·정의 | |
| 딕셔너리 | `kg.dictionary`: `definition`, `formula`, `geometric_meaning`, `theorems`, `misconceptions`, `examples`, `prerequisites`, `subsequent_concepts`, `book_index_id` | 오해·예시 | `misconceptions` → 흔한 오해 |
| 플래시카드 | `kg.flashcards`: `front`, `back`, `hint`, `formula`, `book_index_id` | 요약 퀴즈 소재 | |
| 퀴즈 | `kg.quizzes`: `question`, `options`, `correct_option_id`, `explanation`, `socratic_hints`, `book_index_id` | 요약 퀴즈 | 서술형은 `options` 빈 배열, 답은 `explanation` |
| 기출문제 연동 | `p2c.problem_result`: `problem_id`, `status`, `primary_concept_id`, `secondary_concept_ids` | 대표 문제 선택 | 문제 본문은 MariaDB `mathdb.question_units`(`raw_statement`, `raw_note_statement`) |

**마지막 확인 수량 (2026-12-05 dev, 읽기 전용)**
- `kg.math_concepts` 530개, 활성 주 단원 연결 530개, 고등 단원(`L4-H*`) 427개. `docs/p2c-schema.md`(2026-11-29)는 고등 423개로 적어 차이가 있다.
- `kg.book_index` 2,479건, 묶음 완비 1,839건.
- `kg.book_index_concept_edges`는 i2c 구현(`web/db/i2c-schema.sql`)에 있다. 반영 건수는 확인하지 못했다.
- p2c: 반영 대상(`<<KG_PROBLEM_LINK>>`)이 없어 문제→개념 연결은 KG가 아니라 `p2c.problem_result`에만 있다(`docs/p2c-schema.md`).

## 3. 환경변수와 보안
`.env`에서만 읽는다. CLI 인자·프롬프트로 키를 받지 않는다. `.env`는 `.gitignore`, `.env.example`에는 이름만 둔다.

| 이름 | 용도 |
|---|---|
| `KG_DATABASE_URL_DEV`, `KG_DATABASE_URL_PROD` | KG PostgreSQL(없으면 p2c와 같이 `DATABASE_URL`/`PG*`, dev만) |
| `LEGACY_MARIADB_URL` | 기출문제 본문, 읽기 전용 |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | 개요·스크립트 작성, 검증 |
| `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` | 스크립트 작성, 검증 |
| `C2W_IMAGE_PROVIDER` | `gemini`(기본) / `openai` |
| `C2W_IMAGE_MODEL` | 기본 `gemini-nano-banana-3`(§9.2) |
| `OPENAI_API_KEY` | 이미지 대안 공급자일 때만 |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | 기존 MinIO 저장소(`web/src/lib/server/s3.ts`) |
| `C2W_S3_PREFIX` | 기본 `webtoon/` |
| `C2W_WIDTH` | 기본 800 |
| `C2W_BUDGET_USD` | 실행당 비용 상한 |
| `C2W_CONCURRENCY_{LLM,IMAGE}` | 동시 호출 수(기본 LLM 4, 이미지 2) |

**보안 규칙** (p2c `mask.ts` 재사용)
- 키는 로그·리포트·DB·캐시·에러에 남기지 않는다. 인증 헤더, `key=` 쿼리, `.env` 값과 같은 문자열은 앞 4자 + `****`.
- 모델 응답 본문만 저장하고 요청 헤더는 저장하지 않는다.
- 기본은 dev DB, dry-run. 운영 쓰기는 `--env prod --write --confirm-prod`가 모두 있어야 한다.
- 키가 없으면 해당 어댑터 `error='not_configured'`, 단계는 실패로 기록하고 멈춘다(다른 공급자로 몰래 바꾸지 않음).

## 4. 단계 1 — 개념 묶음 생성
```ts
interface ConceptBundle {
  conceptId: number;
  title: string;
  statement: string;                 // HTML 제거, 수식 backtick 유지
  conceptType?: string; mathField?: string; difficulty?: number;
  unit: { unitId: string; subject: string; unitName: string; orderKey: number[] };
  achievements: string[];
  prerequisites: { conceptId: number; title: string; statement: string }[];   // 최대 3
  nextConcepts: { conceptId: number; title: string }[];                        // 최대 2 (다음 화 예고)
  indexBundles: {
    indexId: number; term: string; bookStem: string; isPrimary: boolean;
    indexDefinition?: string; formula?: string;
    dictionary?: { definition: string; geometricMeaning?: string; theorems: unknown[]; misconceptions: string[]; examples: unknown[] };
    flashcards: { front: string; back: string; hint?: string }[];             // 최대 3
    quizzes: { question: string; answer: string; hints: string[] }[];         // 최대 3
  }[];                                                                        // 최대 5, is_primary 먼저
  representativeProblem?: { problemId: number; meta: object; problem: string; solution: string; role: "primary"|"secondary" };
  sources: string[];                  // 사용한 행 id 목록(추적용)
  truncated: boolean;
  inputHash: string;                  // sha256(정규화한 묶음 JSON + 파이프라인 설정 버전)
}
```
- 색인 묶음: `kg.book_index_concept_edges`의 활성 엣지 중 `concept_id`가 이 개념인 색인. 주 바인딩 먼저, 그다음 관련 바인딩. 연결이 없으면 개념 본문만으로 진행하고 `no_index_bundle`.
- 대표 문제: `p2c.problem_result`에서 `primary_concept_id = conceptId`이고 `status in ('auto_confirmed','reviewed','overridden')`인 문제 중 하나를 고른다(D6: 기본은 풀이가 짧고 배점이 낮은 문제). 없으면 보조 개념으로 연결된 문제, 그래도 없으면 딕셔너리 `examples`. 문제 본문은 MariaDB에서 읽기만 한다.
- 길이 상한: 묶음 전체 12,000자. 넘으면 퀴즈·카드·색인 묶음 순으로 줄이고 `truncated=true`.
- 개념 본문이 비면 `skipped_no_content`.
- 수식 표기: 원문의 backtick AsciiMath·LaTeX를 보존하고, 스크립트 단계에서는 **LaTeX로 통일**해 저장한다(변환은 코드, 실패하면 원문 유지 + `formula_unconverted`).

## 5. 단계 2 — 교육 개요
작성 모델 기본: Gemini(D2). 구조화 JSON.
```json
{
  "learningGoals": ["..."],
  "beats": [
    {"kind": "hook", "summary": "...", "sources": ["concept", "index:123"]},
    {"kind": "intuition", "summary": "...", "visual": "...", "sources": []},
    {"kind": "definition", "summary": "...", "formulas": ["f(x)=..."], "sources": []},
    {"kind": "example", "problem": "...", "steps": ["..."], "sources": ["problem:456"]},
    {"kind": "misconception", "wrong": "...", "right": "...", "sources": ["dict:12"]},
    {"kind": "summary_quiz", "items": [{"q": "...", "a": "..."}], "sources": []}
  ],
  "prereqRecap": ["..."],
  "episodeCount": 1
}
```
- 템플릿의 beat는 모두 있어야 하고 순서를 지킨다(코드 검증, §5.1).
- 묶음에 없는 정리·공식을 새로 만들지 않는다. 쓴 근거는 `sources`에 남긴다.
- `visual`은 "무엇을 보여 줄지"만 적는다. 수식은 `formulas`에 분리한다.

### 5.1 원고 템플릿별 beat 구성
원고 첫 비어 있지 않은 줄이 `[템플릿] 순서` 또는 `[템플릿] 열거`이면 그 템플릿, 아니면 default(위 6 beat). 판별·명세: `web/src/lib/c2w/beats.ts`.

| 템플릿 | 용도 | beat |
|---|---|---|
| default | 개념 익히기 | hook → intuition → definition → example → misconception → summary_quiz |
| 순서(steps) | 문제풀이·학습에서 차례로 해야 하는 일. 처음 겪는 상황에 당황 → 대제목 질문 → 1~N단계 판서 → 단계별 세부 질문 | situation → overview(판서) → step(index 1..N, 감소 금지) → recap |
| 열거(list) | 순서 없는 여러 항목. 전체 목록을 먼저 보이고 항목마다 이야기한다 | overview → item(index 1..N, 순서 무관) → recap |

- step·item beat 는 `index`(번호)·`title`(이름)을 갖고, 패널도 `index` 를 적는다. 한 단계가 여러 컷이면 같은 index 를 잇는다.
- N 은 원고에서 센다: 순서는 `N단계:` 로 시작하는 줄의 서로 다른 번호 수, 열거는 `[칠판 내용]` 구역의 목록 줄(`-`·`•`·`*`·`1.`·`1)`). 셀 수 없으면(0) 개수 검사를 하지 않는다. 원고 번호가 건너뛰어도(1,2,4) index 는 1..N 으로 다시 매긴다.
- 한 step·item 의 컷은 이어서 놓는다. 같은 번호가 떨어져서 다시 나오면 `beat_index` 오류.
- 코드 검증 오류: `beat_order`, `beat_missing`, `beat_index`(번호 빠짐·감소·없음), `beat_count:N/원고개수`. 퀴즈 문제/답 분리 검사는 default 만.
- 프롬프트 버전: outline·script·revise `-v2`(판서 패널), 순서·열거는 `+steps`/`+list` 를 붙인다.
- 원고는 HTML 또는 MD 텍스트다. 판별·세기는 평문 줄로 바꿔서 한다. `[대제목] …` 줄은 순서의 situation 질문과 원고 목록 제목에 쓴다. 원고 템플릿(순서·열거)은 `[칠판 내용]` 바로 윗줄에 `[대제목] {선택한 개념 중 첫 번째 개념의 제목}`을 넣는다. 개념 내용의 `*` 부터 줄 끝까지는 `(narration: '*' 를 뺀 문장)`으로 바꾼다(`starToNarration`). 템플릿 버튼 순서·열거는 묶음 모드에서만 보인다(개별 모드는 기본·원고 작성). 개념 묶음이 아직 없는 개념은 원고 작성·템플릿 모두 개념 원본 본문을 쓴다.

### 5.2 판서(칠판) 패널 — 세 템플릿 공용
- 패널 `board: { kind: "text" | "image", lines?, image?, caption? }`. 패널 전체가 칠판(테두리 = 칠판 테두리)이고 **코드로 그린다**(이미지 모델·비용 없음, `raster.board`).
- text: `lines` 를 분필색으로 판서(`$…$` 수식 가능, 96→32px 줄바꿈, 넘치면 사람 확인). image: 원고 이미지 번호.
- 원고 이미지(`<img src>`, `![alt](src)`, 같은 src 는 한 번)마다 이미지 판서 패널 정확히 1개. 모델에게는 `[이미지 k: alt]` 만 보내고 주소는 보내지 않는다.
- 판서 패널은 말풍선·인물·수식 상자 없이. 순서·열거는 overview 에 글 판서 패널이 있어야 하고, 순서는 1..N단계를 모두 적는다(code_check).
- 순서·열거 원고에 `[칠판 내용]` 이 있으면 overview 의 첫 글 판서 줄은 모델이 쓴 것을 버리고 원고의 대제목(`[대제목]`·`[대주제]`·`[대주체]`, 있으면 첫 줄) + `[칠판 내용]` 줄을 그대로 쓴다(스크립트·수정 단계 직후, `pinOverviewBoard`). 사람이 고친 스크립트(editScript)에는 적용하지 않는다.
- **원고 대사 그대로 쓰기**(원고에 `[진행]` 대사 줄이 있을 때, `msUnits.ts`): 코드가 `[진행]`을 번호 붙은 단위로 나눈다 — `이름: 대사`는 문장마다 대사 단위(화자는 `[등장인물]`의 id), 대사 앞 `( … )`는 지문 단위(글로 안 나옴), 화자 없는 줄과 줄 안의 `(narration: …)`(괄호·머리말을 뺀 글)은 내레이션 단위, `[이미지 k]`는 이미지 단위. 작성 모델은 단위 번호(`bubbles[].units`, `narration`, `board.unit`)와 연출만 출력하고, 코드가 원고 글로 채운다(수식 상자 없음, 글 판서는 overview 1개 = 원고 칠판 내용, 제목 = 대제목).
  - 코드 검사: 대사·내레이션·이미지 단위를 원고 순서대로 정확히 한 번, 한 말풍선은 같은 화자의 이어진 번호, 지문은 글로 쓰지 않음. 위반은 error → 작성 모델이 1회 수정 → 검증 모델 1회. 검증 모델의 지적은 원고(사람) 글에 대한 것이므로 warning 으로 낮춘다.
  - recap 은 원고에 정리 대사가 없을 수 있어 필수가 아니다(`BeatSpec.optional`). 프롬프트 버전 `…-v3+ms(+템플릿)+units`.
- 이미지 받기(`boardImage.ts`): 공개 http(s)·data:, 10초·10MB·png/jpeg/gif/webp, 리다이렉트 3회, 사설·루프백·링크로컬 주소 거절(IPv4 매핑 IPv6·NAT64·6to4 포함).
  못 받으면 빈 칠판 + `boardFlagged`·human_review. **처음 못 받으면 rendered 로 넘어가지 않고**(image_failed) 다시 렌더할 때 다시 받는다. 같은 이미지를 또 못 받으면 빈 칠판으로 확정하고 넘어간다.
- 원고 해석: HTML 태그가 보일 때만 태그를 지운다(평문·MD 원고의 수식 `a<b` 를 태그로 보지 않는다).

## 6. 단계 3 — 스크립트·스토리보드 JSON
```json
{
  "conceptId": 101,
  "title": "함수의 극한",
  "episodes": [
    {
      "no": 1,
      "panels": [
        {
          "id": "e1p01",
          "beat": "hook",
          "shot": "wide | medium | close | diagram",
          "scene": "교실 칠판 앞, 두 학생이 그래프를 본다",
          "characters": [{"id": "seoyeon", "expression": "curious", "pose": "pointing", "position": "left"}],
          "background": "classroom",
          "imagePrompt": "글자·숫자·수식 없이, ...",
          "reservedAreas": [{"for": "bubble", "x": 0.05, "y": 0.04, "w": 0.55, "h": 0.22}],
          "bubbles": [{"speaker": "seoyeon", "text": "x가 2에 가까워지면?", "kind": "speech"}],
          "narration": null,
          "formulas": [{"latex": "\\lim_{x \\to 2} f(x)", "anchor": "board", "x": 0.6, "y": 0.3}],
          "altText": "교실에서 서연이 칠판의 그래프를 가리키며 묻는 장면",
          "aspect": "4:3"
        }
      ]
    }
  ]
}
```
- `imagePrompt`에는 글자·숫자·수식을 넣지 않는다. 칠판·종이처럼 글자가 생길 곳은 "빈 면"으로 지시한다.
- 대사·내레이션의 수식은 `$...$`로 감싼다. 합성 때 KaTeX로 렌더한다.
- `reservedAreas`는 말풍선·수식이 올라갈 빈 영역(0~1 비율). 패널마다 말풍선 최대 3개.
- 패널 비율은 이미지 모델이 지원하면서(§9.2) 인스타그램 게시물 허용 범위(4:5~1.91:1)에 드는 1:1, 4:3, 3:2, 16:9, 4:5 만 쓴다.
- 퀴즈 beat는 문제 패널과 답 패널을 나누고, 답 패널은 세로 간격(여백)을 두어 먼저 풀어 보게 한다.

## 7. 단계 4 — 수학 정확성 검증 (교차 검증 + 사람 게이트)
p2c의 "두 모델 비교 → 불일치 시 판정" 패턴을 쓰되, 교육 콘텐츠라서 **사람 승인은 항상** 받는다(D3).
1. 작성 모델(기본 Gemini)이 개요·스크립트를 만든다.
2. 검증 모델(기본 Claude)이 개념 묶음과 스크립트를 받아 패널별로 판정한다.
```json
{
  "verdict": "pass | fix | reject",
  "issues": [
    {"panelId": "e1p05", "severity": "error | warning", "type": "math_error | off_concept | missing_condition | wrong_example | curriculum_mismatch | language",
     "detail": "...", "suggestion": "..."}
  ]
}
```
3. 작성·검증 모델을 바꾸는 설정도 둔다(`C2W_WRITER=claude`). 파일럿에서 두 방향을 비교한다.
4. `error`가 있으면 작성 모델이 지적 사항을 반영해 1회 수정 → 재검증. 그래도 `error`가 남으면 `human_review`.
5. 코드 검사(모델과 별개):
   - 모든 LaTeX가 KaTeX로 렌더되는지(파싱 오류 = `error`).
   - 스크립트의 수식이 묶음·예제 풀이와 기호가 맞는지: 수식 문자열 비교가 아니라 검증 모델 판정 + 사람 확인.
   - 6 beat 존재·순서, 패널 수 범위, 말풍선 수, `imagePrompt`에 수식·숫자 패턴(`$`, `\frac`, 숫자 나열)이 들어갔는지.
6. 통과해도 `script_review`(사람 승인 대기)로 둔다. 승인 전에는 단계 6 이미지 생성을 하지 않는다.

## 8. 단계 5 — 캐릭터 바이블·스타일 가이드
시리즈 공통 자산. 한 번 만들고 버전으로 관리한다(`c2w.character_bible`).
- 고정 캐릭터(기본안, D4): 학생 2명(질문하는 학생, 설명하는 학생) + 선생님 1명. 개념마다 같은 인물이 나온다.
- 캐릭터마다: 이름, 나이대, 머리·의상·소품(좌우 구분 포함), 성격, 말투, 표정 세트(기본·놀람·고민·기쁨·당황), 금지 사항.
- 참조 시트: 정면·측면·3/4·전신·표정 시트. 사람이 승인한다.
- 스타일: 선 굵기, 채색, 팔레트(과목별 보조색은 선택), 배경 세트(교실, 칠판, 책상, 야외), 패널 테두리.
- 배경·소품은 설명이 같아야 이어진다(참조 이미지는 배경을 잘 옮기지 못할 수 있음 — §9.2).

## 9. 단계 6 — 패널 이미지 생성
### 9.1 요청 구성
- 입력: 스타일 가이드 텍스트 + 등장 캐릭터 참조 시트 + 배경 참조(있으면) + 패널 `imagePrompt` + 비율 + "글자, 숫자, 수식, 말풍선, 워터마크 텍스트를 그리지 말 것" + 말풍선 자리 비우기.
- 출력: PNG. 기본 해상도 2K(폭이 800px보다 충분히 큼). 저장 후 폭 기준으로 리사이즈.
- 패널별 `panel_hash = sha256(imagePrompt + 참조 시트 해시 + 모델 + 설정 + 시드성 파라미터)`. 같은 해시면 재생성하지 않는다.
- 생성 직후 자동 검사(§13): 이미지 안 글자 검출(OCR 또는 비전 모델), 캐릭터 일치도(비전 모델 판정 + 사람), 안전 필터 거부.

### 9.2 이미지 모델 선택지 (공식 문서, 2026-12-13 확인)
| 공급자·모델 | 참조 이미지·일관성 | 비율·해상도 | 가격(공식 요금표) | 판단 |
|---|---|---|---|---|
| Google Gemini Nano Banana 3 `gemini-nano-banana-3` | 참조 최대 14장, 그중 캐릭터 일관성용 최대 4장. Batch API 지원 | 1:1, 4:3, 3:4, 2:3, 3:2, 16:9, 9:16, 1:4, 4:1, 1:8, 8:1 등. 1K/2K/4K/8K | 이미지 출력 $30/1M 토큰. 1K 장당 $0.0336, 2K $0.0504, 4K $0.113. Batch는 절반 | **기본 후보**. 이미 `GEMINI_API_KEY`를 씀 |
| Gemini Nano Banana 2.1 `gemini-nano-banana-2.1` | 캐릭터 참조 최대 4장, 다중 턴 일관성 | 1K/2K/4K | 1K $0.0336, 2K $0.0504, 4K $0.113 | 대안 |
| Gemini 3 Pro Image `gemini-3-pro-image`(Nano Banana Pro) | 캐릭터 참조 최대 5장, 스타일 참조 최대 3장 | 1K/2K/4K | 1K/2K 장당 $0.134, 4K $0.24 | 품질 우선 대안 |
| Gemini 3.1 Flash Lite Image `gemini-3.1-flash-lite-image` | 문서상 다중 참조·다중 턴 편집에 최적화되지 않음 | — | 요금표 확인 필요 | 초안용만 |
| OpenAI GPT Image `gpt-image-2.5-sunburst` / `gpt-image-2.5-flare`(가이드에는 GPT-Image-2.6 Sunburst/Flare도 있음) | `/v1/images/edits`에 참조 최대 16장. 공식 한계: 반복 캐릭터 일관성이 가끔 흔들림, 텍스트 배치·명료성, 구도 제어 | 권장 1024×1024, 1536×1024, 1024×1536. 사용자 지정 크기 가능(16의 배수, 비율 1:3~3:1) | 이미지 출력 $30/1M 토큰(Batch $15/1M), 이미지 입력 $8/1M | 비교용 대안. `OPENAI_API_KEY` 추가 필요 |

- Imagen은 문서상 종료되어 쓰지 않는다. `gemini-2.5-flash-image`는 2027-03-15 종료 예정이라 쓰지 않는다.
- Gemini 생성 이미지에는 SynthID 워터마크가 들어간다.
- 출처(2026-12-13 확인):
  - Gemini 이미지 생성: https://aistudio.google.com/docs/image-generation
  - Gemini 요금: https://ai.google.dev/gemini-api/docs/pricing
  - OpenAI 이미지 생성: https://developers.openai.com/api/docs/guides/image-generation
  - OpenAI 편집(참조 최대 16장): https://developers.openai.com/api/reference/resources/images/methods/edit
- 어느 모델도 캐릭터 일관성을 보장하지 않는다. 좌우(어느 손에 무엇을 드는지 등)도 흔들릴 수 있으므로 QA에서 확인한다.
- 파일럿에서 같은 스크립트로 기본 후보와 대안 1개를 비교해 확정한다(D5).

## 10. 단계 7 — 텍스트·말풍선·수식 합성 (코드)
- 라이브러리: 이미지 합성은 `sharp`(SVG 합성 지원, 추가 의존성), 수식은 이미 설치된 `katex`(0.19.x).
- 글꼴: **Noto Sans KR**(본문·대사), 수식은 KaTeX 기본 글꼴. 서버에 글꼴 파일을 두고 합성 시 임베드한다. 라이선스: Noto 글꼴은 SIL Open Font License 1.1(배포 전 글꼴 파일의 라이선스 원문 확인), KaTeX는 MIT.
- 말풍선: SVG로 그린다(`speech` 둥근 꼬리, `thought` 구름, `shout` 뾰족, `narration` 사각 박스). 위치는 `reservedAreas` 우선, 없으면 상단부터 빈 영역을 찾는다.
- 줄바꿈: 한국어 어절 단위, 말풍선 폭에 맞춤. 글자 크기 기본 28px(폭 800 기준), 최소 22px. 넘치면 말풍선을 키우고, 그래도 넘치면 QA 경고.
- 수식: KaTeX `renderToString`(output `svg` 또는 html+css) → SVG → PNG로 래스터화해 합성. 인라인 수식은 대사 줄 안에서 위치를 계산한다.
- 결과물 2종
  1. **합성본**(이미지 + 글자) — 다운로드·공유용.
  2. **원본 그림 + 텍스트 레이어 JSON**(말풍선·수식 위치·내용) — 앱 뷰어가 글자를 HTML로 올릴 수 있게(접근성·검색·수정 용이, D9).
- 글자를 이미지에 굽더라도 텍스트 레이어 JSON과 alt text는 항상 함께 저장한다.

## 11. 단계 8 — 세로 스크롤 레이아웃
- 폭: 기본 **800px**(D7, 대안 690px). 패널은 폭에 맞추고 위아래 간격(기본 120px, 퀴즈 답 앞은 400px)을 둔다.
- 화 단위로 이어 붙인 긴 이미지 + **세그먼트**(높이 최대 2,000px, 패널 중간을 자르지 않음) + 패널별 이미지.
- 썸네일: 1화 첫 패널 기반 400px 폭.
- 포맷: WebP(기본) + PNG 원본 보관 여부(D8). 파일 크기 상한 세그먼트당 1.5MB.
- 출력 목록(manifest JSON): 화·세그먼트 순서, 크기, 패널 위치, 텍스트 레이어, alt text.

## 12. 상태·멱등·실패
### 12.1 상태(`c2w.concept_job.status`)
| 상태 | 의미 |
|---|---|
| `pending` | 대기 |
| `bundled` | 묶음 생성 완료 |
| `outlined` / `scripted` | 개요 / 스크립트 완료 |
| `verify_failed` | 검증 수정 후에도 오류 |
| `script_review` | 사람 스크립트 승인 대기 |
| `script_approved` | 승인됨, 이미지 생성 가능 |
| `rendered` | 패널 생성 완료 |
| `composed` | 합성·레이아웃 완료 |
| `qa_review` | 게시 승인 대기 |
| `approved` | 게시 승인 |
| `published` | 게시 완료 |
| `rejected` | 사람이 반려(사유 기록) |
| `error` | 재시도 한도 초과 |
| `skipped_no_content` | 개념 본문 없음 |

### 12.2 멱등
- `input_hash`가 같으면 묶음·개요·스크립트를 다시 만들지 않는다.
- 단계별 해시: 개요 = 묶음 + 프롬프트 버전 + 모델, 스크립트 = 개요 + 버전, 패널 = `panel_hash`, 합성 = 패널 이미지 + 텍스트 레이어 + 합성 설정 버전.
- 스크립트가 바뀌면 그 스크립트에서 나온 패널·합성본은 `stale`로 표시하고 새 버전을 만든다. 이전 버전은 지우지 않는다.
- 사람이 고친 스크립트(`manual_edit`)는 재실행이 덮어쓰지 않는다.

### 12.3 재시도·실패
| 상황 | 처리 |
|---|---|
| 429/5xx/timeout | 지수 백오프 최대 5회(`Retry-After` 우선) |
| JSON 스키마 위반 | 오류 내용을 붙여 1회 재요청 |
| 이미지 안전 필터 거부 | 프롬프트 완화 1회 → 실패 시 패널 `qa_review` 표시 |
| 이미지 안 글자 검출 | 재생성 최대 2회 → 그래도 남으면 사람 확인 |
| 캐릭터 불일치 | 참조 시트 추가 후 재생성 1회 → 사람 확인 |
| 일부 패널 실패 | 성공 패널 보존, 실패 패널만 재시도 |
| 예산 초과 | `paused` |
- 중단 후 재개는 `job_run.cursor`와 단계 상태로 한다.

## 13. 단계 9 — QA
**자동**
- 스크립트: §7 코드 검사 재실행.
- 이미지: 해상도·비율, 글자 검출, 안전 필터, 빈 이미지·깨진 파일.
- 합성: 말풍선이 패널 밖으로 나감, 말풍선끼리 겹침, 글자 잘림, 수식 렌더 실패, 최소 글자 크기.
- 레이아웃: 폭, 세그먼트 경계가 패널을 자르지 않음, 파일 크기.
- 접근성: 패널마다 `altText` 존재, 텍스트 레이어에 모든 대사·수식 포함.
- 연결: `concept_id` 존재, manifest와 DB 버전 일치.

**사람**
- 검토 화면에서 세로 스크롤 미리보기, 패널별 재생성·대사 수정, 승인/반려.
- 확인 항목: 수학 정확성, 캐릭터 일관성·좌우, 읽기 흐름, 말풍선 위치, 부적절한 표현.

## 14. 단계 10 — 저장·게시
### 14.1 작업 스키마 `c2w`
```sql
create schema if not exists c2w;

create table if not exists c2w.job_run (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('plan','bundle','script','verify','render','compose','publish','pilot')),
  env text not null check (env in ('dev','prod')),
  dry_run boolean not null default true, call_models boolean not null default false,
  scope jsonb not null, versions jsonb not null,          -- 프롬프트·모델·합성·바이블 버전
  status text not null default 'queued',
  total int default 0, processed int default 0, failed int default 0,
  cost_usd numeric(12,4) default 0, cursor text, error text,
  started_at timestamptz, finished_at timestamptz, created_at timestamptz default now()
);

create table if not exists c2w.concept_job (             -- 개념당 현재 작업 1행
  concept_id bigint primary key references kg.math_concepts(id),
  status text not null,
  input_hash text, bundle jsonb,
  current_script_id bigint, current_version int default 0,
  review_reasons text[] default '{}', retry_count int default 0,
  last_job_run_id uuid, updated_at timestamptz default now()
);

create table if not exists c2w.script (                  -- 개요·스크립트 버전
  id bigserial primary key, concept_id bigint not null,
  version int not null, outline jsonb, storyboard jsonb not null,
  writer_model text, verifier_model text, verification jsonb,
  input_hash text not null, manual_edit boolean default false,
  approved_by text, approved_at timestamptz,
  created_at timestamptz default now(),
  unique (concept_id, version)
);

create table if not exists c2w.model_call (              -- 모든 호출, 덮어쓰지 않음
  id bigserial primary key, job_run_id uuid references c2w.job_run(id),
  concept_id bigint, panel_id text,
  stage text not null check (stage in ('outline','script','verify','revise','image','qa_vision')),
  provider text not null, model text, prompt_version text,
  request_summary jsonb not null, output jsonb, raw_response jsonb,
  input_tokens int, output_tokens int, image_count int, cost_usd numeric(10,6),
  latency_ms int, attempt int default 1, error text,
  input_hash text not null, created_at timestamptz default now()
);
create unique index if not exists c2w_model_call_ok on c2w.model_call (input_hash) where error is null;

create table if not exists c2w.asset (                   -- 생성물 파일
  id bigserial primary key, concept_id bigint, script_id bigint references c2w.script(id),
  kind text not null check (kind in ('panel_raw','panel_composed','episode_strip','segment','thumbnail','character_sheet','style_ref')),
  panel_id text, episode_no int, segment_no int,
  storage_key text not null, sha256 text not null, width int, height int, bytes int,
  panel_hash text, stale boolean default false,
  created_at timestamptz default now()
);

create table if not exists c2w.character_bible (
  id bigserial primary key, version int not null unique,
  bible jsonb not null, sheet_asset_ids bigint[] not null default '{}',
  approved_by text, approved_at timestamptz, created_at timestamptz default now()
);

create table if not exists c2w.review (
  id bigserial primary key, concept_id bigint not null, script_id bigint,
  gate text not null check (gate in ('script','publish')),
  decision text not null check (decision in ('approve','reject','edit')),
  before jsonb, after jsonb, reason text, actor text not null,
  created_at timestamptz default now()
);

create table if not exists c2w.config (key text primary key, value jsonb not null);  -- 임계값·단가
```

### 14.2 게시 테이블
```sql
create table if not exists kg.concept_webtoons (
  id            bigserial primary key,
  concept_id    bigint not null references kg.math_concepts(id),
  version       int not null,
  script_id     bigint not null,
  bible_version int not null,
  manifest_key  text not null,            -- 객체 저장소 manifest JSON
  thumbnail_key text,
  episode_count int not null,
  panel_count   int not null,
  alt_texts     jsonb not null,           -- 패널별 alt text
  text_layer    jsonb not null,           -- 대사·수식·위치
  is_active     boolean not null default true,
  published_by  text, published_at timestamptz default now(),
  superseded_at timestamptz, superseded_by bigint references kg.concept_webtoons(id),
  title         text,                   -- 웹툰 제목(개념 제목과 따로, 버전마다; 없으면 화면은 개념 제목)
  unique (concept_id, version)
);
create unique index if not exists concept_webtoons_active on kg.concept_webtoons (concept_id) where is_active;
```
- 새 버전 게시 시 기존 활성 행을 비활성화하고 새 행을 넣는다(삭제하지 않음).
- `title`: 작업 화면 게시는 직전 활성 버전의 제목을 이어받고, 되돌리기는 대상 버전의 제목을 복사하고, 뷰어 편집 게시는 초안 제목을 쓴다. 웹 서버가 멱등 DDL로 열을 보장한다(`ensureC2wColumns`).
- 게시 후 `kg.work_log`에 기록한다. `category` CHECK에 `webtoon`을 추가해야 한다(마이그레이션, D11).

### 14.3 객체 저장소
```
webtoon/{env}/concepts/{conceptId}/v{version}/
  panels/{panelId}.raw.png
  panels/{panelId}.webp
  episodes/{n}/strip.webp
  episodes/{n}/seg-{k}.webp
  thumbnail.webp
  manifest.json
webtoon/{env}/bible/v{bibleVersion}/...
```
- 기존 `web/src/lib/server/s3.ts`(MinIO, `S3_*`)를 재사용한다. 키의 한글은 NFC로 맞춘다.
- 앱 제공: 읽기 API `GET /api/webtoons/[conceptId]` → 활성 버전의 manifest·세그먼트 URL·텍스트 레이어·alt text. 비공개 버킷이면 서명 URL(유효시간 설정).
- dev와 prod는 접두사(`webtoon/dev`, `webtoon/prod`)와 DB를 분리한다.

## 15. CLI `npm run c2w -- <command>`
| 명령 | 동작 |
|---|---|
| `plan --scope <pilot\|ids\|unit\|all>` | 호출·쓰기 없음. 대상 수, 묶음 구성, 예상 패널 수·비용 |
| `bundle` | 단계 1 |
| `script` | 단계 2~3 |
| `verify` | 단계 4(교차 검증·수정) |
| `render` | 단계 6. `script_approved`만 |
| `compose` | 단계 7~8 |
| `qa` | 단계 9 자동 검사 |
| `publish` | 단계 10. `approved`만 |
| `bible` | 캐릭터 참조 시트 생성(승인 필요) |
| `report --run <id>` | 리포트 |
공통 플래그: `--ids`, `--unit <unitId>`, `--call-models`, `--write`, `--env dev|prod`, `--confirm-prod`, `--budget`.
- 플래그 검증은 p2c `cli.ts`와 같다: 플래그가 없으면 dry-run(프롬프트·요청 내용을 `reports/`에 저장), `--write`는 `--call-models`와 함께, `--env prod`인데 `--confirm-prod`가 없으면 exit 2이고 DB에 연결하지 않는다.
- 승인은 CLI가 아니라 검토 화면에서 사람이 한다. CLI에 `--approve`는 두지 않는다.

## 16. 비용 추정
개념 1편 비용 =
```
C = C_outline + C_script + C_verify × (1 + r_revise) + C_revise × r_revise
  + P × C_image × (1 + r_regen) + C_qa_vision × P
```
- `P`: 패널 수(기본 12~24), `r_revise`: 수정 비율, `r_regen`: 패널 재생성 비율.
- 텍스트 비용 = 입력 토큰 × 입력 단가 + 출력 토큰 × 출력 단가. 단가는 구현 시 공식 요금표를 확인해 `c2w.config.pricing`에 넣는다.
- 이미지 비용(확인값, 2026-12-13): `gemini-nano-banana-3` 2K 장당 $0.0504(Batch $0.0252), 1K $0.0336. 참조 이미지 입력은 입력 토큰으로 따로 과금되므로 파일럿에서 실측한다.
- 예시 계산(이미지 출력만, 재생성 제외): 18컷 × $0.0504 ≈ $0.91/편. 427개 고등 개념이면 약 $389(재생성·텍스트·QA 별도). 파일럿 실측 후 다시 계산한다.
- 모든 호출의 토큰·이미지 수·비용을 `c2w.model_call`에 기록한다.

## 17. 저작권·라이선스
- 생성 이미지의 권리·상업적 이용 조건은 공급자 약관을 확인해 `docs/c2w-licensing.md`에 기록한다(D10).
- 참조 시트·스타일 참조에는 권리가 있는 이미지만 쓴다. 기존 만화·웹툰 작가 그림을 참조로 넣지 않는다.
- 원천 콘텐츠: 개념 본문(legacy 개념), 교재에서 NotebookLM으로 추출한 색인·딕셔너리·퀴즈, 기출문제. **교재·기출 원문을 웹툰에 그대로 옮기지 않고** 개념 설명과 예시는 새로 쓴다. 대표 문제는 출처 표기 방식과 사용 권리를 확인한다(D10).
- 글꼴·라이브러리 라이선스(Noto OFL, KaTeX MIT, sharp 라이선스)를 확인하고 고지 파일을 둔다.
- 생성 이미지의 SynthID 워터마크는 유지한다.

## 18. 접근성
- 패널마다 `altText`(장면 + 대사 요약).
- 텍스트 레이어 JSON을 항상 저장해 스크린리더·검색·번역에 쓴다.
- 수식은 LaTeX 원문을 함께 저장한다.
- 글자 대비 4.5:1 이상, 최소 글자 크기(§10), 색만으로 뜻을 구분하지 않음.

## 19. 검토 화면 `/concept2webtoon`
- 목록: 개념, 단원, 상태, 비용, 사유 필터.
- 상세 왼쪽: 개념 묶음(본문, 선수 개념, 색인 묶음, 대표 문제).
- 상세 오른쪽: 개요 → 스크립트(패널 카드: 그림 지시, 대사, 수식) → 검증 결과 → 패널 이미지 → 세로 스크롤 미리보기.
- 동작: 스크립트 수정·승인·반려, 패널 재생성, 대사 위치 조정, 게시 승인. 모든 동작은 `c2w.review`에 기록.
- 웹 게시: 게시 승인하면 이어서 게시(단계 10)까지 한다. '게시 승인됨'으로 남은 개념은 "게시하고 보기"로 게시한다(`POST /api/c2w/jobs/{id}/publish`). 모킹 결과나 저장소에 매니페스트가 없는 합성본은 게시하지 않는다. 게시된 개념은 "웹툰 보기"로 뷰어(`/concept2webtoon/view/{id}`)를 새 창에 연다. 뷰어는 활성 게시본을 보여 주고, `?v=N` 으로 내려간 이전 게시본도 본다(버전 목록·이전 버전 안내). 이전 게시본에서 "이 버전으로 되돌리기"를 누르면 그 내용을 새 버전으로 다시 게시한다(현재 버전은 내려가고 행은 지우지 않음, `POST /api/c2w/jobs/{id}/rollback`). 버전 목록에는 `v3=v1`처럼 원래 버전을 표시한다.
- 뷰어 편집(`?edit=1`, 지금 게시본에서만 "수정"): 웹툰 제목(개념 제목과 따로), 맨 앞·패널마다 판서/노트 패널 추가, 패널 편집(말풍선·내레이션·수식 상자를 서버 합성과 같은 모양의 객체로 올려 옮기기·크기·글·종류·정렬(왼쪽·가운데·오른쪽, 층의 `align`) 고치기·추가·지우기 — 글의 줄바꿈은 그대로 줄이 된다, 덧그림, 위·아래 잘라내기 — '확인'을 누르면 편집기 캔버스 스냅숏을 잘라 그대로 패널 그림으로 쓴다. 객체 그림은 `POST …/draft/render` 가 패널 합성과 같은 `bubbleSvg` 로 그린다), 패널 삭제. 편집은 개념당 하나의 초안(`c2w.webtoon_draft`)에 모이고 "게시"를 눌러야 새 게시 버전이 된다(`POST /api/c2w/webtoons/{id}/draft/publish`). 편집 그림·세그먼트·매니페스트는 `webtoon/{env}/concepts/{id}/edits/` 아래, 편집 매니페스트는 자산 행을 남기지 않는다. 그사이 다른 버전이 게시되면 초안은 게시할 수 없다(409). 모킹 모드에서는 편집하지 않는다. 초안 고치기는 읽은 판(`updated_at`)이 그대로일 때만 되고(다른 탭·게시·버리기와 겹치면 409), 초안을 버리거나 게시하면 어느 게시본·초안도 가리키지 않는 편집 그림(`edits/{uuid}.png` 파일과 자산 행)을 지운다. 편집 그림은 작업 화면 자산 목록에 넣지 않는다. 설계: `docs/superpowers/specs/2026-12-15-c2w-viewer-edit-design.md`.
- 기존 p2c/i2c 화면 구성과 수정요청 버튼 스타일을 따른다.

## 20. 파일럿 (10개 개념)
1. 고등 개념에서 과목·유형(정의·정리·공식)을 고르게 10개. 색인 묶음이 있는 개념 위주, 없는 개념 2개 포함.
2. 캐릭터 바이블·참조 시트를 먼저 만들고 승인받는다.
3. 작성 방향 2가지(Gemini 작성/Claude 검증, 반대)와 이미지 모델 2가지를 비교한다.
4. 측정: 스크립트 수학 오류 수(사람 판정), 검증 모델의 오류 검출률, 패널 글자 검출률, 캐릭터 일관성(사람 5점 척도), 합성 결함 수, 개념당 비용·시간.
5. 목표 예시(D13): 게시 승인본 수학 오류 0, 캐릭터 일관성 평균 ≥ 4/5, 자동 QA 통과율 ≥ 80%, 개념당 사람 수정 ≤ 3곳.

## 21. 테스트
| # | 내용 | 기대 |
|---|---|---|
| T1 | 색인 묶음·대표 문제가 있는 개념 | 묶음에 모두 포함, `input_hash` 안정 |
| T2 | 색인 연결 없음 | `no_index_bundle`, 진행 |
| T3 | 대표 문제 없음 | 딕셔너리 예시로 대체 |
| T4 | 개념 본문 없음 | `skipped_no_content` |
| T5 | 개요에 beat 누락 | 스키마 검증 실패 → 1회 재요청 |
| T6 | 검증 모델이 `error` 보고 | 수정 1회 → 재검증, 남으면 `human_review` |
| T7 | 잘못된 LaTeX | 코드 검사 `error` |
| T8 | `imagePrompt`에 `$...$` 포함 | 코드 검사 실패 |
| T9 | 스크립트 미승인 상태에서 `render` | 거부, 이미지 호출 0회 |
| T10 | 같은 입력 재실행 | 모델 호출 0회 |
| T11 | 스크립트 수정 후 | 이전 패널 `stale`, 새 버전 |
| T12 | 이미지에 글자 검출 | 재생성 최대 2회 → 사람 확인 |
| T13 | 일부 패널 실패 | 성공분 보존, 실패분만 재시도 |
| T14 | 말풍선 넘침·겹침 | 합성 QA 경고 |
| T15 | 세그먼트 분할 | 패널 중간에서 자르지 않음, 폭 800 |
| T16 | 새 버전 게시 | 기존 활성 비활성화, 새 행 활성 |
| T17 | `--env prod --write`만 | exit 2, DB 연결 없음 |
| T18 | 기본 실행 | DB 쓰기 0, 모델 호출 0 |
| T19 | 로그·리포트·`model_call` | 키·인증 헤더 없음 |
| T20 | 패널 alt text·텍스트 레이어 | 모든 패널에 존재 |

- 모델·이미지 API는 msw 등으로 모킹한다. 테스트에서 유료 호출을 하지 않는다.
- 합성·레이아웃은 고정 입력 이미지로 스냅샷 비교(허용 오차 설정).

## 22. 수용 기준
- [ ] `docs/c2w-schema.md`에 실제 테이블·수량(조회 시점 포함) 기록
- [ ] 단계 1~10이 CLI와 상태로 이어지고, 두 사람 게이트(스크립트·게시) 없이는 다음 단계로 가지 않음
- [ ] 이미지에 글자·수식을 그리지 않고, 합성은 코드로 수행
- [ ] 교차 검증·수정·사람 승인 경로가 T5~T9로 확인됨
- [ ] 멱등, 버전 보존, 수동 수정 보존, 중단 후 재개
- [ ] 게시본이 `concept_id`로 연결되고 manifest·alt text·텍스트 레이어를 포함
- [ ] 보안: `.env` 키만, 로그 마스킹, dev 우선, dry-run 기본, `--confirm-prod`
- [ ] 파일럿 리포트와 모델 비교 결과 제출 → 사용자 승인 후 확대
- [ ] lint/typecheck/test 통과. 배포·push·운영 반영은 사용자 지시 후에만

## 23. 결정 필요 항목
| # | 항목 | 기본값(제안) | 대안 |
|---|---|---|---|
| D1 | 분량 | 개념당 1편, 1화, 12~24컷 | 여러 화 / 단원 단위 묶음 |
| D2 | 작성·검증 모델 | Gemini 작성, Claude 검증 | 반대 / 파일럿 비교 후 결정 |
| D3 | 사람 승인 | 스크립트·게시 두 번 모두 필수 | 검증 통과 시 스크립트 자동 승인 |
| D4 | 캐릭터 | 학생 2 + 선생님 1 고정 | 사용자 지정 캐릭터·마스코트 |
| D5 | 이미지 모델 | `gemini-nano-banana-3` | `gemini-3-pro-image`, `gemini-nano-banana-2.1`, OpenAI GPT Image |
| D6 | 대표 문제 선택 | p2c 주 개념 일치 문제 중 풀이가 짧고 배점이 낮은 것 | 사람이 지정 / 보조 개념 문제 포함 |
| D7 | 웹툰 폭 | 800px | 690px |
| D8 | 이미지 포맷 | WebP 게시 + PNG 원본 보관 | WebP만 |
| D9 | 글자 표현 | 합성본 + 텍스트 레이어 둘 다 | 앱에서 HTML 오버레이만 |
| D10 | 저작권 | 원문 전재 금지, 새로 작성. 기출 사용 권리 확인 | 사용자·법무 판단 |
| D11 | 작업 이력 분류 | `kg.work_log.category`에 `webtoon` 추가 | 기존 `concept` 사용 |
| D12 | 앱 뷰어 | 읽기 API + manifest만 제공 | 뷰어 화면까지 이 스펙에 포함 |
| D13 | 파일럿 목표 | 수학 오류 0, 일관성 ≥ 4/5, QA 통과 ≥ 80% | 사용자 지정 |
| D14 | 대상 범위 | 고등 개념(427개) | 전체 530개(중학 포함) |
| D15 | 색인 묶음 미반영 | i2c `apply` 전이면 색인 묶음 없이 진행 | i2c 반영 후 시작 |
