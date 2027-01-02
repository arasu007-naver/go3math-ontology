-- 5권 기본 교재(수학독본·이론수학대전·증명수학·알파테크닉 I·II) 문항 → 2022 개정 교육과정 대단원 재할당 검토 표.
-- 여러 번 실행해도 안전하다(멱등). 실제 kg.problem_unit_edges 반영은 사람이 승인한 뒤 apply 단계에서만 수행한다.
CREATE TABLE IF NOT EXISTS kg.unit_routing_reviews (
  problem_id       BIGINT PRIMARY KEY REFERENCES kg.problems (id) ON DELETE CASCADE,
  current_unit_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  proposed_unit_id TEXT NOT NULL,
  override_unit_id TEXT,
  curriculum_fit   TEXT NOT NULL CHECK (curriculum_fit IN ('standard', 'advanced', 'out_of_curriculum')),
  out_reason       TEXT,
  confidence       REAL NOT NULL,
  gemini_unit_id   TEXT,
  claude_unit_id   TEXT,
  judged_by        TEXT NOT NULL CHECK (judged_by IN ('agree', 'jev', 'manual')),
  reason           TEXT NOT NULL DEFAULT '',
  review_bucket    TEXT NOT NULL CHECK (review_bucket IN ('auto_ready', 'needs_review')),
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'applied', 'on_hold')),
  reviewed_by      TEXT,
  reviewed_at      TIMESTAMPTZ,
  applied_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE kg.unit_routing_reviews DROP CONSTRAINT IF EXISTS unit_routing_reviews_status_check;
ALTER TABLE kg.unit_routing_reviews ADD CONSTRAINT unit_routing_reviews_status_check CHECK (status IN ('pending','approved','rejected','applied','on_hold'));

CREATE INDEX IF NOT EXISTS unit_routing_reviews_status_bucket_idx
  ON kg.unit_routing_reviews (status, review_bucket);

CREATE INDEX IF NOT EXISTS unit_routing_reviews_proposed_unit_idx
  ON kg.unit_routing_reviews (proposed_unit_id);
