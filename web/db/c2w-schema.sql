-- c2w (concept2webtoon, 개념 웹툰) 작업 스키마와 게시 테이블. 여러 번 실행해도 안전. 적용: npm run db:c2w
-- 스펙 concept2webtoon.md §14. kg.work_log 의 category 에 'webtoon' 을 더하는 변경(D11)은 db/c2w-worklog.sql 로 따로 둔다.
create schema if not exists c2w;

create table if not exists c2w.job_run (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('plan','bundle','script','verify','render','compose','publish','pilot')),
  env text not null check (env in ('dev','prod')),
  dry_run boolean not null default true,
  call_models boolean not null default false,
  scope jsonb not null,
  versions jsonb not null,                                   -- 프롬프트·모델·합성·바이블 버전
  status text not null default 'queued' check (status in ('queued','running','paused','done','failed','cancelled')),
  total int default 0, processed int default 0, failed int default 0,
  cost_usd numeric(12,4) default 0, cursor text, error text, created_by text,
  started_at timestamptz, finished_at timestamptz, created_at timestamptz default now()
);

create table if not exists c2w.concept_job (               -- 개념당 현재 작업 1행
  concept_id bigint primary key references kg.math_concepts(id),
  status text not null check (status in ('pending','bundled','outlined','scripted','verify_failed','script_review','script_approved','rendered',
    'composed','qa_review','approved','published','rejected','error','skipped_no_content','paused')),
  input_hash text,
  bundle jsonb,
  current_script_id bigint,
  current_version int default 0,
  review_reasons text[] default '{}',
  retry_count int default 0,
  last_job_run_id uuid,
  updated_at timestamptz default now()
);
create index if not exists c2w_concept_job_status on c2w.concept_job (status);

create table if not exists c2w.script (                    -- 개요·스크립트 버전(덮어쓰지 않음)
  id bigserial primary key,
  concept_id bigint not null,
  version int not null,
  outline jsonb,
  storyboard jsonb not null,
  writer_model text, verifier_model text, verification jsonb,
  input_hash text not null,
  manual_edit boolean default false,
  approved_by text, approved_at timestamptz,
  created_at timestamptz default now(),
  unique (concept_id, version)
);
alter table c2w.script add column if not exists manuscript text;  -- 사람이 쓴 원고 스크립트(원고로 만든 스크립트만)
create index if not exists c2w_script_manuscript on c2w.script (created_at desc, id desc) where manuscript is not null;

create table if not exists c2w.model_call (                -- 모든 호출, 덮어쓰지 않음. 키·헤더는 저장하지 않는다
  id bigserial primary key,
  job_run_id uuid references c2w.job_run(id),
  concept_id bigint, panel_id text,
  stage text not null check (stage in ('outline','script','verify','revise','image','qa_vision')),
  provider text not null, model text, prompt_version text,
  request_summary jsonb not null, output jsonb, raw_response jsonb,
  input_tokens int, output_tokens int, image_count int, cost_usd numeric(10,6),
  latency_ms int, attempt int default 1, error text,
  input_hash text not null, created_at timestamptz default now()
);
create unique index if not exists c2w_model_call_ok on c2w.model_call (input_hash) where error is null;
create index if not exists c2w_model_call_concept on c2w.model_call (concept_id);

create table if not exists c2w.asset (                     -- 생성물 파일
  id bigserial primary key,
  concept_id bigint,
  script_id bigint references c2w.script(id),
  kind text not null check (kind in ('panel_raw','panel_composed','episode_strip','segment','thumbnail','character_sheet','style_ref','manifest')),
  panel_id text, episode_no int, segment_no int,
  storage_key text not null, sha256 text not null, width int, height int, bytes int,
  panel_hash text, stale boolean default false,
  created_at timestamptz default now()
);
create index if not exists c2w_asset_panel_hash on c2w.asset (panel_hash);
create index if not exists c2w_asset_script on c2w.asset (script_id);

create table if not exists c2w.character_bible (
  id bigserial primary key,
  version int not null unique,
  bible jsonb not null,
  sheet_asset_ids bigint[] not null default '{}',
  approved_by text, approved_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists c2w.review (                    -- 사람 게이트(스크립트·게시)의 모든 동작
  id bigserial primary key,
  concept_id bigint not null,
  script_id bigint,
  gate text not null check (gate in ('script','publish')),
  decision text not null check (decision in ('approve','reject','edit')),
  before jsonb, after jsonb, reason text,
  actor text not null,
  created_at timestamptz default now()
);

create table if not exists c2w.config (key text primary key, value jsonb not null);   -- 임계값·단가

-- §14.2 게시 테이블: 새 버전 게시 시 기존 활성 행을 비활성화하고 새 행을 넣는다(삭제하지 않음)
create table if not exists kg.concept_webtoons (
  id            bigserial primary key,
  concept_id    bigint not null references kg.math_concepts(id),
  version       int not null,
  script_id     bigint not null,
  bible_version int not null,
  manifest_key  text not null,
  thumbnail_key text,
  episode_count int not null,
  panel_count   int not null,
  alt_texts     jsonb not null,
  text_layer    jsonb not null,
  is_active     boolean not null default true,
  published_by  text,
  published_at  timestamptz default now(),
  superseded_at timestamptz,
  superseded_by bigint references kg.concept_webtoons(id),
  unique (concept_id, version)
);
create unique index if not exists concept_webtoons_active on kg.concept_webtoons (concept_id) where is_active;
alter table kg.concept_webtoons add column if not exists title text;   -- 웹툰 제목(개념 제목과 따로, 버전마다)

create table if not exists c2w.webtoon_draft (               -- 뷰어 편집 초안(개념당 1행, 게시하면 지운다)
  concept_id   bigint primary key,
  base_version int not null,                                -- 편집을 시작한 게시 버전(게시 때 활성 버전과 다르면 거절)
  title        text,
  width        int not null,
  panels       jsonb not null,                              -- DraftPanel[] (web/src/lib/c2w/editDraft.ts)
  updated_by   text,
  updated_at   timestamptz not null default now()
);
