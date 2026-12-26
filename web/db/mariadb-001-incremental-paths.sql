-- Incremental backward-compatible MariaDB schema evolution for Path 1 & Path 2
--   Path 1 (과목-단원-개념-예제): question_units.concept_id + math_concept_question_units
--   Path 2 (과목-단원-문제):     question_units.chapter_id + question_units.subject_id + math_chapter_question_units
--
-- Principles:
--   1. All added columns are NULLABLE so all existing INSERT/SELECT queries continue working unchanged.
--   2. Idempotent: web/scripts/db-migrate-mariadb-paths.ts checks information_schema before executing each statement.

ALTER TABLE question_units
  ADD COLUMN concept_id BIGINT NULL COMMENT 'Primary math_concepts.id for Path 1 (concept examples)',
  ADD COLUMN chapter_id BIGINT NULL COMMENT 'Primary math_chapters.id for Path 1 & Path 2',
  ADD COLUMN subject_id BIGINT NULL COMMENT 'Primary subjects.id for Path 1 & Path 2',
  ADD COLUMN unit_role VARCHAR(32) NULL COMMENT 'concept_example | chapter_problem',
  ADD COLUMN source_key VARCHAR(128) NULL COMMENT 'Idempotent external source key (e.g. suhak-dokbon:ex:01-001)';

ALTER TABLE question_units
  ADD INDEX idx_qu_concept_id (concept_id),
  ADD INDEX idx_qu_chapter_id (chapter_id),
  ADD INDEX idx_qu_subject_id (subject_id),
  ADD UNIQUE INDEX uniq_qu_source_key (source_key);

-- Ensure 16MB capacity (MEDIUMTEXT) for appended MathJax HTML concept & problem statements
ALTER TABLE math_concepts
  MODIFY COLUMN raw_statement MEDIUMTEXT COMMENT '수식이 있을 수 있으므로 필요함',
  MODIFY COLUMN html_statement MEDIUMTEXT;

ALTER TABLE question_units
  MODIFY COLUMN raw_statement MEDIUMTEXT,
  MODIFY COLUMN raw_note_statement MEDIUMTEXT;
