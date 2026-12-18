import { pool } from "./l2oPool";
import { S3_BUCKET } from "./s3";
import { publicUrlOf } from "../imageSource";

const DDL = [
  `create schema if not exists kg`,
  `create table if not exists kg.image_source (
    id bigserial primary key,
    s3_key text not null unique,
    url text not null,
    file_name text not null,
    content_type text not null,
    size_bytes integer not null,
    created_by text,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists image_source_created on kg.image_source (created_at desc, id desc)`,
];

const g = globalThis as unknown as { __imageSourceReady?: Promise<void> | null };

export function ensureImageSourceTable(): Promise<void> {
  g.__imageSourceReady ??= (async () => {
    for (const sql of DDL) await pool.query(sql);
  })().catch((e) => {
    g.__imageSourceReady = null;
    throw e;
  });
  return g.__imageSourceReady;
}

export function publicBase(): string {
  return process.env.S3_PUBLIC_BASE || `${process.env.S3_ENDPOINT || "https://s3.qoolla.com"}/${S3_BUCKET}`;
}

export const imageUrlOf = (key: string) => publicUrlOf(key, publicBase());

export interface ImageRow {
  s3_key: string;
  url: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  created_by: string | null;
}

export interface ImageEntry {
  id: string;
  key: string;
  url: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}

type DbRow = { id: string | number; s3_key: string; url: string; file_name: string; content_type: string; size_bytes: number; created_at: Date | string };

const toEntry = (r: DbRow): ImageEntry => ({
  id: String(r.id),
  key: r.s3_key,
  url: r.url,
  file_name: r.file_name,
  content_type: r.content_type,
  size_bytes: r.size_bytes,
  created_at: new Date(r.created_at).toISOString(),
});

export async function insertImage(row: ImageRow): Promise<ImageEntry> {
  await ensureImageSourceTable();
  const res = await pool.query(
    `insert into kg.image_source (s3_key, url, file_name, content_type, size_bytes, created_by)
     values ($1,$2,$3,$4,$5,$6)
     returning id, s3_key, url, file_name, content_type, size_bytes, created_at`,
    [row.s3_key, row.url, row.file_name.normalize("NFC"), row.content_type, row.size_bytes, row.created_by],
  );
  return toEntry(res.rows[0]);
}

export async function listImages(page: number, pageSize: number) {
  await ensureImageSourceTable();
  const [list, cnt] = await Promise.all([
    pool.query(
      `select id, s3_key, url, file_name, content_type, size_bytes, created_at from kg.image_source
       order by created_at desc, id desc limit $1 offset $2`,
      [pageSize, (page - 1) * pageSize],
    ),
    pool.query(`select count(*)::int as n from kg.image_source`),
  ]);
  const total: number = cnt.rows[0].n;
  return { entries: (list.rows as DbRow[]).map(toEntry), page, page_size: pageSize, total, total_pages: Math.ceil(total / pageSize) };
}
