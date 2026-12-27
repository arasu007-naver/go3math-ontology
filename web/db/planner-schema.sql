-- 단원별 학습 플래너 스키마 (docs/superpowers/specs/2026-12-27-unit-planner-design.md). 여러 번 실행해도 안전하다.
-- kg.* 는 읽기만 한다. 개념·문제가 지워져도 계획 기록이 남도록 외래 키 대신 id 와 제목을 함께 저장한다.
CREATE SCHEMA IF NOT EXISTS planner;

-- 종류별 유닛 값. 1유닛 = 3분. 바꾸면 그 뒤에 만드는 계획부터 적용된다.
CREATE TABLE IF NOT EXISTS planner.unit_rule (
  kind       TEXT PRIMARY KEY CHECK (kind IN ('concept', 'example', 'chapter', 'proof', 'exam2', 'exam3', 'exam4')),
  units      INT NOT NULL CHECK (units BETWEEN 1 AND 3),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO planner.unit_rule (kind, units) VALUES
  ('concept', 1), ('example', 2), ('chapter', 2), ('proof', 3), ('exam2', 1), ('exam3', 2), ('exam4', 3)
ON CONFLICT (kind) DO NOTHING;

CREATE TABLE IF NOT EXISTS planner.plan (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        TEXT NOT NULL,              -- 로그인 세션의 user.id
  unit_id        TEXT NOT NULL,              -- 대단원 kg.nodes.id (L4-H*)
  unit_name      TEXT NOT NULL,
  subject_name   TEXT NOT NULL,
  start_date     DATE NOT NULL,
  options        JSONB NOT NULL,             -- 단계별 개수, 증명 포함 여부
  weekday_limits INT[] NOT NULL CHECK (array_length(weekday_limits, 1) = 7), -- 일~토 하루 한도(유닛)
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS plan_user_active ON planner.plan (user_id, start_date) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS planner.plan_item (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  plan_id      BIGINT NOT NULL REFERENCES planner.plan (id) ON DELETE CASCADE,
  study_date   DATE NOT NULL,
  position     INT NOT NULL,                 -- 계획 안의 순서
  kind         TEXT NOT NULL CHECK (kind IN ('concept', 'example', 'chapter', 'exam')),
  concept_id   BIGINT,
  problem_id   BIGINT,
  label        TEXT NOT NULL,
  units        INT NOT NULL CHECK (units BETWEEN 1 AND 3), -- 배정 당시 유닛
  result       TEXT CHECK (result IN ('done', 'wrong')),
  completed_at TIMESTAMPTZ,
  review_of    BIGINT REFERENCES planner.plan_item (id) ON DELETE CASCADE, -- 오답 복습이면 원래 항목
  CHECK ((kind = 'concept' AND concept_id IS NOT NULL) OR (kind <> 'concept' AND problem_id IS NOT NULL)),
  CHECK ((result IS NULL) = (completed_at IS NULL))
);
CREATE INDEX IF NOT EXISTS plan_item_by_plan ON planner.plan_item (plan_id, study_date, position);
CREATE UNIQUE INDEX IF NOT EXISTS plan_item_one_review ON planner.plan_item (review_of) WHERE review_of IS NOT NULL;

-- 캘린더 구독 주소. token 을 아는 사람은 일정을 읽을 수만 있다. 화면에 주소를 다시 보여 주려고 원문을 저장한다.
CREATE TABLE IF NOT EXISTS planner.calendar_feed (
  user_id    TEXT PRIMARY KEY,
  token      TEXT NOT NULL UNIQUE,
  start_time TEXT CHECK (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'), -- 서울 시각. NULL 이면 종일 일정
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
