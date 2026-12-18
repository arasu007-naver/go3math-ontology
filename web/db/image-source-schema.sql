-- md-viewer 이미지 소스 (서버가 첫 요청 때 같은 DDL 을 스스로 보장한다)
create schema if not exists kg;
create table if not exists kg.image_source (
  id bigserial primary key,
  s3_key text not null unique,
  url text not null,
  file_name text not null,
  content_type text not null,
  size_bytes integer not null,
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists image_source_created on kg.image_source (created_at desc, id desc);
