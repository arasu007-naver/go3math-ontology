-- 단원 간 선수관계 검토 목록: 두 모델이 합의한 쌍과 JEV 가 선수라고 정한 쌍, 그리고 사람의 결정. 여러 번 실행해도 안전하다.
-- kg.math_concepts 가 있어야 한다. 관계 자체는 사람이 승인한 뒤에만 kg.concept_prerequisites 에 저장한다.
CREATE TABLE IF NOT EXISTS kg.concept_prerequisite_reviews (
  src_concept_id BIGINT NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE,
  dst_concept_id BIGINT NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE,
  gemini     BOOLEAN NOT NULL,
  claude     BOOLEAN NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_by TEXT,
  decided_at TIMESTAMPTZ,
  PRIMARY KEY (src_concept_id, dst_concept_id),
  CHECK (src_concept_id <> dst_concept_id)
);
