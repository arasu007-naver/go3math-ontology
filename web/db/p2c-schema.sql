-- p2c (problem2concepts, 카드 #207) 작업 스키마. 여러 번 실행해도 안전. 적용: npm run db:p2c
create schema if not exists p2c;

create table if not exists p2c.job_run (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('plan','pilot','run_ids','run_all','retry_pending','judge')),
  env text not null check (env in ('dev','prod')),
  dry_run boolean not null default true,
  call_models boolean not null default false,
  scope jsonb not null,
  prompt_versions jsonb not null,
  model_versions jsonb not null,
  status text not null default 'queued' check (status in ('queued','running','paused','done','failed','cancelled')),
  total int default 0, processed int default 0, auto_confirmed int default 0, jev_calls int default 0,
  human_review int default 0, failed int default 0, cost_usd numeric(12,4) default 0,
  cursor_problem_id bigint, order_snapshot_id uuid, error text, created_by text,
  started_at timestamptz, finished_at timestamptz, created_at timestamptz default now()
);

-- Batch 모드: 진행 중인 묶음의 batch id (재개 때 다시 제출하지 않고 기다린다)
alter table p2c.job_run add column if not exists batch_state jsonb;
alter table p2c.job_run add column if not exists mode text not null default 'realtime';

-- 실행 시작 시 개념 마스터 교육과정 순서 스냅샷 (docs/p2c-schema.md "교육과정 순서 키")
create table if not exists p2c.concept_order (
  snapshot_id uuid not null,
  concept_id text not null,
  unit_id text not null,
  order_key int[] not null, -- [학교급, 학년, 학기, 과목순서, 단원번호, 단원 내 개념순서]
  primary key (snapshot_id, concept_id)
);

-- 모든 모델 호출 기록. 덮어쓰지 않는다.
create table if not exists p2c.model_call (
  id bigserial primary key,
  job_run_id uuid references p2c.job_run(id),
  problem_id bigint not null,
  model_name text not null check (model_name in ('gemini','claude','jev')),
  model text,
  prompt_version text not null,
  candidate_set_hash text,
  request_summary jsonb not null, -- 후보 id 목록 또는 JEV 옵션(키 미포함)
  output jsonb,
  raw_response jsonb, -- 응답 본문만(요청 헤더 없음, 키 마스킹)
  input_tokens int, output_tokens int, cost_usd numeric(10,6),
  latency_ms int, attempt int default 1, error text,
  input_hash text not null, -- problem.inputHash + candidate_set_hash + prompt_version + model
  created_at timestamptz default now()
);
create unique index if not exists p2c_model_call_ok_hash on p2c.model_call (input_hash) where error is null; -- 멱등
create index if not exists p2c_model_call_problem on p2c.model_call (problem_id, model_name, created_at desc);
create index if not exists p2c_model_call_job on p2c.model_call (job_run_id);

-- 문제당 1행, 현재 상태
create table if not exists p2c.problem_result (
  problem_id bigint primary key,
  status text not null check (status in ('pending','auto_confirmed','needs_review','reviewed',
    'human_review','overridden','applied','skipped_no_text','skipped_no_solution')),
  gemini_concepts text[], gemini_primary text, -- 코드가 정렬한 결과
  claude_concepts text[], claude_primary text,
  primary_agree boolean,
  jev_option_map jsonb, -- {"A":"gemini","B":"claude"}
  jev_choice text, jev_confidence real, jev_probabilities jsonb,
  decision_source text check (decision_source in ('agreement','jev','manual')),
  primary_concept_id text,
  secondary_concept_ids text[] default '{}',
  final_unit_id text, -- 주 개념 소속 단원(파생)
  review_reasons text[] default '{}',
  retry_count int default 0,
  candidate_set_hash text, order_snapshot_id uuid, input_hash text,
  last_job_run_id uuid, updated_at timestamptz default now(),
  check (coalesce(array_length(secondary_concept_ids, 1), 0) <= 2)
);
create index if not exists p2c_problem_result_status on p2c.problem_result (status);

create table if not exists p2c.manual_override (
  id bigserial primary key,
  problem_id bigint not null,
  before jsonb, after jsonb not null,
  reason text, actor text not null,
  created_at timestamptz default now()
);

create table if not exists p2c.pilot_label (
  problem_id bigint primary key,
  primary_concept_id text not null,
  secondary_concept_ids text[] default '{}',
  labeled_by text not null,
  created_at timestamptz default now()
);

-- 임계값·병합 규칙·단가 (key → jsonb). 없으면 코드 기본값.
create table if not exists p2c.config (key text primary key, value jsonb not null);
