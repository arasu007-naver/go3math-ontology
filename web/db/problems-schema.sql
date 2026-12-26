-- 중·고등 통합 수학 문제 및 계층구조 1·2 Knowledge Graph 스키마
--   계층구조 1: 최상위 단원(L1-*) · 중학 학년과목(cur:중학 수학 1~3)/대단원(L3-MID*) · 고등 과목(L3-HIGH-*)/대단원(L4-H*)
--               → 개념(kg.math_concepts, MathJax HTML 검증본) → 개념연관문제(kg.problems)
--   계층구조 2: 최상위 단원(L1-*) · 중학 학년과목(cur:중학 수학 1~3)/대단원(L3-MID*) · 고등 과목(L3-HIGH-*)/대단원(L4-H*)
--               → 단원·과목문제(kg.problems, MathJax HTML 검증본)
--
-- 설계 문서: docs/superpowers/specs/2026-12-25-middle-kg-problems-design.md
-- 원칙:
--   1. 기존 kg.nodes / kg.edges / kg.math_concepts / kg.concept_unit_edges 및 트리거를 변경하지 않는다.
--   2. 여러 번 실행해도 안전하다(멱등).

CREATE SCHEMA IF NOT EXISTS kg;

-- 1. 문제 마스터 (중등 서술형/단답형, 고등 교재·과목 종합문제, 수능·모평 기출 공용)
CREATE TABLE IF NOT EXISTS kg.problems (
  id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  external_id             TEXT        NOT NULL UNIQUE,   -- 예: I-T01-02-01, G-EX-01, SB-01-01, TJ-10GA-01-01
  legacy_question_unit_id BIGINT      UNIQUE,            -- 선택: 외부 MariaDB question_units.id (p2c/e2c 연동용)
  school_level            TEXT        NOT NULL DEFAULT 'middle'
                          CHECK (school_level IN ('middle', 'high', 'common')),
  source_book             TEXT        NOT NULL,          -- 예: 수력충전_중등수학_개념총정리, 과학고_수학불패_PART1, 특작_수학_10가나
  section_type            TEXT        NOT NULL
                          CHECK (section_type IN (
                            'test',               -- 단원 개념 완성 테스트
                            'review',             -- 영역별 개념 총정리
                            'bridge',             -- 중등★고등 연결 문제
                            'appendix_example',   -- 부록 도형 성질 예제
                            'advanced_essential', -- 심화 필수 유형 (과학고 수학불패 등)
                            'concept_example',    -- 개념 직결 예제 (Path 1: 과목-단원-개념-예제)
                            'subject_problem',    -- 과목 직결 과목/종합문제 (cur:중학 수학 1~3 / L3-HIGH-*)
                            'chapter_problem',    -- 중·고등 대단원 직결 단원문제 (L3-MID* / L4-H*)
                            'exam'                -- 수능·모평·학평 기출 (p2c/e2c 공용)
                          )),
  section_label           TEXT        NOT NULL DEFAULT '',
  question_format         TEXT        NOT NULL DEFAULT '서술형/단답형'
                          CHECK (question_format IN (
                            '기존 서술형/단답형',
                            '단답형(변환)',
                            '서술형(변환)',
                            '심화 서술형/단답형',
                            '서술형/단답형',
                            '선택형'
                          )),
  grade                   TEXT,                          -- 예: 중1, 중2, 중3, 중등 심화/과학고, 고1, 고2, 고3
  high_school_link        TEXT,                          -- 예: 고등 수학(상) I-3 인수분해 (중→고 연계 메모)
  exam_tag                TEXT,                          -- 예: 고1-2018 3월 학력평가 4번, 2025 수능 수학 22번
  problem_num             INT,                           -- 섹션 내 문항 번호
  problem_md              TEXT        NOT NULL,          -- 전처리된 Markdown + LaTeX 원문
  key_point               TEXT,                          -- 심화 문제 Key point (Markdown)
  hint                    TEXT,                          -- 해결 HINT (Markdown)
  answer_md               TEXT        NOT NULL,          -- 정답 (Markdown)
  solution_md             TEXT        NOT NULL DEFAULT '', -- 풀이 및 해설 (Markdown)
  problem_html            TEXT        NOT NULL DEFAULT '', -- MathJaxWrapper 검증 완료 HTML + MathJax LaTeX
  key_point_html          TEXT,                          -- MathJaxWrapper 검증 완료 HTML
  hint_html               TEXT,                          -- MathJaxWrapper 검증 완료 HTML
  answer_html             TEXT        NOT NULL DEFAULT '', -- MathJaxWrapper 검증 완료 HTML
  solution_html           TEXT        NOT NULL DEFAULT '', -- MathJaxWrapper 검증 완료 HTML
  meta                    JSONB       NOT NULL DEFAULT '{}'::jsonb, -- flags, linkedFrom, unitRange 등 부가 메타
  is_active               BOOLEAN     NOT NULL DEFAULT true,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(btrim(external_id)) > 0),
  CHECK (length(btrim(problem_md)) > 0),
  CHECK (length(btrim(answer_md)) > 0)
);

-- 기존 설치 테이블 업그레이드(멱등): MathJax HTML 컬럼 보강
ALTER TABLE kg.problems ADD COLUMN IF NOT EXISTS problem_html   TEXT NOT NULL DEFAULT '';
ALTER TABLE kg.problems ADD COLUMN IF NOT EXISTS key_point_html TEXT;
ALTER TABLE kg.problems ADD COLUMN IF NOT EXISTS hint_html      TEXT;
ALTER TABLE kg.problems ADD COLUMN IF NOT EXISTS answer_html    TEXT NOT NULL DEFAULT '';
ALTER TABLE kg.problems ADD COLUMN IF NOT EXISTS solution_html  TEXT NOT NULL DEFAULT '';

-- 기존 설치 테이블 업그레이드(멱등): section_type CHECK 에 'concept_example' 허용
ALTER TABLE kg.problems DROP CONSTRAINT IF EXISTS problems_section_type_check;
ALTER TABLE kg.problems ADD CONSTRAINT problems_section_type_check CHECK (section_type IN (
  'test',
  'review',
  'bridge',
  'appendix_example',
  'advanced_essential',
  'concept_example',
  'subject_problem',
  'chapter_problem',
  'exam'
));

CREATE INDEX IF NOT EXISTS problems_school_section_idx
  ON kg.problems (school_level, section_type)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problems_source_section_idx
  ON kg.problems (source_book, section_type)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problems_active_id_idx
  ON kg.problems (id)
  WHERE is_active;

-- 2. 계층구조 1: 개념(kg.math_concepts) ↔ 개념연관문제(kg.problems)
--    중등·고등 공통. 기존 kg.concept_unit_edges / kg.book_index_concept_edges 와 동일한 이력 보존(soft-supersede) 패턴
CREATE TABLE IF NOT EXISTS kg.problem_concept_edges (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  problem_id     BIGINT      NOT NULL REFERENCES kg.problems (id) ON DELETE CASCADE,
  concept_id     BIGINT      NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE,
  is_primary     BOOLEAN     NOT NULL DEFAULT true,
  relation_kind  TEXT        NOT NULL DEFAULT 'primary_concept'
                 CHECK (relation_kind IN ('primary_concept', 'secondary_concept', 'reference_note')),
  display_order  INT         NOT NULL DEFAULT 0,
  confidence     NUMERIC(4, 3),
  judged_by      TEXT        NOT NULL,                   -- 예: seed:middle-kg-v1, seed:high-kg-v1, p2c:agreement, human:<actor>
  rationale      TEXT,
  source         TEXT        NOT NULL DEFAULT 'kg-import',
  is_active      BOOLEAN     NOT NULL DEFAULT true,
  superseded_at  TIMESTAMPTZ,
  superseded_by  BIGINT      REFERENCES kg.problem_concept_edges (id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS problem_concept_primary_active_uidx
  ON kg.problem_concept_edges (problem_id)
  WHERE is_primary AND is_active;

CREATE UNIQUE INDEX IF NOT EXISTS problem_concept_pair_active_uidx
  ON kg.problem_concept_edges (problem_id, concept_id)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problem_concept_by_concept_idx
  ON kg.problem_concept_edges (concept_id, display_order, problem_id)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problem_concept_by_problem_idx
  ON kg.problem_concept_edges (problem_id);

CREATE INDEX IF NOT EXISTS problem_concept_superseded_by_idx
  ON kg.problem_concept_edges (superseded_by)
  WHERE superseded_by IS NOT NULL;

-- 3. 계층구조 2: 교육과정 단위(kg.nodes) ↔ 단원·과목문제(kg.problems)
--    unit_id 대상:
--      - 최상위 단원:      L1-NUM ~ L1-GEO
--      - 중학 학년 과목:   cur:중학 수학 1, cur:중학 수학 2, cur:중학 수학 3
--      - 중등 대단원:      L3-MID1-* ~ L3-MID3-* (34개)
--      - 고등 과목:        L3-HIGH-CM1 ~ L3-HIGH-GEO (7개)
--      - 고등 대단원:      L4-HCM1-01 ~ L4-HGEO-06 (52개)
CREATE TABLE IF NOT EXISTS kg.problem_unit_edges (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  problem_id     BIGINT      NOT NULL REFERENCES kg.problems (id) ON DELETE CASCADE,
  unit_id        TEXT        NOT NULL REFERENCES kg.nodes (id) ON DELETE CASCADE,
  relation_kind  TEXT        NOT NULL
                 CHECK (relation_kind IN (
                   'essential_type',     -- 과학고 수학불패 PART I 필수 유형 등 심화 단원문제
                   'domain_review',      -- 영역별 개념 총정리 (L1 영역 총정리)
                   'high_bridge',        -- 중등★고등 연결 문제 (L1 중·고 연계)
                   'unit_test',          -- 단원 개념 완성 테스트
                   'appendix_example',   -- 부록 중학교 도형 총정리 예제
                   'subject_problem',    -- 과목 직결 과목/종합문제 (cur:중학 수학 1~3, L3-HIGH-*)
                   'chapter_problem',    -- 중등(L3-MID*)·고등(L4-H*) 대단원 직결 단원문제
                   'exam_unit'           -- 수능·모평·학평 기출 단원/과목 배정 (e2c/p2c 공용)
                 )),
  display_order  INT         NOT NULL DEFAULT 0,
  judged_by      TEXT        NOT NULL,
  rationale      TEXT,
  source         TEXT        NOT NULL DEFAULT 'kg-import',
  is_active      BOOLEAN     NOT NULL DEFAULT true,
  superseded_at  TIMESTAMPTZ,
  superseded_by  BIGINT      REFERENCES kg.problem_unit_edges (id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS problem_unit_active_uidx
  ON kg.problem_unit_edges (problem_id, unit_id, relation_kind)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problem_unit_by_unit_idx
  ON kg.problem_unit_edges (unit_id, relation_kind, display_order, problem_id)
  WHERE is_active;

CREATE INDEX IF NOT EXISTS problem_unit_by_problem_idx
  ON kg.problem_unit_edges (problem_id);

CREATE INDEX IF NOT EXISTS problem_unit_superseded_by_idx
  ON kg.problem_unit_edges (superseded_by)
  WHERE superseded_by IS NOT NULL;

-- 3-1. 문제 수정 요청 기록 (문제 보기 모달 '수정 요청 보내기' 저장소)
CREATE TABLE IF NOT EXISTS kg.problem_fix_requests (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  problem_id       BIGINT      NOT NULL REFERENCES kg.problems (id) ON DELETE CASCADE,
  concept_id       BIGINT      REFERENCES kg.math_concepts (id) ON DELETE SET NULL,
  external_id      TEXT        NOT NULL,
  reason           TEXT        NOT NULL DEFAULT '',
  status           TEXT        NOT NULL DEFAULT 'open'
                   CHECK (status IN ('open', 'resolved', 'dismissed')),
  apiv3_request_id BIGINT,
  requested_by     TEXT        NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS problem_fix_requests_problem_idx
  ON kg.problem_fix_requests (problem_id, created_at DESC);

CREATE INDEX IF NOT EXISTS problem_fix_requests_concept_idx
  ON kg.problem_fix_requests (concept_id)
  WHERE concept_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS problem_fix_requests_open_idx
  ON kg.problem_fix_requests (created_at DESC)
  WHERE status = 'open';

-- 뷰 구조 갱신(컬럼 추가 시 안전 재생성)
DROP VIEW IF EXISTS kg.v_hierarchy1_concept_problems;
DROP VIEW IF EXISTS kg.v_hierarchy2_unit_problems;
DROP VIEW IF EXISTS kg.v_unit_hierarchy;

-- 4. 보조 뷰: 교육과정 노드 1:1 정규화 (중등 학년·과목 + 고등 다중영역 과목 팬아웃 방지)
--    각 level 노드 및 cur:중학 수학 1~3 노드마다 정확히 1행을 반환한다.
--    - 최상위 L1-*         → top_area_id = L1-*,  middle_grade = NULL, subject_id = NULL,           chapter_id = NULL
--    - 중학 cur:중학 수학 k → top_area_id = NULL,  middle_grade = k,    subject_id = cur:중학 수학 k, chapter_id = NULL
--    - 중등 L3-MID{k}-*    → top_area_id = L1-*,  middle_grade = k,    subject_id = cur:중학 수학 k, chapter_id = L3-MID{k}-*
--    - 고등 L3-HIGH-*      → top_area_id = 단일영역이면 L1-* (CM1/CM2/ALG 는 NULL),
--                            middle_grade = NULL, subject_id = L3-HIGH-*, chapter_id = NULL
--    - 고등 L4-H*          → top_area_id = BELONGS_TO_AREA 단일 L1-*,
--                            middle_grade = NULL, subject_id = 유일 HAS_CHILD 부모 L3-HIGH-*, chapter_id = L4-H*
CREATE OR REPLACE VIEW kg.v_unit_hierarchy AS
SELECT
  n.id AS unit_id,
  n.props->>'name' AS unit_name,
  CASE
    WHEN n.type = 'level' THEN (n.props->>'level')::int
    ELSE NULL::int
  END AS unit_level,
  CASE
    WHEN n.type = 'level' THEN n.props->>'category'
    WHEN n.id LIKE 'cur:중학 수학 %' THEN '과목'
    ELSE n.type
  END AS unit_category,
  CASE
    WHEN n.props->>'school' = 'high' OR subj.id IS NOT NULL THEN 'high'
    WHEN n.id LIKE 'cur:중학 수학 %' OR n.props ? 'grade' OR (ch.id IS NOT NULL AND ch.props ? 'grade') THEN 'middle'
    WHEN n.id LIKE 'L1-%' THEN 'common'
    ELSE 'other'
  END AS school_scope,
  CASE
    WHEN n.id ~ '^cur:중학 수학 [1-3]$' THEN right(n.id, 1)::int
    WHEN n.props ? 'grade' THEN (n.props->>'grade')::int
    WHEN ch.id IS NOT NULL AND ch.props ? 'grade' THEN (ch.props->>'grade')::int
    ELSE NULL::int
  END AS middle_grade,
  area.id AS top_area_id,
  area.props->>'name' AS top_area_name,
  COALESCE(
    subj.id,
    CASE
      WHEN n.id ~ '^cur:중학 수학 [1-3]$' THEN n.id
      WHEN n.props ? 'grade' THEN 'cur:중학 수학 ' || (n.props->>'grade')
      WHEN ch.id IS NOT NULL AND ch.props ? 'grade' THEN 'cur:중학 수학 ' || (ch.props->>'grade')
      ELSE NULL::text
    END
  ) AS subject_id,
  COALESCE(
    subj.props->>'name',
    CASE
      WHEN n.id ~ '^cur:중학 수학 [1-3]$' THEN n.props->>'name'
      WHEN n.props ? 'grade' THEN '중학 수학 ' || (n.props->>'grade')
      WHEN ch.id IS NOT NULL AND ch.props ? 'grade' THEN '중학 수학 ' || (ch.props->>'grade')
      ELSE NULL::text
    END
  ) AS subject_name,
  ch.id AS chapter_id,
  ch.props->>'name' AS chapter_name
FROM kg.nodes n
LEFT JOIN LATERAL (
  SELECT p.id, p.props
  FROM kg.nodes p
  WHERE p.id = n.id
    AND n.type = 'level'
    AND n.props->>'category' = '대단원'
  UNION ALL
  SELECT p.id, p.props
  FROM kg.edges e
  JOIN kg.nodes p ON p.id = e.src
  WHERE e.dst = n.id
    AND e.type = 'HAS_CHILD'
    AND n.type = 'level'
    AND n.props->>'category' IS DISTINCT FROM '대단원'
    AND p.props->>'category' = '대단원'
  ORDER BY 1
  LIMIT 1
) ch ON true
LEFT JOIN LATERAL (
  SELECT s.id, s.props
  FROM kg.nodes s
  WHERE s.id = n.id
    AND n.type = 'level'
    AND n.props->>'category' = '과목'
    AND n.props->>'school' = 'high'
  UNION ALL
  SELECT s.id, s.props
  FROM kg.edges e
  JOIN kg.nodes s ON s.id = e.src
  WHERE e.dst = COALESCE(ch.id, n.id)
    AND e.type = 'HAS_CHILD'
    AND n.type = 'level'
    AND NOT (
      COALESCE(n.props->>'category', '') = '과목'
      AND COALESCE(n.props->>'school', '') = 'high'
    )
    AND s.props->>'category' = '과목'
    AND s.props->>'school' = 'high'
  ORDER BY 1
  LIMIT 1
) subj ON true
LEFT JOIN LATERAL (
  SELECT l1.id, l1.props
  FROM (
    SELECT n.id AS l1_id, 1 AS prio
    WHERE n.id LIKE 'L1-%'
    UNION ALL
    SELECT e.dst AS l1_id, 2 AS prio
    FROM kg.edges e
    WHERE ch.id IS NOT NULL
      AND e.src = ch.id
      AND e.type = 'BELONGS_TO_AREA'
      AND e.dst LIKE 'L1-%'
    UNION ALL
    SELECT e1.src AS l1_id, 3 AS prio
    FROM kg.edges e2
    JOIN kg.edges e1 ON e1.dst = e2.src AND e1.type = 'HAS_CHILD'
    WHERE ch.id IS NOT NULL
      AND subj.id IS NULL
      AND e2.dst = ch.id
      AND e2.type = 'HAS_CHILD'
      AND e1.src LIKE 'L1-%'
    UNION ALL
    SELECT single_area.l1_id, 4 AS prio
    FROM (
      SELECT CASE WHEN COUNT(DISTINCT e.dst) = 1 THEN MIN(e.dst) END AS l1_id
      FROM kg.edges e
      WHERE ch.id IS NULL
        AND n.type = 'level'
        AND n.props->>'category' = '과목'
        AND e.src = n.id
        AND e.type = 'BELONGS_TO_AREA'
        AND e.dst LIKE 'L1-%'
    ) single_area
    WHERE single_area.l1_id IS NOT NULL
  ) cand
  JOIN kg.nodes l1 ON l1.id = cand.l1_id
  ORDER BY cand.prio, cand.l1_id
  LIMIT 1
) area ON true
WHERE n.type = 'level'
   OR n.id ~ '^cur:중학 수학 [1-3]$';

-- 5. 조회용 뷰: 계층구조 1 (최상위 단원 / 중학 학년·과목·대단원 / 고등 과목·대단원 → 개념 → 개념연관문제)
--    방안 A(개념 primary = L1-*, 보조 = L3-MID*) 에서도 행 중복 없이 middle_grade·subject_id·chapter_id 를 함께 제공한다.
CREATE OR REPLACE VIEW kg.v_hierarchy1_concept_problems AS
SELECT
  p.school_level,
  COALESCE(u_mid.school_scope, u.school_scope) AS school_scope,
  COALESCE(u.middle_grade, u_mid.middle_grade) AS middle_grade,
  u.top_area_id,
  u.top_area_name,
  COALESCE(u.subject_id, u_mid.subject_id)     AS subject_id,
  COALESCE(u.subject_name, u_mid.subject_name) AS subject_name,
  COALESCE(u.chapter_id, u_mid.chapter_id)     AS chapter_id,
  COALESCE(u.chapter_name, u_mid.chapter_name) AS chapter_name,
  cue.unit_id                                  AS attached_unit_id,
  u.unit_name                                  AS attached_unit_name,
  u.unit_level                                 AS attached_unit_level,
  u.unit_category                              AS attached_unit_category,
  mc.id                                        AS concept_id,
  mc.source_id                                 AS concept_source_id,
  mc.title                                     AS concept_title,
  pce.relation_kind                            AS concept_problem_relation,
  pce.is_primary                               AS is_primary_concept,
  pce.display_order,
  p.id                                         AS problem_id,
  p.external_id,
  p.source_book,
  p.section_type,
  p.question_format,
  p.grade,
  p.high_school_link,
  p.exam_tag
FROM kg.concept_unit_edges cue
JOIN kg.v_unit_hierarchy u        ON u.unit_id = cue.unit_id
LEFT JOIN LATERAL (
  SELECT um.school_scope, um.middle_grade, um.subject_id, um.subject_name, um.chapter_id, um.chapter_name
  FROM kg.concept_unit_edges cue2
  JOIN kg.v_unit_hierarchy um ON um.unit_id = cue2.unit_id
  WHERE cue2.concept_id = cue.concept_id
    AND cue2.is_active
    AND NOT cue2.is_primary
    AND cue2.unit_id LIKE 'L3-MID%'
  ORDER BY cue2.unit_id
  LIMIT 1
) u_mid ON u.chapter_id IS NULL
JOIN kg.math_concepts mc          ON mc.id = cue.concept_id
JOIN kg.problem_concept_edges pce ON pce.concept_id = mc.id AND pce.is_active
JOIN kg.problems p                ON p.id = pce.problem_id AND p.is_active
WHERE cue.is_active AND cue.is_primary;

-- 6. 조회용 뷰: 계층구조 2 (최상위 단원 L1 / 중학 학년과목·대단원 / 고등 과목·대단원 → 단원·과목문제)
CREATE OR REPLACE VIEW kg.v_hierarchy2_unit_problems AS
SELECT
  p.school_level,
  u.school_scope,
  u.middle_grade,
  u.top_area_id,
  u.top_area_name,
  u.subject_id,
  u.subject_name,
  u.chapter_id,
  u.chapter_name,
  pue.unit_id                 AS attached_unit_id,
  u.unit_name                 AS attached_unit_name,
  u.unit_level                AS attached_unit_level,
  u.unit_category             AS attached_unit_category,
  pue.relation_kind,
  pue.display_order,
  p.id                        AS problem_id,
  p.external_id,
  p.source_book,
  p.section_type,
  p.question_format,
  p.grade,
  p.high_school_link,
  p.exam_tag
FROM kg.problem_unit_edges pue
JOIN kg.v_unit_hierarchy u        ON u.unit_id = pue.unit_id
JOIN kg.problems p                ON p.id = pue.problem_id AND p.is_active
WHERE pue.is_active;
