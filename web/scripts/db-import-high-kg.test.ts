// db-import-high-kg.ts 를 실제 PostgreSQL 에서 돌려 보는 통합 테스트.
// TEST_DATABASE_URL(데이터베이스를 만들 수 있는 테스트 서버)이 있을 때만 실행한다. 임시 DB 를 만들고 끝나면 지운다.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { HighTextbookMap } from "../src/lib/highKgProblems.ts";

const admin = process.env.TEST_DATABASE_URL;
const skip = admin ? false : "TEST_DATABASE_URL 없음";
const web = fileURLToPath(new URL("..", import.meta.url));
const dbName = `high_kg_test_${process.pid}`;
const url = admin ? Object.assign(new URL(admin), { pathname: `/${dbName}` }).toString() : "";
const env = { ...process.env, DATABASE_URL: url };
const mapPath = path.join(web, "db/high-textbook-tukjak.json");
let db: pg.Client;
let tmp: string;

const run = (...args: string[]) => {
  const r = spawnSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--experimental-strip-types", "scripts/db-import-high-kg.ts", ...args],
    { cwd: web, env, encoding: "utf8" }
  );
  return { code: r.status, out: r.stdout + r.stderr };
};
const ok = (...args: string[]) => {
  const r = run(...args);
  assert.equal(r.code, 0, r.out);
  return r.out;
};
const one = async (sql: string, params: unknown[] = []) => (await db.query(sql, params)).rows[0];
// 시각을 뺀 문제·연결 전체 내용의 지문
const snapshot = async () =>
  one(`SELECT
    (SELECT md5(string_agg((to_jsonb(p) - 'created_at')::text, '' ORDER BY id)) FROM kg.problems p) AS problems,
    (SELECT md5(string_agg((to_jsonb(e) - 'created_at')::text, '' ORDER BY id)) FROM kg.problem_unit_edges e) AS units,
    (SELECT md5(string_agg((to_jsonb(e) - 'created_at')::text, '' ORDER BY id)) FROM kg.problem_concept_edges e) AS concepts`);
const count = async (table: string, where = "true") => (await one(`SELECT count(*)::int AS n FROM kg.${table} WHERE ${where}`)).n;
const writeMap = (name: string, change: (m: HighTextbookMap) => void) => {
  const m = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  change(m);
  const file = path.join(tmp, name);
  fs.writeFileSync(file, JSON.stringify(m));
  return `--map=${file}`;
};

before(async () => {
  if (!admin) return;
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "high-kg-"));
  const a = new pg.Client({ connectionString: admin });
  await a.connect();
  await a.query(`CREATE DATABASE ${dbName}`);
  await a.end();
  db = new pg.Client({ connectionString: url });
  await db.connect();
  const node = (...args: string[]) => execFileSync(process.execPath, args, { cwd: web, env, stdio: "pipe" });
  node("scripts/db-setup.mjs");
  node("scripts/db-import-levels.mjs", "db/level-high.json");
  await db.query(fs.readFileSync(path.join(web, "../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"), "utf8"));
  node("scripts/db-setup-problems.mjs");
  await db.query(`INSERT INTO kg.math_concepts (source_id, title) VALUES (501, '집합'), (502, '부분집합')`);
  // 다른 교재 문제는 적재·원복의 영향을 받지 않아야 한다
  await db.query(
    `INSERT INTO kg.problems (external_id, school_level, source_book, section_type, problem_md, answer_md)
     VALUES ('OTHER-1', 'high', '다른 교재', 'chapter_problem', '문제', '답')`
  );
});

after(async () => {
  if (!admin) return;
  await db?.end();
  const a = new pg.Client({ connectionString: admin });
  await a.connect();
  await a.query(`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`);
  await a.end();
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("고등 교재 적재", { skip }, async (t) => {
  await t.test("기본은 DRY RUN 이라 아무것도 남기지 않는다", async () => {
    assert.match(ok(), /DRY RUN/);
    assert.equal(await count("problems"), 1);
    assert.equal(await count("work_log"), 0);
  });

  await t.test("--write 는 문제와 단원 연결을 저장한다", async () => {
    ok("--write");
    assert.equal(await count("problems", "source_book = '특작_수학_10가나' AND school_level = 'high' AND is_active"), 406);
    assert.equal(await count("problems", "source_book = '특작_수학_10가나' AND (problem_html = '' OR answer_html = '')"), 0);
    assert.equal(await count("work_log", "category = 'problem' AND item_count = 406"), 1);
    const orphan = await count(
      "problems p",
      "source_book = '특작_수학_10가나' AND NOT EXISTS (SELECT 1 FROM kg.problem_unit_edges e WHERE e.problem_id = p.id AND e.is_active)"
    );
    assert.equal(orphan, 0);
    const v = await one(`SELECT count(DISTINCT problem_id)::int AS n FROM kg.v_hierarchy2_unit_problems WHERE subject_id = 'L3-HIGH-ALG'`);
    assert.equal(v.n, 39); // 18장 20문항 + 19장 21문항 - 본문 없는 2문항
  });

  await t.test("다시 적재해도 행이 늘거나 바뀌지 않는다", async () => {
    const before = await snapshot();
    assert.match(ok("--write"), /추가 0 · 갱신 0 · 그대로 406/);
    assert.deepEqual(await snapshot(), before);
  });

  await t.test("원본이 바뀐 문항만 갱신하고 연동된 원본 id 는 지킨다", async () => {
    await db.query(`UPDATE kg.problems SET answer_md = '틀린 값', legacy_question_unit_id = 9001 WHERE external_id = 'TZ10-01-W01'`);
    assert.match(ok("--write"), /추가 0 · 갱신 1 · 그대로 405/);
    assert.deepEqual(await one(`SELECT answer_md, legacy_question_unit_id::int AS legacy FROM kg.problems WHERE external_id = 'TZ10-01-W01'`), {
      answer_md: "③",
      legacy: 9001,
    });
  });

  await t.test("사람이 옮긴 단원은 재적재로 되돌리지 않는다", async () => {
    const { id } = await one(`SELECT id FROM kg.problems WHERE external_id = 'TZ10-01-W02'`);
    await db.query(`UPDATE kg.problem_unit_edges SET is_active = false WHERE problem_id = $1 AND unit_id = 'L4-HCM2-01'`, [id]);
    await db.query(
      `INSERT INTO kg.problem_unit_edges (problem_id, unit_id, relation_kind, judged_by, source) VALUES ($1, 'L4-HCM2-02', 'chapter_problem', 'human:t', 'unit-transfer')`,
      [id]
    );
    ok("--write");
    const r = await db.query(`SELECT unit_id FROM kg.problem_unit_edges WHERE problem_id = $1 AND is_active ORDER BY 1`, [id]);
    assert.deepEqual(r.rows.map((x) => x.unit_id), ["L3-HIGH-CM2", "L4-HCM2-02"]);
  });

  await t.test("단원표를 고치면 예전 연결은 이력으로 남기고 새 단원으로 옮긴다", async () => {
    const changed = writeMap("moved.json", (m) => Object.assign(m.chapters["5"], { unit: "L4-HCM1-01" }));
    ok("--write", changed);
    const where = "problem_id = (SELECT id FROM kg.problems WHERE external_id = 'TZ10-05-W01') AND relation_kind = 'chapter_problem'";
    const r = await db.query(`SELECT unit_id, is_active, superseded_by IS NOT NULL AS linked FROM kg.problem_unit_edges WHERE ${where} ORDER BY id`);
    assert.deepEqual(r.rows, [
      { unit_id: "L4-HCM1-02", is_active: false, linked: true },
      { unit_id: "L4-HCM1-01", is_active: true, linked: false },
    ]);
  });

  await t.test("conceptLinks 로 개념에 연결하고 바꾸면 옮긴다", async () => {
    ok("--write", writeMap("c1.json", (m) => (m.conceptLinks = { "TZ10-01-W01": 501 })));
    ok("--write", writeMap("c2.json", (m) => (m.conceptLinks = { "TZ10-01-W01": 502 })));
    const r = await db.query(
      `SELECT mc.source_id, e.is_primary FROM kg.problem_concept_edges e JOIN kg.math_concepts mc ON mc.id = e.concept_id WHERE e.is_active`
    );
    assert.deepEqual(r.rows, [{ source_id: 502, is_primary: true }]);
    const bad = run("--write", writeMap("c3.json", (m) => (m.conceptLinks = { "TZ10-01-W01": 999 })));
    assert.equal(bad.code, 1);
    assert.match(bad.out, /없는 개념.*999/);
  });

  await t.test("단원 문제로 옮긴 예제는 재적재해도 옛 개념에 다시 붙지 않는다", async () => {
    const linked = writeMap("c4.json", (m) => (m.conceptLinks = { "TZ10-01-W04": 501, "TZ10-01-W05": 501 }));
    ok("--write", linked);
    const { id } = await one(`SELECT id FROM kg.problems WHERE external_id = 'TZ10-01-W04'`);
    await db.query(`UPDATE kg.problem_concept_edges SET is_active = false, superseded_at = now() WHERE problem_id = $1`, [id]);
    await db.query(`UPDATE kg.problem_unit_edges SET source = 'concept-to-unit-transfer', judged_by = 'human:t' WHERE problem_id = $1 AND unit_id LIKE 'L4-%'`, [id]);
    ok("--write", linked);
    const r = await db.query(`SELECT p.external_id FROM kg.problem_concept_edges e JOIN kg.problems p ON p.id = e.problem_id WHERE e.is_active`);
    assert.deepEqual(r.rows, [{ external_id: "TZ10-01-W05" }]);
  });

  await t.test("다른 교재가 쓰는 external_id 는 덮어쓰지 않는다", async () => {
    await db.query(`UPDATE kg.problems SET source_book = '남의 책' WHERE external_id = 'TZ10-01-W03'`);
    const r = run("--write");
    assert.equal(r.code, 1);
    assert.match(r.out, /TZ10-01-W03/);
    await db.query(`UPDATE kg.problems SET source_book = '특작_수학_10가나' WHERE external_id = 'TZ10-01-W03'`);
  });

  await t.test("--restore 는 --write 가 있을 때만 이 교재만 지운다", async () => {
    assert.match(ok("--restore"), /DRY RUN/);
    assert.equal(await count("problems"), 407);
    ok("--restore", "--write");
    assert.deepEqual((await db.query(`SELECT external_id FROM kg.problems`)).rows, [{ external_id: "OTHER-1" }]);
    assert.equal(await count("problem_unit_edges"), 0);
    assert.equal(await count("problem_concept_edges"), 0);
  });
});
