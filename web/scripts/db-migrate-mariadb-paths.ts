// Idempotent incremental DDL migration for:
//   1) MariaDB mathdb.question_units (Path 1 & Path 2 nullable columns + indexes)
//   2) PostgreSQL kg.problems (widen section_type CHECK to allow 'concept_example')
//
// Usage:
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types \
//     --env-file-if-exists=.env --env-file-if-exists=.env.local \
//     scripts/db-migrate-mariadb-paths.ts [--write]
import mysql, { type RowDataPacket } from "mysql2/promise";
import pg from "pg";

const WRITE = process.argv.includes("--write");

interface ColumnSpec {
  name: string;
  ddl: string;
}

interface IndexSpec {
  name: string;
  ddl: string;
}

const QUESTION_UNITS_COLUMNS: ColumnSpec[] = [
  {
    name: "concept_id",
    ddl: "ADD COLUMN concept_id BIGINT NULL COMMENT 'Primary math_concepts.id for Path 1 (concept examples)'",
  },
  {
    name: "chapter_id",
    ddl: "ADD COLUMN chapter_id BIGINT NULL COMMENT 'Primary math_chapters.id for Path 1 & Path 2'",
  },
  {
    name: "subject_id",
    ddl: "ADD COLUMN subject_id BIGINT NULL COMMENT 'Primary subjects.id for Path 1 & Path 2'",
  },
  {
    name: "unit_role",
    ddl: "ADD COLUMN unit_role VARCHAR(32) NULL COMMENT 'concept_example | chapter_problem'",
  },
  {
    name: "source_key",
    ddl: "ADD COLUMN source_key VARCHAR(128) NULL COMMENT 'Idempotent external source key'",
  },
];

const QUESTION_UNITS_INDEXES: IndexSpec[] = [
  { name: "idx_qu_concept_id", ddl: "ADD INDEX idx_qu_concept_id (concept_id)" },
  { name: "idx_qu_chapter_id", ddl: "ADD INDEX idx_qu_chapter_id (chapter_id)" },
  { name: "idx_qu_subject_id", ddl: "ADD INDEX idx_qu_subject_id (subject_id)" },
  { name: "uniq_qu_source_key", ddl: "ADD UNIQUE INDEX uniq_qu_source_key (source_key)" },
];

const PG_SECTION_TYPES = [
  "test",
  "review",
  "bridge",
  "appendix_example",
  "advanced_essential",
  "concept_example",
  "subject_problem",
  "chapter_problem",
  "exam",
];

async function migrateMariaDB(): Promise<void> {
  const dsn = process.env.MARIADB_DSN;
  if (!dsn) throw new Error("MARIADB_DSN is not set");

  const conn = await mysql.createConnection(dsn);
  try {
    const [dbRows] = await conn.query<RowDataPacket[]>("SELECT DATABASE() AS db");
    const dbName = String(dbRows[0].db);

    const [colRows] = await conn.query<RowDataPacket[]>(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'question_units'`,
      [dbName]
    );
    const existingCols = new Set(colRows.map((r) => String(r.COLUMN_NAME)));

    const [idxRows] = await conn.query<RowDataPacket[]>(
      `SELECT DISTINCT INDEX_NAME FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'question_units'`,
      [dbName]
    );
    const existingIdxs = new Set(idxRows.map((r) => String(r.INDEX_NAME)));

    const colStmts = QUESTION_UNITS_COLUMNS.filter((c) => !existingCols.has(c.name));
    const idxStmts = QUESTION_UNITS_INDEXES.filter((ix) => !existingIdxs.has(ix.name));

    console.log(`[MariaDB] question_units: ${colStmts.length} column(s) to add, ${idxStmts.length} index(es) to add`);
    for (const c of colStmts) {
      const sql = `ALTER TABLE question_units ${c.ddl}`;
      console.log(`  ${WRITE ? "EXEC" : "DRY"}: ${sql}`);
      if (WRITE) await conn.query(sql);
    }
    for (const ix of idxStmts) {
      const sql = `ALTER TABLE question_units ${ix.ddl}`;
      console.log(`  ${WRITE ? "EXEC" : "DRY"}: ${sql}`);
      if (WRITE) await conn.query(sql);
    }

    // Upgrade TEXT (64KB) -> MEDIUMTEXT (16MB) for appended concept/problem HTML
    const [mtRows] = await conn.query<RowDataPacket[]>(
      `SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('math_concepts', 'question_units')`,
      [dbName]
    );
    const mtMap = new Map(
      mtRows.map((r) => [`${r.TABLE_NAME}.${r.COLUMN_NAME}`, String(r.DATA_TYPE).toLowerCase()])
    );
    for (const target of [
      { table: "math_concepts", col: "raw_statement" },
      { table: "math_concepts", col: "html_statement" },
      { table: "question_units", col: "raw_statement" },
      { table: "question_units", col: "raw_note_statement" },
    ]) {
      if (mtMap.get(`${target.table}.${target.col}`) === "text") {
        const sql = `ALTER TABLE \`${target.table}\` MODIFY COLUMN \`${target.col}\` MEDIUMTEXT`;
        console.log(`  ${WRITE ? "EXEC" : "DRY"}: ${sql}`);
        if (WRITE) await conn.query(sql);
      }
    }

    // Verification query: ensure existing row count & legacy SELECT work
    const [verifyRows] = await conn.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN subject_type = 'MATH' AND is_on = 1 THEN 1 ELSE 0 END) AS active_math
       FROM question_units`
    );
    console.log(`[MariaDB] Verification:`, verifyRows[0]);
  } finally {
    await conn.end();
  }
}

async function migratePostgres(): Promise<void> {
  const client = new pg.Client({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });
  await client.connect();
  try {
    const checkRes = await client.query<{ def: string }>(
      `SELECT pg_get_constraintdef(c.oid) AS def
       FROM pg_constraint c
       JOIN pg_namespace n ON n.oid = c.connamespace
       JOIN pg_class cl ON cl.oid = c.conrelid
       WHERE n.nspname = 'kg' AND cl.relname = 'problems' AND c.conname = 'problems_section_type_check'`
    );
    const currentDef = checkRes.rows[0]?.def ?? "";
    const alreadyHas = currentDef.includes("concept_example");
    console.log(`[PG] kg.problems problems_section_type_check already has 'concept_example': ${alreadyHas}`);

    if (!alreadyHas) {
      const listSql = PG_SECTION_TYPES.map((t) => `'${t}'`).join(", ");
      const sql = `
        ALTER TABLE kg.problems DROP CONSTRAINT IF EXISTS problems_section_type_check;
        ALTER TABLE kg.problems ADD CONSTRAINT problems_section_type_check CHECK (section_type IN (${listSql}));
      `;
      console.log(`  ${WRITE ? "EXEC" : "DRY"}: widen problems_section_type_check to include 'concept_example'`);
      if (WRITE) {
        await client.query("BEGIN");
        try {
          await client.query(sql);
          await client.query("COMMIT");
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        }
      }
    }

    const verify = await client.query(
      `SELECT COUNT(*)::int AS problems,
              (SELECT COUNT(*)::int FROM kg.v_hierarchy1_concept_problems) AS v_h1,
              (SELECT COUNT(*)::int FROM kg.v_hierarchy2_unit_problems) AS v_h2
       FROM kg.problems`
    );
    console.log(`[PG] Verification:`, verify.rows[0]);
  } finally {
    await client.end();
  }
}

async function main() {
  console.log(`=== db-migrate-mariadb-paths (${WRITE ? "WRITE" : "DRY RUN"}) ===`);
  await migrateMariaDB();
  await migratePostgres();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
