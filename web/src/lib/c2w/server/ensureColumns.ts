import { C2W, KG_C2W } from "../schema-names.ts";

// db/c2w-schema.sql 의 manuscript 열·인덱스, 게시 행 title 열, 편집 초안 테이블과 같은 멱등 DDL. 웹 서버가 첫 c2w 요청 때 스스로 보장한다.
const DDL = [
  `alter table ${C2W.script} add column if not exists manuscript text`,
  `create index if not exists c2w_script_manuscript on ${C2W.script} (created_at desc, id desc) where manuscript is not null`,
  `alter table ${KG_C2W.webtoons} add column if not exists title text`, // 웹툰 제목(개념 제목과 따로, 버전마다)
  `create table if not exists ${C2W.webtoonDraft} (concept_id bigint primary key, base_version int not null, title text, width int not null, panels jsonb not null, updated_by text, updated_at timestamptz not null default now())`, // 뷰어 편집 초안
];

type Queryable = { query: (sql: string) => Promise<unknown> };
const g = globalThis as unknown as { __c2wColumnsReady?: Promise<void> | null; __c2wColumnsDdl?: string };
// 보장 결과는 전역에 기억한다(dev 의 코드 다시 불러오기에도 남는다). DDL 목록이 바뀌면 다시 실행한다.
const DDL_KEY = DDL.join(";");

export function ensureC2wColumns(pool: Queryable): Promise<void> {
  if (g.__c2wColumnsDdl !== DDL_KEY) {
    g.__c2wColumnsReady = null;
    g.__c2wColumnsDdl = DDL_KEY;
  }
  g.__c2wColumnsReady ??= (async () => {
    for (const sql of DDL) await pool.query(sql);
  })().catch((e) => {
    g.__c2wColumnsReady = null;
    throw e;
  });
  return g.__c2wColumnsReady;
}

export const resetEnsureC2wColumns = () => {
  g.__c2wColumnsReady = null;
};

export function isC2wColumnError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  if (/column "manuscript" does not exist/.test(msg)) return true;
  return (e as { code?: string })?.code === "42703" && /manuscript/.test(msg);
}
