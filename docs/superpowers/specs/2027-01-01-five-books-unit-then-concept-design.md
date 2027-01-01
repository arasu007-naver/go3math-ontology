# 5권 교재 기반 2단계(단원 할당 → 개념 예제 선별) 자동화 및 `/concept-examples` 원클릭 승인 설계

- **작성일**: 2027-01-01
- **상태**: 초안 (사용자 승인 대기)
- **대상 범위**: 5권 기본 교재(`수학독본`, `이론수학대전`, `증명수학`, `알파테크닉 I`, `알파테크닉 II`, 총 3,989문항) → 2022 개정 교육과정 고등 5과목(38개 대단원: 공통수학1·2, 대수, 미적분Ⅰ, 확률과 통계)

---

## 1. 배경과 목적 (Intent & Why)

1. **근본 원인**: 5권 기본 교재는 2022 개정 교육과정과 단원 구성이 다르거나 이전 교육과정 기준입니다. 이 문항들을 곧바로 336개 고등 개념에 매핑(`suhak-dokbon-v1`, `p2c`)한 결과:
   - `L4-HCM2-01`(집합) 실데이터 감사에서 확인되었듯, `증명수학 제24장` 집합 문제 12건이 옆 단원(`L4-HCM2-02` 명제의 `#16 명제와 조건`)에 쏠리고, 다항식·부등식·대학 집합론 문제가 집합에 섞이는 대규모 오배정이 발생했습니다.
   - 38개 대단원 전반에서 인접 단원 간 비정상 쏠림(`합의/곱의 법칙 2 ↔ 순열과 조합 32`, `집합 20 ↔ 명제 90`, `삼각함수 활용 12 ↔ 삼각함수 156` 등)이 반복되고 있습니다.
2. **운영 일정 제약**:
   - **2027-01-31까지**: 공통수학1(9) · 공통수학2(8) · 대수(8) = **25개 대단원** 강의·플래너·만화 완수
   - **2027-02-15까지**: 미적분Ⅰ(7) · 확률과 통계(6) = **13개 대단원** 완수 (총 **38개 대단원**)
3. **핵심 전략**: 문제를 개념에 바로 매핑하지 않고 **1단계(현 교육과정 대단원 할당) → 2단계(단원 내 개념별 대표 예제 선별)**로 분리합니다.
   - **1단계** 완료만으로 각 대단원의 **단원문제(후보문제) 풀**이 깨끗하게 정비되어 `/planner` 단원문제 쿼터를 충족하고,
   - **2단계**에서 좁혀진 단원 풀 안에서 개념 본문 전체 기준으로 **기본형 1 + 변형형 1**을 자동 추천해 `/concept-examples`에서 **원클릭 승인**합니다.

---

## 2. 목표 · 비목표 · 안티목표

### 목표 (Goals)
- **원본 우선 불변 원칙 (`MariaDB → KG DB → Cache`)**: 모든 개념(`math_concepts`)과 문제(`question_units`)는 반드시 MariaDB 원본에 먼저 적재·수정한 뒤 KG DB와 캐시까지 전파한다.
- 6권 전체(`수학독본`, `이론수학대전`, `증명수학`, `알파테크닉 I`, `알파테크닉 II`, `특작_수학_10가나`)의 예제·유제·연습문제를 2022 개정 교육과정 대단원(또는 과정 외)으로 정확히 재할당한다.
- 대단원 내부에서 **개념 예제(Worked Example)**와 **단원문제(Chapter Problem)**를 교육적 기준(인지부하 이론·변이이론)으로 분리한다.
- `/concept-examples` 화면 안에서 AI 제안을 확인하고 **원클릭 승인 / 무시**할 수 있게 하여, 별도 도구 전환 없이 단원 정제를 끝낸다.
- 사람이 수동으로 편집·전이한 기존 엣지(`handEdited`, `candidate-transfer`, `problem-transfer`, `concept-to-unit-transfer`)는 절대 덮어쓰지 않는다.

### 비목표 (Non-Goals)
- 수능 기출(`e2c`, `p2c` 기존 기출 파이프라인) 전면 개편은 2월 중순 이후로 미룬다.
- AI가 DB를 무인 자동 덮어쓰기하는 기능은 만들지 않는다(모든 최종 반영은 사람 승인 기반).
- 5권에 아예 없는 개념의 신규 문항 자동 생성은 2단계에서 `missing_example` 플래그로 식별만 하고, 필요 시 별도 생성 액션으로 분리한다.

### 안티목표 (Anti-Goals)
- 적합한 기본 예제가 없는 개념에 복합·심화 문제를 억지로 배정하는 것 (`minItems: 1` 금지).
- 대학 수준·과정 외 문항(예: 무한집합 농도 $\aleph$, 상한 $\operatorname{lub} S$)이 고1 정규 플래너에 노출되는 것.

---

## 3. 검토한 접근 방식 (Approaches)

| 축 | 검토한 대안 | 선택 | 사유 |
|---|---|---|---|
| **분류 구조** | ① 문제 → 개념 직접 매핑 (`p2c` 개선)<br>② **1단계(문제 → 대단원) → 2단계(단원 풀 → 개념 예제)** | **② 선택** | 5권은 현 교육과정과 단원이 달라, 먼저 ~52개 대단원(+과정외)으로 좁혀야 정확도가 높고 인접 단원 쏠림이 해소됨 |
| **제안 생성·저장** | ① 화면에서 실시간 LLM 호출<br>② 로컬 JSON 파일<br>③ **PG 전용 리뷰 테이블 + 야간 배치 CLI + 화면 원클릭 승인** | **③ 선택** | `concept-cross`의 `concept_prerequisite_reviews`와 동일한 검증 패턴. Claude Batch 50% 할인 + 낮에는 대기 0초 원클릭 승인 + 승인/거절 이력 영구 보존 |

---

## 4. 1단계 설계: 5권 문항 → 2022 개정 교육과정 대단원 할당 (`p2u`: Problem-to-Unit)

### 4.1 대상 문항
- `kg.problems` 중 `is_active = true`이고 `source_book`이 5권(`수학독본`, `이론수학대전`, `증명수학`, `알파테크닉 I`, `알파테크닉 II`)에 해당하는 전체 문항 (현재 3,989건, `section_type` 무관하게 예제·유제·단원문제 모두 포함).
- **보호 규칙**: 사람이 이미 수동 전이(`source IN ('problem-transfer', 'concept-to-unit-transfer', 'candidate-transfer', 'unit-transfer')`)하거나 `handEdited` 표시된 문항은 기본 스킵(옵션으로만 재평가).

### 4.2 분류 대상 (Target Units)
- 2022 개정 고등 7과목 대단원(`L4-H*`, 52개 — 우선순위는 마감 대상 5과목 38개)
- 중등 대단원(`L3-MID*`)
- **`OUT_OF_CURRICULUM`** (대학 수학·올림피아드·정규 외 대수 구조 등) — 세부분류 사유 기록 (`university` / `olympiad` / `legacy_only`)

### 4.3 판정 파이프라인 (Gemini + Claude + JEV, Batch 50% 할인)
- **입력**: 문항 본문(`problem_md`) + 풀이(`solution_md`) + 출처 메타(`source_book`, `section_label`) + 2022 개정 대단원 목록(단원명 + 핵심 개념 제목 요약)
- **출력 JSON**:
  ```json
  {
    "unitId": "L4-HCM2-01 | OUT_OF_CURRICULUM",
    "confidence": 0.92,
    "curriculumFit": "standard | advanced | out_of_curriculum",
    "reason": "집합의 연산 법칙(드모르간·차집합)을 직접 증명하는 문항"
  }
  ```
- **합의 규칙**:
  - 두 모델이 같은 `unitId` 합의 + 평균 `confidence >= 0.85` + `curriculumFit !== "out_of_curriculum"` → `review_bucket = 'auto_ready'` (과목 단위 일괄 승인 대상)
  - 의견 불일치 시 JEV 중재 → `review_bucket = 'needs_review'` (사람 검수 대상)
  - `OUT_OF_CURRICULUM` 판정 또는 `confidence < 0.85` → `review_bucket = 'needs_review'`

### 4.4 리뷰 테이블: `kg.unit_routing_reviews`
- 주요 컬럼: `id`, `problem_id` (UNIQUE per active run), `current_unit_ids` (jsonb), `proposed_unit_id`, `curriculum_fit`, `confidence`, `judged_by` (`agree` / `jev`), `reason`, `review_bucket` (`auto_ready` / `needs_review`), `status` (`pending` / `approved` / `rejected` / `applied`), `reviewed_by`, `reviewed_at`, `created_at`.
- **반영(`apply`) 동작**:
  1. 승인된 문항의 `kg.problem_unit_edges`를 `proposed_unit_id` (`relation_kind = 'chapter_problem'`, `source = 'p2u-v1'`)로 정리(기존 `suhak-dokbon-v1` 단원 엣지는 soft-supersede).
  2. `OUT_OF_CURRICULUM` 승인 시 `L4-H*` 단원 엣지를 비활성화해 정규 플래너 노출 차단.
  3. **기존 자동 개념 엣지 정리 옵션**: 다른 단원으로 이동된 문항의 `source = 'suhak-dokbon-v1'` 개념 엣지는 자동 비활성화(단, 수동 전이 엣지는 보호) → 이동된 대단원의 깨끗한 **후보 문제(단원문제) 풀**로 즉시 합류.
  4. 반영 완료 후 `invalidateKgCache()` + `kg.work_log` 기록.

### 4.5 CLI 및 검수 UI
- CLI: `npm run p2u -- --book=all --dry-run` / `--mode=batch` / `--apply --subject=HCM1`
- 검수: `/utilities`에 `'교재 단원 재할당'` 탭 추가(과목별 필터, `auto_ready` 일괄 승인 버튼 + `needs_review` 카드별 승인/단원변경/거절).

---

## 5. 2단계 설계: 단원 내 개념별 대표 예제 선별 (`c2e`) + `/concept-examples` 원클릭 승인

### 5.1 전제
1단계가 끝난 대단원(`unitId`)의 **확정된 단원문제 풀**과 **해당 단원의 개념 전체(`statement` 본문 + 선수관계 순서)**를 입력으로 실행합니다.

### 5.2 교육적 4대 루브릭 (인지부하 이론 + 변이이론)
각 개념에 대해 단원 내 후보 문제들을 평가하여 **최대 2개(0개 허용)**를 추천합니다:
1. **개념 순수성 (Purity)**: 대상 개념이 풀이의 핵심이며, `concept_prerequisites` 순서상 **미학습 뒤 개념이 섞이지 않았는가** (코드 레벨 선수관계 게이트 병행).
2. **인지 부하 적정성 (Cognitive Load)**: 개념 첫 이해를 방해하는 과도한 복합 조건·경시 발상이 없는가.
3. **변이 보완성 (Variation Pair)**:
   - `basic` (**예제 1 · 기본형**): 정의·공식을 가장 순수하게 1회 직접 적용하는 표준 문항
   - `variation` (**예제 2 · 변형·경계형**): 부호·역방향·조건 변형·자주 틀리는 함정 등 핵심 특징을 대비시키는 문항
4. **본문 정합성 (Alignment)**: 개념 본문(`statement`)의 정의·기호·전개와 풀이가 자연스럽게 이어지는가.

- **억지 배정 금지**: 기준 미달 시 `missing_basic` / `missing_variation` 플래그를 기록하고, 남은 문항은 그대로 **단원문제**로 유지합니다.

### 5.3 리뷰 테이블: `kg.c2e_suggestions`
- 주요 컬럼: `id`, `unit_id`, `concept_id` (nullable), `problem_id` (nullable), `action_type` (`promote_basic` | `promote_variation` | `demote_to_unit` | `move_to_concept` | `missing_example`), `target_concept_id` (nullable), `target_unit_id` (nullable), `score`, `reason`, `status` (`pending` | `approved` | `dismissed`), `reviewed_by`, `reviewed_at`, `created_at`.
- 거절(`dismissed`)한 제안은 배치 재실행 시 다시 올리지 않음.

### 5.4 `/concept-examples` 원클릭 승인 UI 연동
기존 3열 화면([ConceptExamplesClient.tsx](file:///Users/jaesung/QoollaWorkspace/go3math-ontology/web/src/components/concept-examples/ConceptExamplesClient.tsx))에 최소 UI만 추가합니다:
1. **API 2개 추가**:
   - `GET /api/math-ontology/c2e-suggestions?unitId=<unitId>` (해당 단원의 `pending` 제안 목록 반환)
   - `POST /api/math-ontology/c2e-suggestions/resolve` (`{ suggestionId, decision: "approved" | "dismissed" }`)
2. **왼쪽 개념 카드**: 해당 개념의 `pending` 제안 수(`AI N`) 및 예제 부족(`기본/변형 부족`) 배지 표시.
3. **가운데 예제 카드**:
   - **[이미 구현 완료]** `'단원 문제로'` 원클릭 버튼 (즉시 `problem-concept-unit-transfer` 호출).
   - AI가 `demote_to_unit` 또는 `move_to_concept`를 제안한 카드 하단에 인라인 배너 + **[승인(즉시 전이)]** / **[무시]** 버튼 표시.
4. **오른쪽 후보 문제 상단**:
   - 선택한 개념의 `promote_basic` / `promote_variation` 추천 카드를 상단에 고정 표시(역할 배지 `기본형`/`변형형` + 선정 근거 1줄) + **[예제로 승인]** (기존 `POST /api/math-ontology/concept-examples` 호출) / **[무시]** 버튼.

---

## 6. 실 운영 일정과의 결합 (2027-01-01 ~ 2027-02-15)

| 기간 | 자동화 작업 | 실 운영 (강의 · 플래너 · 만화) |
|---|---|---|
| **1/1 ~ 1/3** | 1단계(`p2u`) 구현 및 5권 전체(3,989문항) 야간 배치 1회 실행 | `'단원 문제로'` 원클릭 버튼 즉시 활용, 공통수학1 1~2단원 착수 |
| **1/4 ~ 1/7** | 공통수학1·2 `p2u` 검수·반영 완료 + 2단계(`c2e`) UI/배치 가동 | 공통수학1 5단원 강의·플래너 완료 |
| **1/8 ~ 1/31** | 대수 `p2u` 반영 + 주간 6단원씩 `c2e` 원클릭 승인 | **공통수학1(9) · 공통수학2(8) · 대수(8) 25단원 완수** |
| **2/1 ~ 2/15** | 미적분Ⅰ·확률과 통계 `p2u` 반영 + `c2e` 원클릭 승인 | **미적분Ⅰ(7) · 확률과 통계(6) 13단원 완수 (총 38단원 완료)** |

---

## 7. 구현 시 결정 위임 및 검증 기준

- **구현자에게 위임되는 세부 사항**: 배치 청크 크기, 재시도/백오프 전략, UI 배지 색상·아이콘 디테일.
- **수용 기준**:
  1. `p2u` 파일럿(공통수학2 집합+명제)에서 `#16 명제와 조건`에 잘못 묶인 `증명수학 제24장` 집합 문항들이 `L4-HCM2-01`로 회수 제안되고, 대학 집합론 문항은 `OUT_OF_CURRICULUM`으로 분류된다.
  2. `p2u` 반영 시 사람이 수동 편집·전이한 엣지는 변경되지 않는다.
  3. `c2e`가 단원 확정 풀에서 개념당 `basic`/`variation` 최대 2개를 추천하며, 미학습 개념이 섞인 문항은 추천에서 제외된다.
  4. `/concept-examples`에서 `[승인]` 클릭 시 기존 전이·등록 API가 호출되고, 제안 상태가 `approved`로 바뀌어 새로고침 후 다시 나타나지 않는다.
