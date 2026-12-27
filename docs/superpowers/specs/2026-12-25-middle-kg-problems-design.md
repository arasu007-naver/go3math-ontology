# 중·고등 수학 통합 온톨로지(계층구조 1·2) Knowledge Graph DB 설계

- **작성일**: 2026-12-25
- **적용 범위**:
  - **중등 과정**: [`docs/ontology/수력충전_중등수학_개념총정리-paired.json`](../../ontology/수력충전_중등수학_개념총정리-paired.json) (3종 합본: 259개념/테마, 1,368문항 전 문항 서술형/단답형)
  - **고등 과정**: `web/db/level-high.json` 2022 개정 7개 과목(`L3-HIGH-*`) · 52개 대단원(`L4-H*`), 기존 고등 개념(`kg.math_concepts`), 고등 교재 문제집(예: `특작_수학_10가나-paired.json` 408문항 등) 및 수능·모평 기출(`p2c`/`e2c`)
- **대상 DDL**: [`web/db/problems-schema.sql`](../../../web/db/problems-schema.sql) *(승인 전 미적용)*
- **관련 기존 스펙**: `level-spec.md`, `web/db/schema.sql`, `scripts/migrate-math-concepts/ddl/001-concept-tables.sql`, `docs/p2c-schema.md`, `web/db/level-middle.json`, `web/db/level-high.json`

---

## 1. 목표 및 요구 계층구조 (중등·고등 공통)

중등 3종 합본과 고등학교 7개 과목(52개 대단원) 데이터를 **단일 PostgreSQL `kg` 스키마** 안에서 다음 **두 가지 계층구조**로 동시 수용한다.

| 구분 | 계층구조 1 (개념 중심) | 계층구조 2 (단원·과목 중심) |
| :--- | :--- | :--- |
| **중등 과정 (최상위 단원 + 학년·과목/대단원)** | `L1-*` (primary) · `cur:중학 수학 1~3` · `L3-MID1~3-*` → `개념` → `개념연관문제` | `L1-*` (1,368) · `cur:중학 수학 1~3` (1,071 `subject_problem`) · `L3-MID1~3-*` (1,071 `chapter_problem`) → `단원·과목문제` |
| **고등 과정** | `고등 과목(L3-HIGH-*) [→ 대단원(L4-H*)] → 개념 → 개념연관문제` | `고등 과목(L3-HIGH-*) [또는 대단원(L4-H*)] → 과목·단원문제` |
| **중·고 종단 연계** | `L1-* 영역` 기준 중등 개념·문제 + 고등 대단원(`BELONGS_TO_AREA`) 개념·문제 통합 조회 | `L1-* 영역` 기준 중등·고등 단원문제 통합 조회 |

```mermaid
flowchart TD
    L1["최상위 단원 (L1-NUM ~ L1-GEO)<br/>kg.nodes (6개 고정 영역)"]
    L3M["중등 대단원 (L3-MID1~3)<br/>kg.nodes (27개)"]
    L3H["고등 과목 (L3-HIGH-*)<br/>kg.nodes (7개 과목)"]
    L4H["고등 대단원 (L4-H*)<br/>kg.nodes (52개 대단원)"]

    L1 -->|"L2-*-PRE (HAS_CHILD)"| L3M
    L1 -->|"L2-*-PRE (HAS_CHILD)"| L3H
    L3H -->|"HAS_CHILD (유일 1개)"| L4H
    L4H -.->|"BELONGS_TO_AREA (유일 1개 L1)"| L1

    subgraph H1["계층구조 1: 단원·과목 → 개념 → 개념연관문제"]
        C["개념 / 도형 성질·증명 / 심화 참고<br/>kg.math_concepts (중등 259 + 고등 기존/신규)"]
        PC["개념연관문제<br/>kg.problems"]
        L1 -->|"kg.concept_unit_edges"| C
        L3M -->|"kg.concept_unit_edges"| C
        L3H -->|"kg.concept_unit_edges"| C
        L4H -->|"kg.concept_unit_edges"| C
        C -->|"kg.problem_concept_edges"| PC
    end

    subgraph H2["계층구조 2: 단원·과목 → 단원·과목문제"]
        UP["단원문제 / 과목 종합문제 / 기출<br/>kg.problems"]
        L1 -->|"kg.problem_unit_edges"| UP
        L3M -->|"kg.problem_unit_edges"| UP
        L3H -->|"kg.problem_unit_edges (subject_problem)"| UP
        L4H -->|"kg.problem_unit_edges (chapter_problem / exam_unit)"| UP
    end
```

### 기존 KG 스키마를 건드리지 않는 이유
- `kg.nodes`의 `nodes_level_check` 및 `level_edge_guard` 트리거(`web/db/schema.sql`)는 `L1~L9` 교육과정 계층 무결성을 강하게 보호한다.
- 따라서 프로젝트의 확립된 패턴(`kg.math_concepts`, `kg.concept_unit_edges`, `kg.book_index_concept_edges`)을 그대로 따라 **문제 마스터(`kg.problems`)와 2개의 관계 테이블(`kg.problem_concept_edges`, `kg.problem_unit_edges`)을 전용 테이블로 신설**한다.
- 이 설계는 `docs/p2c-schema.md`의 **Open Decision 1(`<<KG_PROBLEM_LINK>>` 부재)**까지 동시에 해결하도록 `legacy_question_unit_id`, `school_level`, `exam`·`subject_problem`·`chapter_problem` 유형을 기본 제공한다.

---

## 2. 데이터 매핑 명세 (중등 3종 합본 + 고등 7개 과목)

### 2.1 중등 최상위 단원 (`kg.nodes` 기존 고정 시드 6개와 1:1 매칭)

| 합본 `domain.id` | 합본 최상위 단원명 | KG `kg.nodes.id` | KG 표시명 | 개념 수 | 문항 수 |
| :---: | :--- | :---: | :--- | :---: | :---: |
| `I` | I. 수 | `L1-NUM` | 수와 연산 | 34 (`32+0+2`) | 197 (`154+43`) |
| `II` | II. 식의 계산 | `L1-EXPR` | 식과 계산 | 20 (`19+0+1`) | 111 (`90+21`) |
| `III` | III. 방정식과 부등식 | `L1-EQ` | 방정식과 부등식 | 34 (`26+0+8`) | 222 (`150+72`) |
| `IV` | IV. 함수 | `L1-FUNC` | 함수 | 28 (`28+0+0`) | 210 (`183+27`) |
| `V` | V. 도형 | `L1-GEO` | 도형 | 120 (`80+30+10`) | 446 (`341+27+78`) |
| `VI` | VI. 경우의 수와 확률 | `L1-PROB` | 경우의 수·확률·통계 | 23 (`16+0+7`) | 182 (`126+56`) |
| **합계** | **6개 최상위 단원** | **6개 고정 L1** | | **259** | **1,368** |

### 2.2 중등 개념 적재 (`kg.math_concepts`, 총 259개)

#### `source_id` 대역 할당 (충돌 방지 및 그래프 노출 보장)
기존 `kg.math_concepts.source_id` 대역과 겹치지 않으며, `kgGraphQueries.ts`의 `shownConcept` 조건(`source_id > 0 OR source_id <= -200001`)을 자동 만족하도록 **`-300001` 이하**를 할당한다.

| 출처 | 기존/신규 대역 | 개수 | `concept_type` | `school_type` |
| :--- | :---: | :---: | :--- | :--- |
| 기존 원본 MariaDB (고등/중등 개념 포함) | `> 0` | 기존 유지 | 기존 유지 | 기존 유지 |
| 기존 수리논술 (`concepts-essay.json`) | `-100001 ~` | 기존 유지 | 기존 유지 | 기존 유지 |
| 기존 교과서 문답 (`concepts-textbook.json`) | `-200001 ~` | 기존 유지 | 기존 유지 | 기존 유지 |
| **수력충전 중등 필수 개념 (`I-C01`~`V-C16`)** | **`-300001 ~ -300201`** | **201** | `DEFINITION` / `PRINCIPLE` | `MIDDLE` |
| **바이블 중학교 도형 성질·증명 (`G-C01`~`G-C30`)** | **`-300301 ~ -300330`** | **30** | `THEOREM` / `PROOFS` | `MIDDLE` |
| **과학고 수학불패 심화 참고 개념 (`SB-C01`~`SB-C28`)** | **`-300401 ~ -300428`** | **28** | `DETAIL` / `APPLY` | `MIDDLE_ADV` |
| *(향후 확장)* 고등 신규 개념 추가 시 | `-400001 ~` | 필요 시 | 동일 체계 | `HIGH` |

- `statement`, `html_statement`, `html_title`에는 [`web/src/lib/mathjaxHtml.ts`](../../../web/src/lib/mathjaxHtml.ts)가 변환하고 실제 `@mathjax/src`(TeX + CHTML + `liteAdaptor`) 엔진으로 `MathJaxWrapper` 렌더링 오류 0건을 검증한 **HTML + MathJax LaTeX** 본문을 저장한다(바이블 도형 테마는 `##### 도형의 성질` + `##### 증명` 합본 변환).
- `kg.problems`에도 전처리된 Markdown(`problem_md`, `answer_md`, `solution_md`, `key_point`, `hint`)과 함께 `MathJaxWrapper` 0-오류 검증이 완료된 **`problem_html`, `answer_html`, `solution_html`, `key_point_html`, `hint_html`**을 동시 저장한다.
- `written_by = 'seed:middle-kg-v1'`, `math_field = domain.title`로 기록해 출처 추적과 롤백을 명확히 한다.

#### 중등 개념 → 단원 연결 (`kg.concept_unit_edges`) 전략 — 결정 포인트

`kg.concept_unit_edges`는 개념당 **활성 `is_primary = true` 1개 + 활성 `is_primary = false` N개**를 허용한다. 아래 두 방식 중 하나를 승인 시 확정한다.

| 선택지 | `is_primary = true` 대상 | `is_primary = false` 대상 | 장점 | 주의점 |
| :--- | :--- | :--- | :--- | :--- |
| **방안 A (권장 — L1 직속 + L3 병행)** | **`L1-NUM` ~ `L1-GEO`** (요청 계층 1 직결) | 해당 `L3-MID*` 대단원 (자동 매핑) | `L1 → 개념` 1-hop 직접 조회가 `is_primary`로 즉시 성립 | `p2c`의 `OrderKey`는 `L3-MID*` primary를 기대하므로 중등 `p2c` 조회 시 보조 엣지 또는 뷰 참조 필요 |
| **방안 B (기존 L3-MID* 호환 우선)** | 기존 중등 대단원 **`L3-MID1-*` ~ `L3-MID3-*`** | **`L1-NUM` ~ `L1-GEO`** | 기존 `/network`, `/graph`, `p2c OrderKey`와 100% 무수정 호환, `v_hierarchy1_concept_problems`가 `L3→L1` 자동 해소 | `L1` 직속 1-hop 조회 시 `is_primary = false` 또는 뷰 참조 필요 |

> **권장안**: `kg.v_unit_hierarchy` 기반 뷰(`v_hierarchy1_concept_problems`)가 방안 A(`L1-*` 직접)와 방안 B(`L3-MID*` 경유)를 **모두 동일 인터페이스로 투명하게 지원**한다.

---

### 2.3 중등 문제 및 두 계층 관계 매핑 (`kg.problems`, `school_level = 'middle'`, 총 1,368문항)

| 출처 / `section_type` | 문항 수 | 계층구조 1 (`problem_concept_edges`) | 계층구조 2 (`problem_unit_edges` → `L1-*`) |
| :--- | :---: | :--- | :--- |
| 수력충전 `개념 완성 테스트` (`test`) | 768 | **주 개념 1:1 연결 (`primary_concept`)** | 선택: `unit_test` (단원 전체 집계 시 활용) |
| 수력충전 `영역별 개념 총정리` (`review`) | 154 | **주 개념 1:1 연결 (`primary_concept`)** | **연결 (`domain_review`)** |
| 수력충전 `중등★고등 연결 문제` (`bridge`) | 122 | **주 개념 1:1 연결 (`primary_concept`)** | **연결 (`high_bridge`)** |
| 바이블 `중학교 도형 예제` (`appendix_example`) | 27 | **주 개념(도형 테마) 1:1 연결 (`primary_concept`)** | **연결 (`appendix_example`)** |
| 과학고 수학불패 `필수 유형` (`advanced_essential`) | 297 | 참고 개념이 있는 19문항(28건) `reference_note` 연결 | **전 문항 1:1 직결 (`essential_type`)** |
| **합계** | **1,368** | **1,071 주 개념 엣지 + 28 심화 참고 엣지** | **최소 600건 (또는 전 문항 1,368건)** |

---

### 2.4 고등학교 과목(7과목 52대단원) 계층구조 1·2 매핑

`web/db/level-high.json`(2022 개정 교육과정)의 7개 `L3` 과목 노드와 52개 `L4` 대단원 노드를 그대로 활용하며, **추가 `kg.nodes` 변경 없이** 동일한 `kg.problems` · `kg.problem_concept_edges` · `kg.problem_unit_edges` 테이블로 두 계층구조를 지원한다.

#### 대상 고등 과목(`L3-HIGH-*`) 및 대단원(`L4-H*`) 현황

| 순서 | 고등 과목 ID (`L3`, `category='과목'`) | 과목명 | 소속 영역(`L1-*`) | 대단원 ID 범위 (`L4`, `category='대단원'`) | 대단원 수 |
| :---: | :---: | :--- | :--- | :---: | :---: |
| 1 | `L3-HIGH-CM1` | 공통 수학1 | `L1-EXPR`, `L1-EQ`, `L1-NUM`, `L1-PROB` *(다중 영역)* | `L4-HCM1-01` ~ `L4-HCM1-09` | 9 |
| 2 | `L3-HIGH-CM2` | 공통 수학2 | `L1-FUNC`, `L1-GEO` *(다중 영역)* | `L4-HCM2-01` ~ `L4-HCM2-08` | 8 |
| 3 | `L3-HIGH-ALG` | 대수 | `L1-NUM`, `L1-FUNC` *(다중 영역)* | `L4-HALG-01` ~ `L4-HALG-08` | 8 |
| 4 | `L3-HIGH-CAL1` | 미적분Ⅰ | `L1-FUNC` *(단일 영역)* | `L4-HCAL1-01` ~ `L4-HCAL1-07` | 7 |
| 5 | `L3-HIGH-PS` | 확률과 통계 | `L1-PROB` *(단일 영역)* | `L4-HPS-01` ~ `L4-HPS-06` | 6 |
| 6 | `L3-HIGH-CAL2` | 미적분Ⅱ | `L1-FUNC` *(단일 영역)* | `L4-HCAL2-01` ~ `L4-HCAL2-08` | 8 |
| 7 | `L3-HIGH-GEO` | 기하 | `L1-GEO` *(단일 영역)* | `L4-HGEO-01` ~ `L4-HGEO-06` | 6 |
| **합계** | **7개 고등 과목** | | **6개 L1 영역 전체 연계** | **52개 고등 대단원** | **52** |

#### 고등 과목의 두 계층구조 동작 방식

1. **고등 계층구조 1 (`고등 과목 → [대단원] → 개념 → 개념연관문제`)**:
   - 기존 `kg.math_concepts`의 고등 개념들은 이미 `kg.concept_unit_edges`로 `L4-H*` 대단원(또는 과목 `L3-HIGH-*`)에 연결되어 있다.
   - 고등 문제(`kg.problems`, `school_level = 'high'`)를 `kg.problem_concept_edges`로 해당 개념에 연결하면, `kg.v_hierarchy1_concept_problems`가 `L4-H*`의 유일한 `HAS_CHILD` 부모를 따라 `subject_id = 'L3-HIGH-*'`를 자동 산출한다.
   - 따라서 **과목 단위 조회(`WHERE subject_id = 'L3-HIGH-CM1'`)**와 **대단원 단위 조회(`WHERE chapter_id = 'L4-HCM1-02'`)**가 모두 한 번에 동작한다.
2. **고등 계층구조 2 (`고등 과목 / 대단원 → 과목·단원문제`)**:
   - **과목 직결 문제** (예: 과목 전 범위 모의고사, 《특작 10-가/나》 과목 종합·심화 문항, 여러 대단원 융합 기출): `kg.problem_unit_edges(unit_id = 'L3-HIGH-*', relation_kind = 'subject_problem' | 'exam_unit')`로 과목에 직접 부착한다.
   - **대단원 직결 문제** (예: 대단원별 연습·심화문제, 단원 기출): `kg.problem_unit_edges(unit_id = 'L4-H*', relation_kind = 'chapter_problem' | 'exam_unit' | 'essential_type')`로 부착한다.
   - `kg.v_hierarchy2_unit_problems`에서 `WHERE subject_id = 'L3-HIGH-CM1'`로 조회하면 **과목 직결 문제 + 하위 9개 대단원 문제가 누락 없이 통합** 조회되며, 과목 직결만 원하면 `AND attached_unit_id = 'L3-HIGH-CM1'`로 정확히 분리할 수 있다.

#### 다중 영역 고등 과목 팬아웃(Fan-Out) 방지 설계 (`kg.v_unit_hierarchy`)

`L3-HIGH-CM1`(공통 수학1)·`L3-HIGH-CM2`(공통 수학2)·`L3-HIGH-ALG`(대수)는 `L2-*-PRE` 부모를 2~4개 동시에 가진다. 단순 `HAS_CHILD` 재귀로 `L1`을 역추적하면, 예를 들어 `L4-HCM1-07 행렬`이 4개 영역(`EXPR`, `EQ`, `NUM`, `PROB`)에 **4배 중복 노출(팬아웃)**되는 버그가 생긴다.

이를 방지하기 위해 정규화 뷰 `kg.v_unit_hierarchy`는 다음 규칙으로 **모든 `level` 노드당 정확히 1행**만 반환한다.
- **`subject_id`**: 노드 자체가 `L3` 고등 과목이면 자기 자신, `L4-H*` 대단원(또는 `L5` 소단원)이면 유일한 `HAS_CHILD` 상위 `L3` 고등 과목, 중등 노드면 `NULL`.
- **`top_area_id`**:
  - `L1-*` 노드 → 자기 자신.
  - 중등 `L3-MID*` / 고등 `L4-H*` 대단원(및 하위 소단원) → **`BELONGS_TO_AREA` 엣지의 단일 `L1-*`** 사용 (`L4-HCM1-07 행렬` → 오직 `L1-NUM` 1행!).
  - 고등 과목(`L3-HIGH-*`) 직접 부착 → 단일 영역 과목(`미적분Ⅰ·Ⅱ`, `확률과 통계`, `기하`)은 해당 `L1-*`, 다중 영역 과목(`공통 수학1·2`, `대수`)은 `NULL`로 두어 중복 행을 원천 차단한다(`subject_id`로 묶어 조회).

---

## 3. 데이터베이스 스키마 설계 (`web/db/problems-schema.sql`)

```mermaid
erDiagram
    kg_nodes {
        text id PK "L1-*, L3-MID*, L3-HIGH-*, L4-H*"
        text type
        jsonb props
    }
    kg_math_concepts {
        bigint id PK
        int source_id UK ">0 기존, -300001~ 중등"
        text title
        text statement
        text concept_type
        text school_type
    }
    kg_concept_unit_edges {
        bigint id PK
        bigint concept_id FK
        text unit_id FK
        boolean is_primary
        boolean is_active
    }
    kg_problems {
        bigint id PK "GENERATED ALWAYS AS IDENTITY"
        text external_id UK "I-T01-02-01, SB-01-01, TJ-10GA-01-01"
        bigint legacy_question_unit_id UK "optional (p2c/e2c)"
        text school_level "middle | high | common"
        text source_book
        text section_type "test|review|bridge|appendix_example|advanced_essential|subject_problem|chapter_problem|exam"
        text question_format
        text problem_md
        text key_point
        text hint
        text answer_md
        text solution_md
        jsonb meta
        boolean is_active
    }
    kg_problem_concept_edges {
        bigint id PK
        bigint problem_id FK
        bigint concept_id FK
        boolean is_primary
        text relation_kind
        int display_order
        boolean is_active
    }
    kg_problem_unit_edges {
        bigint id PK
        bigint problem_id FK
        text unit_id FK
        text relation_kind "essential_type|domain_review|high_bridge|unit_test|appendix_example|subject_problem|chapter_problem|exam_unit"
        int display_order
        boolean is_active
    }

    kg_nodes ||--o{ kg_concept_unit_edges : "unit_id"
    kg_math_concepts ||--o{ kg_concept_unit_edges : "concept_id"
    kg_math_concepts ||--o{ kg_problem_concept_edges : "concept_id"
    kg_problems ||--o{ kg_problem_concept_edges : "problem_id"
    kg_nodes ||--o{ kg_problem_unit_edges : "unit_id"
    kg_problems ||--o{ kg_problem_unit_edges : "problem_id"
```

### PostgreSQL 모범 사례 적용 내역
1. **기본 키**: 신규 3개 테이블 모두 `BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY` 사용(순차 적재 지역성 확보, SQL 표준).
2. **외래 키 전수 인덱싱**: `problem_id`, `concept_id`, `unit_id`, `superseded_by` 모든 FK 컬럼에 B-Tree 인덱스 생성(`JOIN` 및 `ON DELETE CASCADE` 풀스캔 방지).
3. **부분(Partial) 인덱스**: `WHERE is_active` 조건부 유니크·복합 인덱스(`(school_level, section_type)`, `(source_book, section_type)` 포함)로 이력 행 누적 시에도 활성 조회 성능 유지.
4. **이력 보존(Soft-Supersede)**: 기존 `kg.concept_unit_edges`·`kg.book_index_concept_edges`와 동일하게 `is_active`, `superseded_at`, `superseded_by`를 두어 재배정 감사 이력을 남김.
5. **팬아웃 없는 정규화 뷰**: `kg.v_unit_hierarchy`가 `kg.edges`의 기존 인덱스(`PRIMARY KEY (src, dst, type)`, `edges_dst (dst, type)`)를 활용해 `LATERAL ... LIMIT 1`로 중·고등 계층을 중복 없이 해소.
6. **멱등성**: 전체 DDL이 `IF NOT EXISTS` / `CREATE OR REPLACE VIEW`로 구성되어 재실행 안전.

---

## 4. 계층구조별 표준 조회 SQL (중등 · 고등 · 중·고 종단)

### 4.1 중등 계층구조 1: 최상위 단원(`L1-GEO`) → 개념 → 개념연관문제
```sql
SELECT top_area_id, top_area_name, concept_id, concept_title,
       problem_id, external_id, source_book, section_type, question_format
FROM kg.v_hierarchy1_concept_problems
WHERE top_area_id = 'L1-GEO'
  AND school_level = 'middle'
ORDER BY concept_id, display_order, problem_id;
```

### 4.2 중등 계층구조 2: 최상위 단원(`L1-GEO`) → 단원문제
```sql
SELECT top_area_id, top_area_name, relation_kind,
       problem_id, external_id, source_book, question_format
FROM kg.v_hierarchy2_unit_problems
WHERE attached_unit_id = 'L1-GEO'
  AND relation_kind IN ('essential_type', 'domain_review', 'high_bridge')
ORDER BY relation_kind, display_order, problem_id;
```

### 4.3 고등 계층구조 1: 과목(`L3-HIGH-CM1` 공통 수학1) → [대단원] → 개념 → 개념연관문제
```sql
SELECT subject_id, subject_name, chapter_id, chapter_name,
       concept_id, concept_title,
       problem_id, external_id, source_book, section_type, question_format
FROM kg.v_hierarchy1_concept_problems
WHERE subject_id = 'L3-HIGH-CM1'
ORDER BY chapter_id NULLS FIRST, concept_id, display_order, problem_id;
```

### 4.4 고등 계층구조 2: 과목(`L3-HIGH-CM1` 공통 수학1) → 과목·단원문제
```sql
-- 과목 직결 문제(subject_problem) + 소속 9개 대단원(L4-HCM1-01~09) 단원문제 통합 조회
-- (과목 직결만 보려면 AND attached_unit_id = 'L3-HIGH-CM1' 추가, 특정 대단원만 보려면 AND chapter_id = 'L4-HCM1-02')
SELECT subject_id, subject_name, chapter_id, chapter_name,
       attached_unit_id, relation_kind,
       problem_id, external_id, source_book, question_format, exam_tag
FROM kg.v_hierarchy2_unit_problems
WHERE subject_id = 'L3-HIGH-CM1'
ORDER BY chapter_id NULLS FIRST, relation_kind, display_order, problem_id;
```

### 4.5 중·고등 종단 연계: 특정 최상위 영역(`L1-FUNC` 함수)의 중등 → 고등 전체 개념·문제 흐름
```sql
SELECT school_level, subject_name, chapter_name, concept_title, external_id, source_book
FROM kg.v_hierarchy1_concept_problems
WHERE top_area_id = 'L1-FUNC'
ORDER BY CASE school_level WHEN 'middle' THEN 1 ELSE 2 END,
         subject_id NULLS FIRST, chapter_id NULLS FIRST, concept_id, display_order;
```

---

## 5. 웹 앱 및 파이프라인 연동 범위

적재 완료 후 웹 시각화(`/graph`)에서 중·고등 두 계층을 함께 탐색하려면 아래 2곳만 점진 확장한다.
1. **`web/src/lib/server/kgGraphQueries.ts`**:
   - `GraphNodeType`에 `"problem"` 추가, `GraphEdgeType`에 `"CONCEPT_HAS_PROBLEM"`, `"UNIT_HAS_PROBLEM"` 추가.
   - `getNodeSubgraph(nodeId)` 확장:
     - `concept:<id>`: `kg.problem_concept_edges`로 연결된 개념연관문제 반환 (중등·고등 공통).
     - `L1-*` / `L3-MID*` / `L3-HIGH-*` / `L4-H*`: `kg.problem_unit_edges`로 직결된 단원·과목문제와 `kg.concept_unit_edges`로 연결된 개념을 함께 반환.
   - `getGraphOverview()`의 `stats`에 `problemCount`(중등/고등 구분 가능) 추가(기존 `to_regclass('kg.problems')` 가드 패턴 동일 적용).
2. **적재 스크립트 설계**:
   - **중등 적재 (`web/scripts/db-import-middle-kg.ts`)**: `수력충전_중등수학_개념총정리-paired.json` 적재 (`school_level = 'middle'`, `written_by = 'seed:middle-kg-v1'`).
   - **고등 적재 (`web/scripts/db-import-high-kg.ts` 및 `p2c` 연동)**: *(특작 수학 10-가/나 구현됨. 장→단원 대응은 `web/db/high-textbook-tukjak.json`, `p2c` 연동은 미구현)* 향후 고등 교재(예: `특작_수학_10가나-paired.json`) 및 `p2c` 판정 결과를 동일한 `kg.problems` (`school_level = 'high'`) + `problem_concept_edges` + `problem_unit_edges`(`L3-HIGH-*` / `L4-H*`)로 적재.
   - 기존 `db-import-textbook-qa.ts`와 동일한 **3-모드 안전 실행 구조** 적용: 기본 **DRY RUN**(검증 후 `ROLLBACK`), `--write`(`COMMIT` + `kg.work_log`), `--restore`(출처 기준 안전 원복).

---

## 6. 적재 전 확인 및 검증 체크리스트

1. **DDL 적용 전 확인**:
   - `kg.nodes`에 `L1-NUM`~`L1-GEO` 6개 시드 및 `L3-HIGH-CM1`~`L3-HIGH-GEO` 7개 과목·52개 `L4-H*` 대단원 존재 확인.
   - `kg.math_concepts`의 `source_id <= -300001` 구간 미사용 확인.
2. **뷰 팬아웃 무결성 검증**:
   - `SELECT unit_id, COUNT(*) FROM kg.v_unit_hierarchy GROUP BY unit_id HAVING COUNT(*) > 1;` → **0건**.
   - `SELECT unit_id, top_area_id, subject_id, chapter_id FROM kg.v_unit_hierarchy WHERE unit_id IN ('L1-GEO', 'L3-HIGH-CM1', 'L3-HIGH-GEO', 'L4-HCM1-07');`
     - `L1-GEO`: `top_area_id='L1-GEO', subject_id=NULL, chapter_id=NULL`
     - `L3-HIGH-CM1`: `top_area_id=NULL, subject_id='L3-HIGH-CM1', chapter_id=NULL`
     - `L3-HIGH-GEO`: `top_area_id='L1-GEO', subject_id='L3-HIGH-GEO', chapter_id=NULL`
     - `L4-HCM1-07`: `top_area_id='L1-NUM', subject_id='L3-HIGH-CM1', chapter_id='L4-HCM1-07'`
3. **중등 3종 합본 적재 후 자동 검증 쿼리**:
   - 개념 수 = `259` (`source_id BETWEEN -300428 AND -300001`).
   - 문제 수 = `1,368` (`school_level = 'middle' AND is_active = true`).
   - 계층구조 1 활성 주 개념-문제 엣지 = `1,071` + 심화 참고 엣지 = `28`.
   - 계층구조 2 `essential_type` = `297`, `domain_review` = `154`, `high_bridge` = `122`, `appendix_example` = `27`.
   - 고아(Orphan) 문제 0건: 모든 `kg.problems` 행이 `problem_concept_edges` 또는 `problem_unit_edges` 중 최소 1개 이상에 활성 연결.
