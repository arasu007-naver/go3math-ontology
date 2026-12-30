// 실제 Postgres 로 p2c apply 의 SQL·제약을 확인한다. 버려도 되는 로컬 DB 에서만 돈다(kg·p2c 스키마를 지우고 다시 만든다).
// 사용: P2C_TEST_PG_URL=postgres://postgres@127.0.0.1:5432/p2c_test npm run test:p2c   (없으면 건너뜀)
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import pg from "pg";
import { runApply, type ApplySource } from "../apply.ts";
import { applySchemaReady, pgApplyBackend } from "./apply.ts";

const url = process.env.P2C_TEST_PG_URL;
const safe = (u: string) => {
  const { hostname, pathname } = new URL(u);
  return ["127.0.0.1", "localhost"].includes(hostname) && pathname.endsWith("_test");
};
const skip = url ? false : "P2C_TEST_PG_URL 없음";

const sql = (rel: string) => fs.readFileSync(new URL(`../../../../${rel}`, import.meta.url), "utf8");
const src = (id: number): ApplySource => ({
  id, statement: `<div>문제 ${id} \`x^2\`</div>`, note: "<div>풀이</div>", year: 2025, month: 11, subscriber: "평가원", subject: "COMMON", number: id, points: 4, imgPath: null, answer: "3", answerHtml: null,
});
const read = async (ids: number[]) => ids.filter((id) => id !== 404).map(src);

let pool: pg.Pool;
let client: pg.PoolClient;
const q = async (text: string, args: unknown[] = []) => (await client.query(text, args)).rows;
const apply = (ids?: number[]) => runApply(pgApplyBackend(client, read, "p2c:test"), { write: true, ids });
const addResult = (id: number, primary: string, secondary: string[], status = "auto_confirmed") =>
  q(
    `INSERT INTO p2c.problem_result (problem_id, status, decision_source, jev_confidence, primary_concept_id, secondary_concept_ids, final_unit_id)
     VALUES ($1, $2, 'jev', 0.8123456, $3, $4, 'L4-TEST-01')
     ON CONFLICT (problem_id) DO UPDATE SET status = EXCLUDED.status, primary_concept_id = EXCLUDED.primary_concept_id, secondary_concept_ids = EXCLUDED.secondary_concept_ids`,
    [id, status, primary, secondary]
  );
const activeEdges = (id: number) =>
  q(
    `SELECT e.concept_id::text AS c, e.is_primary AS p, e.relation_kind AS k, e.source AS s FROM kg.problem_concept_edges e JOIN kg.problems p ON p.id = e.problem_id
      WHERE p.legacy_question_unit_id = $1 AND e.is_active ORDER BY e.is_primary DESC, e.concept_id`,
    [id]
  );

before(async () => {
  if (!url) return;
  assert.ok(safe(url), "로컬의 *_test 데이터베이스에서만 실행합니다.");
  pool = new pg.Pool({ connectionString: url });
  client = await pool.connect();
  await q(`DROP SCHEMA IF EXISTS p2c CASCADE`);
  await q(`DROP SCHEMA IF EXISTS kg CASCADE`);
  await q(`CREATE SCHEMA kg`);
  await q(sql("db/p2c-schema.sql"));
  // 이 테스트에 필요한 최소 KG 테이블. 문제 테이블은 실제 DDL 을 그대로 쓴다
  await q(`CREATE TABLE kg.nodes (id text PRIMARY KEY, type text NOT NULL, book text NOT NULL, props jsonb NOT NULL);
    CREATE TABLE kg.edges (src text NOT NULL, dst text NOT NULL, type text NOT NULL, PRIMARY KEY (src, dst, type));
    CREATE TABLE kg.work_log (id bigserial PRIMARY KEY, category text NOT NULL, action text NOT NULL, summary text NOT NULL, item_count int NOT NULL, detail jsonb NOT NULL, actor text);
    INSERT INTO kg.nodes VALUES ('L4-TEST-01', 'level', 'curriculum', '{"name":"시험 단원","level":4,"category":"대단원"}')`);
  await q(sql("../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"));
  await q(`INSERT INTO kg.math_concepts (id, source_id, title) SELECT g, g, '개념' || g FROM generate_series(10, 13) g`);
});
after(async () => {
  client?.release();
  await pool?.end();
});

test("문제 테이블이 없으면 준비되지 않은 것으로 본다", { skip }, async () => {
  assert.equal(await applySchemaReady(client), false);
  await q(sql("db/problems-schema.sql"));
  assert.equal(await applySchemaReady(client), true);
});

test("분류한 문제를 개념·단원과 함께 저장하고, 다시 실행해도 중복이 없다", { skip }, async () => {
  await addResult(1, "10", ["11"]);
  await addResult(2, "10", []);
  await addResult(404, "10", []);
  const s = await apply();
  assert.deepEqual([s.targets, s.created, s.applied, s.edgesInserted, s.skipped], [3, 2, 2, 3, { no_source: [404] }]);
  assert.deepEqual(await activeEdges(1), [
    { c: "10", p: true, k: "primary_concept", s: "p2c" },
    { c: "11", p: false, k: "secondary_concept", s: "p2c" },
  ]);
  const [row] = await q(`SELECT section_type, school_level, external_id, answer_md, problem_html FROM kg.problems WHERE legacy_question_unit_id = 1`);
  assert.deepEqual(row, { section_type: "exam", school_level: "high", external_id: "QU-1", answer_md: "3", problem_html: "<div>문제 1 `x^2`</div>" });
  assert.deepEqual(await q(`SELECT unit_id, relation_kind FROM kg.problem_unit_edges WHERE is_active`), Array(2).fill({ unit_id: "L4-TEST-01", relation_kind: "exam_unit" }));

  const counts = () => q(`SELECT (SELECT count(*)::int FROM kg.problems) AS p, (SELECT count(*)::int FROM kg.problem_concept_edges) AS c, (SELECT count(*)::int FROM kg.problem_unit_edges) AS u`);
  const first = await counts();
  assert.equal((await apply()).applied, 0);
  await q(`UPDATE p2c.problem_result SET status = 'auto_confirmed'`); // 상태를 되돌려 강제로 다시 반영
  assert.deepEqual([(await apply()).unchanged, await counts()], [2, first]);
  assert.equal((await q(`SELECT count(*)::int AS n FROM kg.work_log WHERE category = 'problem'`))[0].n, 2);
});

test("분류가 바뀌면 옛 연결은 비활성으로 남고 새 주 개념을 가리킨다", { skip }, async () => {
  await addResult(1, "12", ["10"], "overridden");
  await apply();
  assert.deepEqual((await activeEdges(1)).map((e) => [e.c, e.p]), [["12", true], ["10", false]]);
  const old = await q(`SELECT n.concept_id::text AS c, e.superseded_at IS NOT NULL AS at FROM kg.problem_concept_edges e JOIN kg.problem_concept_edges n ON n.id = e.superseded_by WHERE NOT e.is_active`);
  assert.deepEqual(old, Array(2).fill({ c: "12", at: true }));
});

test("교재로 먼저 들어온 문제의 연결은 바꾸지 않는다", { skip }, async () => {
  const [{ id }] = await q(
    `INSERT INTO kg.problems (external_id, legacy_question_unit_id, school_level, source_book, section_type, problem_md, answer_md) VALUES ('SD-1', 50, 'high', '수학독본', 'concept_example', '교재 본문', '1') RETURNING id`
  );
  await q(`INSERT INTO kg.problem_concept_edges (problem_id, concept_id, judged_by, source) VALUES ($1, 13, 'human:kim', 'problem-transfer')`, [id]);
  await addResult(50, "10", []);
  assert.deepEqual((await apply([50])).skipped, { conflict: [50] });
  assert.deepEqual((await activeEdges(50)).map((e) => e.c), ["13"]);
  assert.equal((await q(`SELECT status FROM p2c.problem_result WHERE problem_id = 50`))[0].status, "auto_confirmed");
});

test("단원 문제로 옮긴 문제는 다시 분류돼도 옛 개념에 붙지 않는다", { skip }, async () => {
  await addResult(70, "10", []);
  await apply([70]);
  const [{ id }] = await q(`SELECT id FROM kg.problems WHERE legacy_question_unit_id = 70`);
  await q(`UPDATE kg.problem_concept_edges SET is_active = false, superseded_at = now() WHERE problem_id = $1`, [id]);
  await q(`UPDATE kg.problem_unit_edges SET source = 'concept-to-unit-transfer', judged_by = 'human:kim' WHERE problem_id = $1`, [id]);
  await addResult(70, "10", []);
  assert.deepEqual((await apply([70])).skipped, { conflict: [70] });
  assert.deepEqual(await activeEdges(70), []);
});

test("묶음 안에서 오류가 나면 그 묶음은 통째로 되돌린다", { skip }, async () => {
  await addResult(60, "10", []);
  await addResult(61, "10", []);
  const be = pgApplyBackend(client, read, "p2c:test");
  const save = be.saveProblem;
  be.saveProblem = async (r) => { if (r.legacyId === 61) throw new Error("boom"); return save(r); };
  await assert.rejects(runApply(be, { write: true, ids: [60, 61] }), /boom/);
  assert.equal((await q(`SELECT count(*)::int AS n FROM kg.problems WHERE legacy_question_unit_id IN (60, 61)`))[0].n, 0);
  assert.equal((await q(`SELECT count(*)::int AS n FROM p2c.problem_result WHERE problem_id IN (60, 61) AND status = 'applied'`))[0].n, 0);
});
