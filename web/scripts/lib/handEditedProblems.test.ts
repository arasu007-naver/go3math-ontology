// 사람이 고친 문제 판정과 후보 전이 판정을 실제 PostgreSQL 에서 확인한다.
// TEST_DATABASE_URL(데이터베이스를 만들 수 있는 테스트 서버)이 있을 때만 실행한다. 임시 DB 를 만들고 끝나면 지운다.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import pg from "pg";
import { candidateTransferredIds, registerConceptExamples } from "../../src/lib/server/conceptExampleRegister.ts";
import { transferProblemConcept, type TransactionalPool } from "../../src/lib/server/problemConceptTransfer.ts";
import { transferProblemConceptToUnit } from "../../src/lib/server/problemConceptToUnitTransfer.ts";
import { handEditedProblems } from "./handEditedProblems.ts";

const admin = process.env.TEST_DATABASE_URL;
const skip = admin ? false : "TEST_DATABASE_URL 없음";
const dbName = `hand_edited_test_${process.pid}`;
const sql = (rel: string) => fs.readFileSync(new URL(`../../${rel}`, import.meta.url), "utf8");
let db: pg.Pool;
let pool: TransactionalPool;
const actor = "t";

async function onAdmin(text: string) {
  const a = new pg.Client({ connectionString: admin });
  await a.connect();
  await a.query(text);
  await a.end();
}

before(async () => {
  if (!admin) return;
  await onAdmin(`CREATE DATABASE ${dbName}`);
  db = new pg.Pool({ connectionString: Object.assign(new URL(admin), { pathname: `/${dbName}` }).toString() });
  pool = db as unknown as TransactionalPool;
  await db.query(`CREATE SCHEMA kg;
    CREATE TABLE kg.nodes (id text PRIMARY KEY, type text NOT NULL, book text NOT NULL, props jsonb NOT NULL);
    CREATE TABLE kg.edges (src text NOT NULL, dst text NOT NULL, type text NOT NULL, PRIMARY KEY (src, dst, type));
    INSERT INTO kg.nodes VALUES ('L4-HCM1-01', 'level', 'curriculum', '{"name":"단원"}')`);
  await db.query(sql("../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"));
  await db.query(sql("db/problems-schema.sql"));
  await db.query(`INSERT INTO kg.math_concepts (id, source_id, title) SELECT g, g, '개념' || g FROM generate_series(1, 3) g;
    INSERT INTO kg.problems (id, external_id, school_level, source_book, section_type, problem_md, answer_md)
      OVERRIDING SYSTEM VALUE SELECT g, 'P' || g, 'high', '책', 'concept_example', '문제', '답' FROM generate_series(1, 9) g;
    INSERT INTO kg.problem_concept_edges (problem_id, concept_id, judged_by, source) SELECT g, 1, 'seed:x', 'seed' FROM generate_series(1, 5) g;
    INSERT INTO kg.problem_concept_edges (problem_id, concept_id, is_primary, relation_kind, judged_by, source) VALUES (4, 2, false, 'reference_note', 'seed:x', 'seed');
    INSERT INTO kg.problem_unit_edges (problem_id, unit_id, relation_kind, judged_by, source) SELECT g, 'L4-HCM1-01', 'chapter_problem', 'seed:x', 'seed' FROM generate_series(3, 9) g`);
});

after(async () => {
  if (!admin) return;
  await db?.end();
  await onAdmin(`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`);
});

test("사람이 옮긴 문제만 고른다", { skip }, async () => {
  const all = [1, 2, 3, 4, 5];
  const edited = async (kind: "concept" | "unit") => [...(await handEditedProblems(db, kind, all))].sort();
  assert.deepEqual([await edited("concept"), await edited("unit")], [[], []]);

  await transferProblemConcept({ problemId: 1, fromConceptId: 1, toConceptId: 2, actor }, { db: pool });
  await transferProblemConceptToUnit({ problemId: 2, fromConceptId: 1, toUnitId: "L4-HCM1-01", actor }, { db: pool });
  await transferProblemConceptToUnit({ problemId: 3, fromConceptId: 1, toUnitId: "L4-HCM1-01", actor }, { db: pool }); // 이미 있던 단원에 병합
  await transferProblemConcept({ problemId: 4, fromConceptId: 2, toConceptId: 1, actor }, { db: pool }); // 사유 없는 병합은 judged_by 가 남지 않는다
  assert.deepEqual(await edited("concept"), ["1", "2", "3", "4"]);
  assert.deepEqual(await edited("unit"), ["2", "3"]);
});

test("개념으로 전이한 후보만 후보에서 빠지고, 단원으로 되돌리면 다시 후보가 된다", { skip }, async () => {
  const all = [6, 7, 8, 9];
  const moved = async () => [...(await candidateTransferredIds(db as never, all))].sort();
  const writeLog = async () => {};
  await registerConceptExamples({ conceptId: 1, problemIds: [6], candidateTransfer: true, actor }, { db: pool, writeLog });
  await registerConceptExamples({ conceptId: 1, problemIds: [7, 8], actor }, { db: pool, writeLog });
  assert.deepEqual(await moved(), [6]); // 골라내서 등록한 문제는 후보에 남는다

  // 이미 예제인 문제를 전이해도 후보에서 빠진다
  const again = await registerConceptExamples({ conceptId: 1, problemIds: [7], candidateTransfer: true, actor }, { db: pool, writeLog });
  assert.equal(again.skipped, 1);
  assert.deepEqual(await moved(), [6, 7]);

  await transferProblemConcept({ problemId: 6, fromConceptId: 1, toConceptId: 2, actor }, { db: pool });
  assert.deepEqual(await moved(), [6, 7]);
  await transferProblemConceptToUnit({ problemId: 6, fromConceptId: 2, toUnitId: "L4-HCM1-01", actor }, { db: pool });
  assert.deepEqual(await moved(), [7]);
});
