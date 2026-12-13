import { C2W } from "../schema-names.ts";

// db/c2w-schema.sql 의 manuscript 열·인덱스와 같은 멱등 DDL. 웹 서버가 첫 c2w 요청 때 스스로 보장한다.
const DDL = [
  `alter table ${C2W.script} add column if not exists manuscript text`,
  `create index if not exists c2w_script_manuscript on ${C2W.script} (created_at desc, id desc) where manuscript is not null`,
];

type Queryable = { query: (sql: string) => Promise<unknown> };
const g = globalThis as unknown as { __c2wColumnsReady?: Promise<void> | null };

export function ensureC2wColumns(pool: Queryable): Promise<void> {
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
