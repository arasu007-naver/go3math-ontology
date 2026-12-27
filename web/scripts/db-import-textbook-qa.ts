// 교과서 문답(db/textbook-qa.json)을 분류표(db/concepts-textbook.json)대로 kg.math_concepts 에 반영한다.
//   기존 개념: 같은 id 에서 제목·본문을 덮어쓴다(단원 유지). 처음 덮어쓸 때의 행을 kg.math_concepts_backup 에 남긴다.
//   새 개념: source_id -200001 부터. 단원 엣지를 하나 만든다.
// 기본은 DRY RUN(트랜잭션 안에서 해 보고 ROLLBACK). --write 를 주어야 커밋한다.
// --restore: 덮어쓴 개념을 백업으로 되돌리고 새 개념과 문답을 지운다(역시 --write 가 있어야 커밋).
// --rehearse: 반영 → 재반영 → 복원을 해 보고 원래 내용과 같은지 확인한다(항상 ROLLBACK).
// 사용: npm run db:import-textbook-qa -- [--restore] [--write] | --rehearse
import fs from "node:fs";
import pg from "pg";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";
import { checkPlan, EXPECTED, qaHtml, qaKey, type QaItem, type TextbookConcept } from "../src/lib/textbookQa.ts";
import { FIRST_SOURCE_ID, TEXTBOOK_WRITER } from "../src/lib/textbookSource.ts";

const write = process.argv.includes("--write");
const restore = process.argv.includes("--restore");
const rehearse = process.argv.includes("--rehearse");
if (rehearse && (write || restore)) throw new Error("--rehearse 는 단독으로 씁니다");
const readJson = (name: string) => JSON.parse(fs.readFileSync(new URL(`../db/${name}`, import.meta.url), "utf8"));

const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});

// 원래 있던 개념에 걸린 연결 수. 반영 전후가 같아야 한다.
async function linkCounts(): Promise<string> {
  const r = await client.query(
    `WITH old AS (SELECT id FROM kg.math_concepts WHERE source_id > $1)
     SELECT (SELECT count(*) FROM old)::int AS concepts,
            (SELECT count(*) FROM kg.concept_unit_edges WHERE is_active AND concept_id IN (SELECT id FROM old))::int AS units,
            (SELECT count(*) FROM kg.concept_prerequisites WHERE src_concept_id IN (SELECT id FROM old) AND dst_concept_id IN (SELECT id FROM old))::int AS prereqs,
            (SELECT count(*) FROM kg.concept_achievements WHERE concept_id IN (SELECT id FROM old))::int AS achievements`,
    [FIRST_SOURCE_ID]
  );
  return JSON.stringify(r.rows[0]);
}

// 갱신 시각을 뺀 개념 전체 내용의 지문
async function fingerprint(): Promise<string> {
  return (await client.query(`SELECT md5(string_agg((to_jsonb(c) - 'updated_at')::text, '' ORDER BY id)) AS h FROM kg.math_concepts c`)).rows[0].h;
}

async function rehearseAll(): Promise<string> {
  const original = await fingerprint();
  const first = await importAll();
  const backup = `SELECT md5(string_agg(data::text, '' ORDER BY concept_id)) AS h FROM kg.math_concepts_backup`;
  const b1 = (await client.query(backup)).rows[0].h;
  const second = await importAll();
  if ((await client.query(backup)).rows[0].h !== b1) throw new Error("재반영 때 백업이 바뀌었습니다");
  const restored = await restoreAll();
  if ((await fingerprint()) !== original) throw new Error("복원한 내용이 원래와 다릅니다");
  return [first, second, restored, "복원 뒤 개념 내용이 원래와 같음"].join("\n");
}

async function importAll(): Promise<string> {
  const qa: QaItem[] = readJson("textbook-qa.json");
  const { judgedBy, concepts }: { judgedBy: string; concepts: TextbookConcept[] } = readJson("concepts-textbook.json");
  for (const [book, n] of Object.entries(EXPECTED)) {
    const got = qa.filter((q) => q.book === book).length;
    if (got !== n) throw new Error(`${book} 문답이 ${got}개입니다 (${n}개여야 함)`);
  }
  if (judgedBy !== TEXTBOOK_WRITER) throw new Error(`judgedBy 는 ${TEXTBOOK_WRITER} 여야 합니다`);
  const errors = checkPlan(qa, concepts);
  if (errors.length) throw new Error(`분류표 오류\n${errors.join("\n")}`);
  const byKey = new Map(qa.map((q) => [qaKey(q), q]));

  const units = [...new Set(concepts.map((c) => c.unit))];
  const found = new Set((await client.query(`SELECT id FROM kg.nodes WHERE id = ANY($1)`, [units])).rows.map((r) => r.id));
  const missing = units.filter((u) => !found.has(u));
  if (missing.length) throw new Error(`단원 노드가 없습니다: ${missing.join(", ")}`);

  const ids = concepts.filter((c) => c.conceptId != null).map((c) => c.conceptId);
  const current = new Map(
    (await client.query(`SELECT concept_id::int AS id, unit_id FROM kg.concept_unit_edges WHERE is_primary AND is_active AND concept_id = ANY($1::bigint[])`, [ids]))
      .rows.map((r) => [r.id, r.unit_id])
  );
  const moved = concepts.filter((c) => c.conceptId != null && current.get(c.conceptId) !== c.unit);
  if (moved.length) throw new Error(`분류 뒤 개념이 없어졌거나 단원이 바뀌었습니다: ${moved.map((c) => `#${c.conceptId} ${c.title}`).join(", ")}`);

  await client.query(
    `INSERT INTO kg.math_concepts_backup (concept_id, data)
     SELECT id, to_jsonb(c) FROM kg.math_concepts c WHERE id = ANY($1::bigint[]) ON CONFLICT (concept_id) DO NOTHING`,
    [ids]
  );
  await client.query(`DELETE FROM kg.concept_qa`);

  // 원격 DB 왕복을 줄이려고 묶어서 쓴다
  const rows = concepts.map((c) => ({ ...c, statement: qaHtml(c.qa.map((k) => byKey.get(k)!)) }));
  const updated = await client.query(
    `UPDATE kg.math_concepts c SET title = r.title, statement = r.statement, concept_type = r."conceptType",
            html_title = NULL, html_statement = NULL, img_path = NULL, written_by = $2, written_at = now(), updated_at = now()
       FROM jsonb_to_recordset($1::jsonb) AS r("conceptId" bigint, title text, statement text, "conceptType" text)
      WHERE c.id = r."conceptId"`,
    [JSON.stringify(rows.filter((r) => r.conceptId != null)), judgedBy]
  );
  const fresh = await client.query(
    `INSERT INTO kg.math_concepts (source_id, title, statement, concept_type, written_by, written_at)
     SELECT "sourceId", title, statement, "conceptType", $2, now()
       FROM jsonb_to_recordset($1::jsonb) AS r("sourceId" int, title text, statement text, "conceptType" text) ORDER BY "sourceId" DESC
     ON CONFLICT (source_id) DO UPDATE SET title = EXCLUDED.title, statement = EXCLUDED.statement, concept_type = EXCLUDED.concept_type, updated_at = now()
     RETURNING id::int, source_id, (xmax = 0) AS inserted`,
    [JSON.stringify(rows.filter((r) => r.sourceId != null)), judgedBy]
  );
  const idOf = new Map<number, number>(fresh.rows.map((r) => [r.source_id, r.id]));
  const added = new Set(fresh.rows.filter((r) => r.inserted).map((r) => r.source_id));
  await client.query(
    `INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by, rationale)
     SELECT id, unit, true, $2, '교과서 문답의 절 기준' FROM jsonb_to_recordset($1::jsonb) AS r(id bigint, unit text)`,
    [JSON.stringify(concepts.filter((c) => c.sourceId != null && added.has(c.sourceId)).map((c) => ({ id: idOf.get(c.sourceId!), unit: c.unit }))), judgedBy]
  );
  const links = concepts.flatMap((c) => c.qa.map((k) => ({ ...byKey.get(k)!, conceptId: c.conceptId ?? idOf.get(c.sourceId!) })));
  await client.query(
    `INSERT INTO kg.concept_qa (book, seq, section, question, answer, off_textbook, concept_id)
     SELECT book, seq, section, question, answer, "offTextbook", "conceptId"
       FROM jsonb_to_recordset($1::jsonb) AS r(book text, seq int, section text, question text, answer text, "offTextbook" boolean, "conceptId" bigint)`,
    [JSON.stringify(links)]
  );
  const n = (await client.query(`SELECT count(*)::int AS n FROM kg.concept_qa`)).rows[0].n;
  if (n !== qa.length) throw new Error(`저장된 문답이 ${n}개입니다 (${qa.length}개여야 함)`);
  return `교과서 문답 ${n}개 반영: 덮어쓴 개념 ${updated.rowCount}개, 새 개념 ${added.size}개`;
}

async function restoreAll(): Promise<string> {
  const fresh = (await client.query(`SELECT id::int FROM kg.math_concepts WHERE source_id <= $1`, [FIRST_SOURCE_ID])).rows.map((r) => r.id as number);
  const used = await client.query(
    `SELECT primary_concept_id::text AS id FROM p2c.problem_result WHERE primary_concept_id::text = ANY($1)
     UNION SELECT primary_concept_id::text FROM e2c.problem_result WHERE primary_concept_id::text = ANY($1)
     UNION SELECT primary_concept_id::text FROM i2c.index_result WHERE primary_concept_id::text = ANY($1)
     UNION SELECT concept_id::text FROM kg.book_index_concept_edges WHERE concept_id::text = ANY($1)
     UNION SELECT concept_id::text FROM c2w.concept_job WHERE concept_id::text = ANY($1)`,
    [fresh.map(String)]
  );
  if (used.rows.length) throw new Error(`기출·색인·웹툰이 연결된 새 개념이 있어 지우지 않습니다: ${used.rows.map((r) => `#${r.id}`).join(", ")}`);
  await client.query(`DELETE FROM kg.concept_qa`);
  await client.query(`DELETE FROM kg.math_concepts WHERE id = ANY($1::bigint[])`, [fresh]);
  const r = await client.query(
    `UPDATE kg.math_concepts c SET title = b.title, statement = b.statement, html_title = b.html_title, html_statement = b.html_statement,
            concept_type = b.concept_type, img_path = b.img_path, written_by = b.written_by, written_at = b.written_at, updated_at = now()
       FROM (SELECT (jsonb_populate_record(NULL::kg.math_concepts, data)).* FROM kg.math_concepts_backup) b
      WHERE c.id = b.id`
  );
  await client.query(`DELETE FROM kg.math_concepts_backup`);
  return `교과서 문답 반영 되돌리기: 개념 ${r.rowCount}개 복원, 새 개념 ${fresh.length}개 삭제`;
}

await client.connect();
try {
  await client.query("BEGIN");
  await client.query(
    `CREATE TABLE IF NOT EXISTS kg.math_concepts_backup (
       concept_id BIGINT PRIMARY KEY, data JSONB NOT NULL, backed_up_at TIMESTAMPTZ NOT NULL DEFAULT now());
     CREATE TABLE IF NOT EXISTS kg.concept_qa (
       book TEXT NOT NULL, seq INT NOT NULL, section TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL,
       off_textbook BOOLEAN NOT NULL DEFAULT false,
       concept_id BIGINT NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE, PRIMARY KEY (book, seq));
     CREATE INDEX IF NOT EXISTS concept_qa_concept ON kg.concept_qa (concept_id);`
  );
  const before = await linkCounts();
  const summary = rehearse ? await rehearseAll() : restore ? await restoreAll() : await importAll();
  const after = await linkCounts();
  if (before !== after) throw new Error(`기존 개념의 연결 수가 달라졌습니다: ${before} → ${after}`);
  await client.query(
    `INSERT INTO kg.work_log (category, action, summary, item_count, detail, actor) VALUES ('concept', 'update', $1, $2, $3, 'system')`,
    [summary, Object.values(EXPECTED).reduce((a, b) => a + b, 0), JSON.stringify({ script: "db-import-textbook-qa", restore })]
  );
  await client.query(write ? "COMMIT" : "ROLLBACK");
  if (write) await refreshKgCache();
  console.log(`${write ? "" : "[DRY RUN, 되돌림] "}${summary}\n기존 개념 연결(전후 동일): ${after}`);
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await client.end();
}
