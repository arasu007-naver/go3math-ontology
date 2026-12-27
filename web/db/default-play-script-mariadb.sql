-- MariaDB / MySQL 5.7+ DDL for default_play_script
-- Qoolla Script 미작성 문항에 대해 question_units.raw_note_statement를
-- '수학적 논리 + 대사 시 호흡(도입부 분리)' 단위로 청킹한 결과를 저장한다.

CREATE TABLE IF NOT EXISTS `default_play_script` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `question_unit_id` int(11) NOT NULL COMMENT 'FK -> question_units.id',
  `raw_note_hash` char(64) NOT NULL COMMENT 'SHA-256 of question_units.raw_note_statement',
  `chunk_count` int(11) NOT NULL COMMENT '청크(호흡) 개수',
  `chunks_json` json NOT NULL COMMENT '무손실 분할된 raw_note_statement 청크 문자열 배열',
  `starts_json` json DEFAULT NULL COMMENT 'Index-Only 토크나이저 시작 인덱스 배열',
  `source` varchar(32) NOT NULL COMMENT 'gemini_batch|gemini_realtime|gemini_realtime_retry|rule_fallback|single_unit|manual',
  `model` varchar(64) DEFAULT NULL COMMENT '청킹에 사용한 LLM 모델명',
  `validation_ok` tinyint(1) NOT NULL DEFAULT 1 COMMENT '코드 기반 무손실/수식/HTML 검증 통과 여부',
  `validation_warnings_json` json DEFAULT NULL COMMENT '코드 기반 검증 경고 목록',
  `jev_model` varchar(64) DEFAULT NULL COMMENT '2차 품질 검수 JEV 모델명',
  `jev_intro_split` varchar(16) DEFAULT NULL COMMENT '도입부 분리 판정: pass|fail',
  `jev_intro_split_conf` double DEFAULT NULL COMMENT '도입부 분리 확신도',
  `jev_breath_rhythm` varchar(16) DEFAULT NULL COMMENT '호흡/논리 판정: good|too_long|too_choppy',
  `jev_breath_rhythm_conf` double DEFAULT NULL COMMENT '호흡/논리 확신도',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '문제풀이 노출 여부 (1=활성, 0=비활성)',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_dps_question_unit_id` (`question_unit_id`),
  KEY `idx_dps_source` (`source`),
  KEY `idx_dps_jev_quality` (`jev_intro_split`, `jev_breath_rhythm`),
  KEY `idx_dps_is_active` (`is_active`),
  CONSTRAINT `fk_dps_question_unit` FOREIGN KEY (`question_unit_id`) REFERENCES `question_units` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Qoolla Script 미작성 문항용 기본 호흡 단위 풀이 스크립트';
