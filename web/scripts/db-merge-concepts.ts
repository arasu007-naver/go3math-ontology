// 같은 주제의 KG 개념 두 개를 하나로 합친다. --keep 을 남기고 --drop 은 숨긴다(행은 지우지 않는다).
//   KG: 남길 개념의 본문을 바꾸고, 합칠 개념은 l2oKg 의 absorbOthers 와 같이 단원 엣지를 끄고 source_id 를 음수로 비켜 둔다.
//   MariaDB: 남길 원본의 본문을 바꾸고, 합칠 원본은 is_on = 0 으로 제외한다.
// 합칠 개념에 문제·선수관계 등 다른 연결이 있으면 빠뜨리지 않도록 아무것도 바꾸지 않고 멈춘다.
// 바꾸기 전 내용은 kg.work_log 의 detail.backup 에 남고, --restore <work_log id> 로 되돌린다.
//
// 기본은 두 개념의 본문과 연결을 보여 주는 DRY RUN. 실제 반영은 --write.
// Usage:
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types \
//     --env-file-if-exists=.env --env-file-if-exists=.env.local \
//     scripts/db-merge-concepts.ts --keep 452 --drop 3052 [--statement 본문.md] [--write]
//   ... scripts/db-merge-concepts.ts --restore <work_log id> [--write]
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import pg from "pg";
import { convertImportedMarkdownToMathJaxHtml } from "../src/lib/importedMarkdownHtml.ts";
import { validateMathJaxHtml } from "../src/lib/mathjaxHtml.ts";
import { toMariaUtf8 } from "../src/lib/server/legacyWriteDb.ts";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

const { values: args } = parseArgs({
  options: {
    keep: { type: "string" },
    drop: { type: "string" },
    statement: { type: "string" },
    restore: { type: "string" },
    write: { type: "boolean", default: false },
  },
});

type Row = Record<string, unknown>;
interface Backup {
  keep: Row;
  drop: Row;
  dropActiveEdgeIds: number[];
  mariaKeep: Row;
  mariaDrop: Row;
}

const idArg = (name: "keep" | "drop" | "restore") => {
  const n = Number(args[name]);
  if (!Number.isSafeInteger(n) || n <= 0) throw new Error(`--${name} 에 번호를 적어 주세요.`);
  return n;
};

const dsn = process.env.MARIADB_DSN;
if (!dsn) throw new Error("MARIADB_DSN 이 없습니다.");
const db = new pg.Client({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});
const maria = await mysql.createConnection(dsn);

async function kgConcept(id: number): Promise<Row> {
  const row = (await db.query(`SELECT * FROM kg.math_concepts WHERE id = $1 FOR UPDATE`, [id])).rows[0];
  if (!row) throw new Error(`KG 개념 #${id} 이 없습니다.`);
  if (!(Number(row.source_id) > 0)) throw new Error(`KG 개념 #${id} 은 MariaDB 원본이 없습니다 (source_id ${row.source_id}).`);
  return row;
}

async function mariaConcept(id: unknown): Promise<Row> {
  const [rows] = await maria.query<RowDataPacket[]>(
    `SELECT id, raw_title, html_title, raw_statement, html_statement, is_on FROM math_concepts WHERE id = ? FOR UPDATE`,
    [Number(id)]
  );
  if (!rows[0]) throw new Error(`MariaDB math_concepts #${id} 이 없습니다.`);
  return rows[0];
}

/** 이 개념을 가리키는 연결을 테이블·열별로 센다. l2o 는 MariaDB 번호를 쓰므로 뺀다. */
async function kgLinks(id: number): Promise<Record<string, number>> {
  const cols = await db.query(
    `SELECT c.table_schema || '.' || c.table_name AS tbl, c.column_name AS col
       FROM information_schema.columns c
       JOIN information_schema.tables t USING (table_schema, table_name)
      WHERE t.table_type = 'BASE TABLE' AND c.column_name LIKE '%concept_id'
        AND c.table_schema NOT IN ('l2o', 'pg_catalog', 'information_schema')
      ORDER BY 1, 2`
  );
  const out: Record<string, number> = {};
  for (const { tbl, col } of cols.rows as { tbl: string; col: string }[]) {
    const r = await db.query(`SELECT count(*)::int AS n FROM ${tbl} WHERE ${col}::text = $1`, [String(id)]);
    if (r.rows[0].n > 0) out[`${tbl}.${col}`] = r.rows[0].n;
  }
  return out;
}

async function mariaLinks(id: unknown): Promise<Record<string, number>> {
  const [cols] = await maria.query<RowDataPacket[]>(
    `SELECT c.TABLE_NAME AS tbl, c.COLUMN_NAME AS col FROM information_schema.COLUMNS c
       JOIN information_schema.TABLES t ON t.TABLE_SCHEMA = c.TABLE_SCHEMA AND t.TABLE_NAME = c.TABLE_NAME
      WHERE c.TABLE_SCHEMA = DATABASE() AND t.TABLE_TYPE = 'BASE TABLE' AND c.COLUMN_NAME LIKE '%concept_id'`
  );
  const out: Record<string, number> = {};
  for (const { tbl, col } of cols) {
    const [r] = await maria.query<RowDataPacket[]>(`SELECT COUNT(*) AS n FROM \`${tbl}\` WHERE \`${col}\` = ?`, [Number(id)]);
    if (Number(r[0].n) > 0) out[`${tbl}.${col}`] = Number(r[0].n);
  }
  return out;
}

async function updateMaria(sql: string, params: unknown[]): Promise<void> {
  const [r] = await maria.query<ResultSetHeader>(sql, params);
  if (r.affectedRows !== 1) throw new Error(`MariaDB 에서 1행이 아니라 ${r.affectedRows}행이 바뀌었습니다.`);
}

async function log(summary: string, detail: unknown): Promise<number> {
  const r = await db.query(
    `INSERT INTO kg.work_log (category, action, summary, item_count, detail, actor) VALUES ('concept', 'update', $1, 1, $2, 'system') RETURNING id`,
    [summary, JSON.stringify(detail)]
  );
  return Number(r.rows[0].id);
}

async function merge(): Promise<string> {
  const [keepId, dropId] = [idArg("keep"), idArg("drop")];
  if (keepId === dropId) throw new Error("--keep 과 --drop 이 같습니다.");
  const keep = await kgConcept(keepId);
  const drop = await kgConcept(dropId);
  const mariaKeep = await mariaConcept(keep.source_id);
  const mariaDrop = await mariaConcept(drop.source_id);
  const dropLinks = { ...(await kgLinks(dropId)), ...(await mariaLinks(drop.source_id)) };
  const units = await db.query(
    `SELECT id::int, concept_id::int, unit_id, is_primary FROM kg.concept_unit_edges WHERE concept_id IN ($1, $2) AND is_active ORDER BY id`,
    [keepId, dropId]
  );
  for (const [name, row, links] of [
    ["남길 개념", keep, { ...(await kgLinks(keepId)), ...(await mariaLinks(keep.source_id)) }],
    ["합칠 개념", drop, dropLinks],
  ] as const) {
    console.log(`\n=== ${name} #${row.id} (원본 #${row.source_id}, ${row.written_by}) ${row.title}`);
    console.log("단원:", units.rows.filter((u) => u.concept_id === Number(row.id)).map((u) => u.unit_id).join(", ") || "없음");
    console.log("연결:", JSON.stringify(links));
    console.log("html_statement:\n" + (row.html_statement ?? "(없음)"));
    if (row.statement !== row.html_statement) console.log("statement:\n" + row.statement);
  }

  const own = new Set(["kg.concept_unit_edges.concept_id", "math_concept_chapters.concept_id"]);
  const extra = Object.entries(dropLinks).filter(([k]) => !own.has(k));
  if (extra.length) throw new Error(`합칠 개념에 옮겨야 할 연결이 있어 멈춥니다: ${extra.map(([k, n]) => `${k} ${n}건`).join(", ")}`);
  const unitsOf = (id: number) => units.rows.filter((u) => u.concept_id === id).map((u) => u.unit_id as string);
  const missing = unitsOf(dropId).filter((u) => !unitsOf(keepId).includes(u));
  if (missing.length) throw new Error(`남길 개념에 없는 단원이 있어 멈춥니다: ${missing.join(", ")}`);

  if (!args.statement) {
    if (args.write) throw new Error("--write 에는 합친 본문 파일(--statement)이 필요합니다.");
    return "비교만 했습니다. 합친 본문을 --statement 로 넘기면 반영까지 시험합니다.";
  }
  const statement = toMariaUtf8(convertImportedMarkdownToMathJaxHtml(readFileSync(args.statement, "utf8")));
  const check = await validateMathJaxHtml(statement);
  if (!statement || !check.ok) throw new Error(`합친 본문에 렌더링 오류가 있습니다: ${JSON.stringify(check.errors)}`);
  console.log(`\n=== 합친 본문 (수식 ${check.mathCount}개)\n${statement}`);

  const dropActiveEdgeIds = units.rows.filter((u) => u.concept_id === dropId).map((u) => u.id as number);
  const backup: Backup = { keep, drop, dropActiveEdgeIds, mariaKeep, mariaDrop };

  await updateMaria(`UPDATE math_concepts SET raw_statement = ?, html_statement = ?, updated_at = NOW() WHERE id = ?`, [statement, statement, keep.source_id]);
  await updateMaria(`UPDATE math_concepts SET is_on = 0, updated_at = NOW() WHERE id = ?`, [drop.source_id]);
  await db.query(`UPDATE kg.math_concepts SET statement = $2, html_statement = $2, updated_at = now() WHERE id = $1`, [keepId, statement]);
  await db.query(`UPDATE kg.concept_unit_edges SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = ANY($1::bigint[])`, [dropActiveEdgeIds]);
  await db.query(
    `UPDATE kg.math_concepts SET source_id = -source_id, updated_at = now(),
            merge_notes = COALESCE(merge_notes, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('merged_into', $2::int, 'at', now(), 'by', 'db-merge-concepts'))
      WHERE id = $1`,
    [dropId, keepId]
  );
  const logId = await log(`개념 합치기: '${drop.title}' (#${dropId}) → '${keep.title}' (#${keepId})`, { script: "db-merge-concepts", backup });
  return `#${dropId} 을 #${keepId} 에 합쳤습니다. 되돌리기: --restore ${logId} --write`;
}

async function restore(): Promise<string> {
  const logId = idArg("restore");
  const r = await db.query(`SELECT detail FROM kg.work_log WHERE id = $1`, [logId]);
  const b = r.rows[0]?.detail?.backup as Backup | undefined;
  if (r.rows[0]?.detail?.script !== "db-merge-concepts" || !b) throw new Error(`작업 이력 #${logId} 에 되돌릴 내용이 없습니다.`);
  const now = await db.query(`SELECT source_id FROM kg.math_concepts WHERE id = $1 FOR UPDATE`, [b.drop.id]);
  if (Number(now.rows[0]?.source_id) !== -Number(b.drop.source_id)) throw new Error(`#${b.drop.id} 은 합쳐진 상태가 아닙니다.`);
  await updateMaria(`UPDATE math_concepts SET raw_statement = ?, html_statement = ?, updated_at = NOW() WHERE id = ?`, [
    b.mariaKeep.raw_statement, b.mariaKeep.html_statement, b.mariaKeep.id,
  ]);
  await updateMaria(`UPDATE math_concepts SET is_on = ?, updated_at = NOW() WHERE id = ?`, [b.mariaDrop.is_on, b.mariaDrop.id]);
  await db.query(`UPDATE kg.math_concepts SET statement = $2, html_statement = $3, updated_at = now() WHERE id = $1`, [b.keep.id, b.keep.statement, b.keep.html_statement]);
  await db.query(`UPDATE kg.math_concepts SET source_id = $2, merge_notes = $3, updated_at = now() WHERE id = $1`, [
    b.drop.id, b.drop.source_id, b.drop.merge_notes == null ? null : JSON.stringify(b.drop.merge_notes),
  ]);
  await db.query(`UPDATE kg.concept_unit_edges SET is_active = true, superseded_at = NULL, updated_at = now() WHERE id = ANY($1::bigint[])`, [b.dropActiveEdgeIds]);
  await log(`개념 합치기 되돌림: #${b.drop.id}, #${b.keep.id}`, { script: "db-merge-concepts", restoredFrom: logId });
  return `#${b.keep.id} 과 #${b.drop.id} 을 합치기 전으로 되돌렸습니다.`;
}

await db.connect();
let mariaCommitted = false;
try {
  await db.query("BEGIN");
  await maria.beginTransaction();
  const summary = args.restore ? await restore() : await merge();
  if (args.write) {
    await maria.commit();
    mariaCommitted = true;
    await db.query("COMMIT");
    await refreshKgCache();
  }
  console.log(`\n${args.write ? "" : "[DRY RUN, 바꾸지 않음] "}${summary}`);
} catch (e) {
  console.error("실패:", e instanceof Error ? e.message : e);
  if (mariaCommitted) console.error("MariaDB 는 반영됐지만 KG 는 반영되지 않았습니다. 두 DB 를 확인하세요.");
  process.exitCode = 1;
} finally {
  await db.query("ROLLBACK").catch(() => {});
  if (!mariaCommitted) await maria.rollback().catch(() => {});
  await db.end();
  await maria.end();
}
