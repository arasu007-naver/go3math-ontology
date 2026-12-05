-- i2c (index2concepts, 카드 #236) 작업 스키마와 KG 반영 테이블. 여러 번 실행해도 안전. 적용: npm run db:i2c
create schema if not exists i2c;

create table if not exists i2c.job_run (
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
  cursor_index_id bigint, order_snapshot_id uuid, error text, created_by text,
  mode text not null default 'realtime',
  started_at timestamptz, finished_at timestamptz, created_at timestamptz default now()
);

-- 실행 시작 시 개념 마스터 교육과정 순서 스냅샷(관련 개념 병합·UI 정렬용. 주 개념 결정에는 쓰지 않는다)
create table if not exists i2c.concept_order (
  snapshot_id uuid not null,
  concept_id text not null,
  unit_id text not null,
  order_key int[] not null,
  primary key (snapshot_id, concept_id)
);

-- 모든 모델 호출 기록. 덮어쓰지 않는다.
create table if not exists i2c.model_call (
  id bigserial primary key,
  job_run_id uuid references i2c.job_run(id),
  index_id bigint not null,                         -- kg.book_index.id
  model_name text not null check (model_name in ('gemini','claude','jev')),
  model text,
  prompt_version text not null,
  candidate_set_hash text,
  request_summary jsonb not null,                   -- 후보 id 또는 JEV 옵션(키 미포함)
  output jsonb,
  raw_response jsonb,                               -- 응답 본문만(요청 헤더 없음, 키 마스킹)
  input_tokens int, output_tokens int, cost_usd numeric(10,6),
  latency_ms int, attempt int default 1, error text,
  input_hash text not null,                         -- item.inputHash + candidate_set_hash + prompt_version + model
  created_at timestamptz default now()
);
create unique index if not exists i2c_model_call_ok_hash on i2c.model_call (input_hash) where error is null; -- 멱등
create index if not exists i2c_model_call_index on i2c.model_call (index_id, model_name, created_at desc);
create index if not exists i2c_model_call_job on i2c.model_call (job_run_id);

-- 색인당 1행, 현재 상태
create table if not exists i2c.index_result (
  index_id bigint primary key,                      -- kg.book_index.id
  status text not null check (status in ('pending','auto_confirmed','needs_review','reviewed',
    'human_review','overridden','applied','skipped_no_term')),
  gemini_primary text, gemini_secondary text[],
  claude_primary text, claude_secondary text[],
  primary_agree boolean,
  jev_option_map jsonb,                             -- {"A":"gemini","B":"claude"}
  jev_choice text, jev_confidence real, jev_probabilities jsonb,
  decision_source text check (decision_source in ('agreement','jev','manual')),
  primary_concept_id text,                          -- null 이면 바인딩 없음
  secondary_concept_ids text[] default '{}',
  unbound boolean not null default false,
  review_reasons text[] default '{}',
  retry_count int default 0,
  candidate_set_hash text, order_snapshot_id uuid, input_hash text,
  last_job_run_id uuid, updated_at timestamptz default now(),
  check (coalesce(array_length(secondary_concept_ids, 1), 0) <= 2)
);
create index if not exists i2c_index_result_status on i2c.index_result (status);

create table if not exists i2c.manual_override (
  id bigserial primary key,
  index_id bigint not null,
  before jsonb, after jsonb not null,
  reason text, actor text not null,
  created_at timestamptz default now()
);

create table if not exists i2c.pilot_label (
  index_id bigint primary key,
  primary_concept_id text,                          -- null 허용(바인딩 없음)
  secondary_concept_ids text[] default '{}',
  labeled_by text not null,
  created_at timestamptz default now()
);

-- 임계값·병합 규칙·단가 (key → jsonb). 없으면 코드 기본값.
create table if not exists i2c.config (key text primary key, value jsonb not null);

-- KG 반영 테이블(§11.2). 기존 KG 테이블은 바꾸지 않는다.
create table if not exists kg.book_index_concept_edges (
  id              bigserial primary key,
  index_id        bigint not null references kg.book_index(id) on delete cascade,
  concept_id      bigint not null references kg.math_concepts(id) on delete cascade,
  is_primary      boolean not null,
  decision_source text not null check (decision_source in ('agreement','jev','manual')),
  job_run_id      uuid,
  is_active       boolean not null default true,
  superseded_at   timestamptz,
  superseded_by   bigint references kg.book_index_concept_edges(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index if not exists book_index_concept_primary_active
  on kg.book_index_concept_edges (index_id) where is_primary and is_active;
create unique index if not exists book_index_concept_active
  on kg.book_index_concept_edges (index_id, concept_id) where is_active;
