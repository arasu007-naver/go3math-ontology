// 실제 Postgres 로 단원 간 선수관계의 읽기·저장·승인을 확인한다.
// 사용: CROSS_TEST_PG_URL=postgres://postgres@127.0.0.1:5432/cross_test npm run test:concept-cross   (없으면 건너뜀)
// kg 스키마를 지우고 다시 만들므로 로컬의 *_test DB 만 받는다. 모델은 부르지 않는다.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, beforeEach, describe, test } from "node:test";
import type { Pool, PoolClient } from "pg";
import type { CrossDispute } from "../conceptCross.ts";
import type { CrossJudgement } from "./conceptCross.ts";

const url = process.env.CROSS_TEST_PG_URL;
if (url) {
  const u = new URL(url);
  // ?host= 같은 매개변수는 접속 주소를 바꿀 수 있어 받지 않는다
  if (!["127.0.0.1", "localhost"].includes(u.hostname) || !u.pathname.endsWith("_test") || u.search)
    throw new Error("CROSS_TEST_PG_URL 은 로컬의 *_test DB 여야 합니다.");
}
const sql = (rel: string) => fs.readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8");

const UNITS = [
  ["L4-HCM1-01", "공통수학1", "다항식"],
  ["L4-HCM1-02", "공통수학1", "방정식"],
  ["L4-HCM2-01", "공통수학2", "도형"],
  ["L4-HCM2-02", "공통수학2", "집합"], // 개념 없음
  ["L4-HALG-01", "대수", "지수와 로그"],
  ["L3-MID-01", "중학교", "수와 연산"], // 대상 아님
];
// [id, 단원]. 개념 1 은 뒤 단원이라 단원 순 정렬이 id 순과 다르다.
const CONCEPTS: [number, string][] = [
  [1, "L4-HCM1-02"],
  [2, "L4-HCM1-01"],
  [3, "L4-HCM2-01"],
  [4, "L4-HCM2-01"],
  [5, "L4-HALG-01"],
  [6, "L3-MID-01"],
];
const TARGETS = [3, 4];

const judgement = (agreed: [number, number][] = [], review: CrossDispute[] = []): CrossJudgement => ({
  unitId: "L4-HCM2-01", candidates: agreed.length + review.length, agreed, review, jevNone: 0, undecided: 0, trace: [],
});
const dispute = (src: number, dst: number): CrossDispute => ({ edge: [src, dst], gemini: true, claude: false });

describe("conceptCross 저장 (Postgres)", { skip: url ? false : "CROSS_TEST_PG_URL 없음" }, () => {
  let pool: Pool;
  let cross: typeof import("./conceptCross.ts");

  const tx = async <T>(fn: (c: PoolClient) => Promise<T>): Promise<T> => {
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      const out = await fn(c);
      await c.query("COMMIT");
      return out;
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  };
  const save = (j: CrossJudgement, targets = TARGETS) => tx((c) => cross.saveCross(c, targets, j));
  const decide = (src: number, dst: number, approve: boolean) =>
    tx((c) => cross.decideCrossReview(c, { src, dst, approve, actor: "검토자" }));
  const link = (src: number, dst: number, judgedBy: string) =>
    pool.query("INSERT INTO kg.concept_prerequisites (src_concept_id, dst_concept_id, judged_by) VALUES ($1, $2, $3)", [src, dst, judgedBy]);
  const edges = async () =>
    (await pool.query("SELECT src_concept_id::int AS s, dst_concept_id::int AS d, judged_by AS j FROM kg.concept_prerequisites ORDER BY 1, 2"))
      .rows.map((r) => `${r.s}>${r.d} ${r.j}`);
  const reviews = async () =>
    (await pool.query("SELECT src_concept_id::int AS s, dst_concept_id::int AS d, status, decided_by AS by, decided_at IS NOT NULL AS at FROM kg.concept_prerequisite_reviews ORDER BY 1, 2"))
      .rows.map((r) => `${r.s}>${r.d} ${r.status}${r.by ? ` ${r.by}` : ""}${r.at ? " @" : ""}`);
  // 트랜잭션 안에서 관계 표의 advisory lock 을 잡았는지
  const holdsLock = async (c: PoolClient) =>
    (await c.query(
      `SELECT count(*)::int AS n FROM pg_locks WHERE locktype = 'advisory' AND granted AND pid = pg_backend_pid()
        AND objid = (hashtext('kg.concept_prerequisites')::bigint & 4294967295)::oid`
    )).rows[0].n === 1;

  before(async () => {
    // 서버 모듈은 import 때 DATABASE_URL 로 Pool 을 만들므로 먼저 바꾼다
    process.env.DATABASE_URL = url;
    cross = await import("./conceptCross.ts");
    ({ pool } = await import("./l2oPool.ts"));
    await pool.query(
      `DROP SCHEMA IF EXISTS kg CASCADE;
       CREATE SCHEMA kg;
       CREATE TABLE kg.nodes (id TEXT PRIMARY KEY, type TEXT NOT NULL, props JSONB NOT NULL);
       CREATE TABLE kg.edges (src TEXT NOT NULL, dst TEXT NOT NULL, type TEXT NOT NULL)`
    );
    await pool.query(sql("../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"));
    await pool.query(sql("db/concept-cross-schema.sql"));
    await pool.query(sql("db/concept-cross-schema.sql")); // 멱등
    for (const [unit, subject, name] of UNITS) {
      await pool.query("INSERT INTO kg.nodes (id, type, props) VALUES ($1, 'level', jsonb_build_object('name', $2::text, 'category', '대단원'))", [unit, name]);
      await pool.query("INSERT INTO kg.nodes (id, type, props) VALUES ($1, 'level', jsonb_build_object('name', $2::text)) ON CONFLICT DO NOTHING", [`S-${subject}`, subject]);
      await pool.query("INSERT INTO kg.edges (src, dst, type) VALUES ($1, $2, 'HAS_CHILD')", [`S-${subject}`, unit]);
    }
    for (const [id, unit] of CONCEPTS) {
      await pool.query("INSERT INTO kg.math_concepts (id, source_id, title, statement) VALUES ($1::int, $1::int, $2, $3)", [
        id, `<b>개념${id}</b>`, id === 2 ? `<p>${"가".repeat(2000)}</p>` : `<p>본문${id}</p>`,
      ]);
      await pool.query("INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by) VALUES ($1, $2, true, 't')", [id, unit]);
    }
    // 주 연결이 아니거나 비활성인 연결은 쓰지 않는다
    await pool.query("INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by) VALUES (5, 'L4-HCM1-01', false, 't')");
    await pool.query("INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, is_active, judged_by) VALUES (6, 'L4-HCM2-02', true, false, 't')");
  });
  beforeEach(() => pool.query("TRUNCATE kg.concept_prerequisites, kg.concept_prerequisite_reviews"));
  after(() => pool.end());

  test("loadCross: 앞 단원 개념은 단원 순, 본문은 태그를 빼고 자른다", async () => {
    const { priors, targets } = await cross.loadCross(pool, "L4-HCM2-01");
    assert.deepEqual(priors.map((c) => [c.id, c.unitId]), [[2, "L4-HCM1-01"], [1, "L4-HCM1-02"]]);
    assert.equal(priors[0].title, "개념2");
    assert.equal(priors[0].statement, "가".repeat(1500));
    assert.deepEqual(targets, [
      { id: 3, unitId: "L4-HCM2-01", title: "개념3", statement: "본문3" },
      { id: 4, unitId: "L4-HCM2-01", title: "개념4", statement: "본문4" },
    ]);
  });

  test("loadCross: 대상이 아니거나 개념이 없는 단원은 오류", async () => {
    await assert.rejects(cross.loadCross(pool, "L3-MID-01"), /대상 단원이 아닙니다: L3-MID-01/);
    await assert.rejects(cross.loadCross(pool, "L4-HCM2-02"), /개념이 없는 단원입니다: L4-HCM2-02/);
  });

  test("listCrossUnits: 개념과 앞 단원 개념이 있는 단원만 과목 순으로", async () => {
    assert.deepEqual(await cross.listCrossUnits(), [
      { unitId: "L4-HCM1-02", path: "고등 > 공통수학1 > 방정식", concepts: 1 },
      { unitId: "L4-HCM2-01", path: "고등 > 공통수학2 > 도형", concepts: 2 },
      { unitId: "L4-HALG-01", path: "고등 > 대수 > 지수와 로그", concepts: 1 },
    ]);
  });

  test("같은 판정을 두 번 저장해도 관계 1개, 대기 1개", async () => {
    const j = judgement([[1, 3]], [dispute(2, 4)]);
    const expected = { saved: 1, pending: 1, cyclesDropped: 0, redundant: 0, skippedRejected: 0 };
    assert.deepEqual(await save(j), expected);
    assert.deepEqual(await save(j), expected);
    assert.deepEqual(await edges(), ["1>3 concept-cross:agree"]);
    assert.deepEqual(await reviews(), ["2>4 pending"]);
    assert.deepEqual((await pool.query("SELECT gemini, claude FROM kg.concept_prerequisite_reviews")).rows, [{ gemini: true, claude: false }]);
  });

  test("다시 실행하면 그 대상의 합의 관계와 대기만 바뀐다", async () => {
    await save(judgement([[1, 3]], [dispute(2, 4)]));
    await link(1, 4, "concept-cross:jev");
    await link(3, 4, "concept-order:agree");
    await link(2, 3, "seed:concepts-essay");
    await link(1, 5, "concept-cross:agree"); // 다른 단원이 대상
    await pool.query("INSERT INTO kg.concept_prerequisite_reviews (src_concept_id, dst_concept_id, gemini, claude) VALUES (2, 5, true, false)");
    assert.deepEqual(await save(judgement()), { saved: 0, pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 0 });
    assert.deepEqual(await edges(), [
      "1>4 concept-cross:jev", "1>5 concept-cross:agree", "2>3 seed:concepts-essay", "3>4 concept-order:agree",
    ]);
    assert.deepEqual(await reviews(), ["2>5 pending"]);
  });

  test("이미 있는 관계에 합의해도 judged_by 를 바꾸지 않는다", async () => {
    await link(1, 3, "seed:concepts-essay");
    assert.deepEqual(await save(judgement([[1, 3]])), { saved: 0, pending: 0, cyclesDropped: 0, redundant: 1, skippedRejected: 0 });
    assert.deepEqual(await edges(), ["1>3 seed:concepts-essay"]);
  });

  test("순환을 만드는 관계는 저장하지 않고 센다", async () => {
    await link(3, 1, "seed:concepts-essay");
    assert.deepEqual(await save(judgement([[1, 3]], [dispute(1, 3)])), { saved: 0, pending: 0, cyclesDropped: 2, redundant: 0, skippedRejected: 0 });
    assert.deepEqual(await edges(), ["3>1 seed:concepts-essay"]);
    assert.deepEqual(await reviews(), []);
  });

  test("승인하면 concept-cross:jev 로 저장하고 다시 실행해도 남는다", async () => {
    await save(judgement([], [dispute(2, 4)]));
    assert.equal(await decide(2, 4, true), "approved");
    assert.deepEqual(await edges(), ["2>4 concept-cross:jev"]);
    assert.deepEqual(await reviews(), ["2>4 approved 검토자 @"]);
    assert.equal(await decide(2, 4, false), "not_found", "대기가 아닌 쌍은 다시 정하지 않는다");
    for (const j of [judgement([[2, 4]]), judgement([], [dispute(2, 4)])]) {
      assert.deepEqual(await save(j), { saved: 0, pending: 0, cyclesDropped: 0, redundant: 1, skippedRejected: 0 });
      assert.deepEqual(await edges(), ["2>4 concept-cross:jev"]);
      assert.deepEqual(await reviews(), ["2>4 approved 검토자 @"]);
    }
  });

  test("거절한 쌍은 다시 실행해도 대기와 관계에 나타나지 않는다", async () => {
    await save(judgement([], [dispute(2, 4)]));
    assert.equal(await decide(2, 4, false), "rejected");
    for (const j of [judgement([[2, 4]]), judgement([], [dispute(2, 4)])]) {
      assert.deepEqual(await save(j), { saved: 0, pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 1 });
      assert.deepEqual(await edges(), []);
      assert.deepEqual(await reviews(), ["2>4 rejected 검토자 @"]);
    }
  });

  test("승인 직전에 역방향 관계가 생기면 cycle, 대기 유지. 거절은 가능", async () => {
    await save(judgement([], [dispute(2, 4)]));
    await link(4, 2, "seed:concepts-essay");
    assert.equal(await decide(2, 4, true), "cycle");
    assert.deepEqual(await edges(), ["4>2 seed:concepts-essay"]);
    assert.deepEqual(await reviews(), ["2>4 pending"]);
    assert.equal(await decide(2, 4, false), "rejected");
  });

  test("승인 직전에 거치는 경로가 생기면 redundant, 대기 유지", async () => {
    await save(judgement([], [dispute(1, 4)]));
    await link(1, 3, "seed:concepts-essay");
    await link(3, 4, "concept-order:agree");
    assert.equal(await decide(1, 4, true), "redundant");
    assert.deepEqual(await edges(), ["1>3 seed:concepts-essay", "3>4 concept-order:agree"]);
    assert.deepEqual(await reviews(), ["1>4 pending"]);
  });

  test("없는 쌍은 not_found", async () => {
    assert.equal(await decide(1, 4, true), "not_found");
    assert.equal(await decide(1, 4, false), "not_found");
    assert.deepEqual(await edges(), []);
    assert.deepEqual(await reviews(), []);
  });

  test("listCrossReviews: 대기만 제목·단원 경로와 함께", async () => {
    await save(judgement([], [dispute(2, 4), dispute(1, 3)]));
    await decide(1, 3, false);
    assert.deepEqual(await cross.listCrossReviews(pool), [{
      src: 2, dst: 4, srcTitle: "개념2", dstTitle: "개념4",
      srcPath: "고등 > 공통수학1 > 다항식", dstPath: "고등 > 공통수학2 > 도형", gemini: true, claude: false,
    }]);
  });

  test("저장과 승인은 관계 표의 advisory lock 을 잡는다", async () => {
    await tx(async (c) => {
      await cross.saveCross(c, TARGETS, judgement([], [dispute(2, 4)]));
      assert.ok(await holdsLock(c));
    });
    await tx(async (c) => {
      await cross.decideCrossReview(c, { src: 2, dst: 4, approve: true, actor: "검토자" });
      assert.ok(await holdsLock(c));
    });
  });
});
