// 실제 Postgres 로 단원 안 개념 순서의 계산과 맞바꾸기를 확인한다.
// 사용: ORDER_TEST_PG_URL=postgres://postgres@127.0.0.1:5432/order_test npm run test:concept-unit-order   (없으면 건너뜀)
// kg 스키마를 지우고 다시 만들므로 로컬의 *_test DB 만 받는다.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, beforeEach, describe, test } from "node:test";
import type { Pool } from "pg";

const url = process.env.ORDER_TEST_PG_URL;
if (url) {
  const u = new URL(url);
  if (!["127.0.0.1", "localhost"].includes(u.hostname) || !u.pathname.endsWith("_test") || u.search)
    throw new Error("ORDER_TEST_PG_URL 은 로컬의 *_test DB 여야 합니다.");
}
const sql = (rel: string) => fs.readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8");
const UNIT = "L4-HCM1-01";
const OTHER = "L4-HCM1-02";

describe("conceptUnitOrder (Postgres)", { skip: url ? false : "ORDER_TEST_PG_URL 없음" }, () => {
  let pool: Pool;
  let mod: typeof import("./conceptUnitOrder.ts");
  const list = [1, 2, 3, 4].map((id) => ({ id }));
  const order = async () => (await mod.orderUnitConcepts(UNIT, list)).map((c) => c.id);
  const swap = (conceptId: number, upperId: number) =>
    mod.swapConceptWithUpper({ unitId: UNIT, track: "high", conceptId, upperId, actor: "시험" });
  const rows = async () => (await pool.query("SELECT count(*)::int AS n FROM kg.concept_unit_orders")).rows[0].n;
  const status = (code: number) => (e: unknown) => e instanceof mod.ConceptOrderError && e.status === code;

  before(async () => {
    // 서버 모듈은 import 때 DATABASE_URL 로 Pool 을 만들므로 먼저 바꾼다
    process.env.DATABASE_URL = url;
    mod = await import("./conceptUnitOrder.ts");
    ({ pool } = await import("./l2oPool.ts"));
    await pool.query("DROP SCHEMA IF EXISTS kg CASCADE");
    await pool.query(sql("db/schema.sql"));
    await pool.query(sql("../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"));
    await pool.query("ALTER TABLE kg.nodes DISABLE TRIGGER USER");
    // 앱이 접속할 때 db/schema.sql 을 다시 적용하므로 노드 필드 규칙은 지켜서 넣는다
    for (const id of [UNIT, OTHER])
      await pool.query(
        `INSERT INTO kg.nodes (id, type, book, props) VALUES ($1, 'level', 'level', '{"level": 4, "order": 1, "name": "단원", "category": "대단원"}')`,
        [id]
      );
    for (const [id, unit] of [[1, UNIT], [2, UNIT], [3, UNIT], [4, UNIT], [5, OTHER]]) {
      await pool.query("INSERT INTO kg.math_concepts (id, source_id, title, statement) VALUES ($1::bigint, $1::bigint, '개념', '본문')", [id]);
      await pool.query("INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by) VALUES ($1, $2, true, 't')", [id, unit]);
    }
    // 4 → 1 선수관계: 기본 순서는 2, 3, 4, 1
    await pool.query("INSERT INTO kg.concept_prerequisites (src_concept_id, dst_concept_id, judged_by) VALUES (4, 1, 't')");
  });
  beforeEach(() => pool.query("DELETE FROM kg.concept_unit_orders"));
  after(() => pool.end());

  test("바꾸기 전에는 선수관계 순서", async () => {
    assert.deepEqual(await order(), [2, 3, 4, 1]);
  });

  test("바꾼 순서는 유지되고 선수관계 표는 그대로다", async () => {
    assert.deepEqual(await swap(1, 4), [2, 3, 1, 4]);
    assert.deepEqual(await order(), [2, 3, 1, 4]);
    assert.deepEqual(await swap(1, 3), [2, 1, 3, 4]);
    assert.deepEqual(await order(), [2, 1, 3, 4]);
    const { rows: edges } = await pool.query("SELECT src_concept_id::int AS s, dst_concept_id::int AS d FROM kg.concept_prerequisites");
    assert.deepEqual(edges, [{ s: 4, d: 1 }]);
  });

  test("원래 순서로 되돌리면 저장한 순서를 지운다", async () => {
    await swap(1, 4);
    assert.equal(await rows(), 1);
    assert.deepEqual(await swap(4, 1), [2, 3, 4, 1]);
    assert.equal(await rows(), 0);
  });

  test("다른 단원의 개념은 400, 이미 위에 있으면 409", async () => {
    await assert.rejects(swap(1, 5), status(400));
    await assert.rejects(swap(5, 1), status(400));
    await assert.rejects(swap(4, 1), status(409));
    assert.equal(await rows(), 0);
  });

  test("같은 버튼을 동시에 눌러도 한 번만 바뀐다", async () => {
    const done = await Promise.allSettled([swap(1, 4), swap(1, 4)]);
    assert.deepEqual(done.map((r) => r.status).sort(), ["fulfilled", "rejected"]);
    assert.deepEqual(await order(), [2, 3, 1, 4]);
  });

  test("순서 정보를 읽지 못해도 목록은 돌려준다", async () => {
    const broken = { query: async () => { throw new Error("db down"); } } as unknown as Pool;
    assert.deepEqual(await mod.orderUnitConcepts(UNIT, list, broken), list);
  });
});
