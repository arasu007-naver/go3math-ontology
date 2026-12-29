// 실제 Postgres 로 단원 간 선수관계의 읽기·저장·승인을 확인한다.
// 사용: CROSS_TEST_PG_URL=postgres://postgres@127.0.0.1:5432/cross_test npm run test:concept-cross   (없으면 건너뜀)
// kg 스키마를 지우고 다시 만들므로 로컬의 *_test DB 만 받는다. 모델은 부르지 않는다.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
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
  let importer: typeof import("../../../scripts/concept-cross-import-scores.ts");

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
  const undo = async (src: number, dst: number) => (await tx((c) => cross.undoCrossReview(c, { src, dst }))).status;
  const listed = async () => {
    const { reviews, hidden } = await cross.listCrossReviews(pool);
    return { shown: reviews.map((r) => `${r.src}>${r.dst}`), hidden };
  };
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
    importer = await import("../../../scripts/concept-cross-import-scores.ts");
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

  test("판정 저장: 관계 표는 그대로 두고 합의와 검토 쌍을 모두 대기로. 두 번 실행해도 같다", async () => {
    await link(3, 4, "concept-order:agree");
    const j = judgement([[1, 3]], [dispute(2, 4)]);
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(await save(j), { pending: 2, cyclesDropped: 0, redundant: 0, skippedRejected: 0 });
      assert.deepEqual(await edges(), ["3>4 concept-order:agree"]);
      assert.deepEqual(await reviews(), ["1>3 pending", "2>4 pending"]);
    }
    assert.deepEqual((await pool.query("SELECT gemini, claude FROM kg.concept_prerequisite_reviews ORDER BY src_concept_id")).rows, [
      { gemini: true, claude: true }, { gemini: true, claude: false },
    ]);
  });

  test("다시 실행하면 그 대상의 대기만 바뀌고 관계는 모두 남는다", async () => {
    await save(judgement([[1, 3]], [dispute(2, 4)]));
    await link(1, 4, "concept-cross:jev");
    await link(2, 3, "seed:concepts-essay");
    await link(1, 5, "concept-cross:agree");
    await pool.query("INSERT INTO kg.concept_prerequisite_reviews (src_concept_id, dst_concept_id, gemini, claude) VALUES (2, 5, true, false)");
    assert.deepEqual(await save(judgement()), { pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 0 });
    assert.deepEqual(await edges(), ["1>4 concept-cross:jev", "1>5 concept-cross:agree", "2>3 seed:concepts-essay"]);
    assert.deepEqual(await reviews(), ["2>5 pending"]);
  });

  test("저장된 관계와 순환·중복인 쌍은 대기에 넣지 않고 센다", async () => {
    await link(3, 1, "seed:concepts-essay");
    await link(2, 3, "seed:concepts-essay");
    await link(3, 4, "concept-order:agree");
    // 1>3 순환, 2>3 이미 있음, 2>4 는 3 을 거쳐 이어짐
    assert.deepEqual(await save(judgement([[1, 3], [2, 3]], [dispute(2, 4)])), { pending: 0, cyclesDropped: 1, redundant: 2, skippedRejected: 0 });
    assert.deepEqual(await edges(), ["2>3 seed:concepts-essay", "3>1 seed:concepts-essay", "3>4 concept-order:agree"]);
    assert.deepEqual(await reviews(), []);
  });

  test("다른 대기 쌍을 거쳐 이어지는 쌍도 대기에는 넣는다", async () => {
    await link(3, 4, "concept-order:agree");
    assert.equal((await save(judgement([[1, 3], [1, 4]]))).pending, 2);
    assert.deepEqual(await reviews(), ["1>3 pending", "1>4 pending"]);
  });

  test("승인하면 합의는 agree, 갈린 쌍은 jev 로 저장하고, 다시 실행해 합의가 사라져도 남는다", async () => {
    await save(judgement([[1, 3]], [dispute(2, 4)]));
    assert.equal(await decide(1, 3, true), "approved");
    assert.equal(await decide(2, 4, true), "approved");
    const saved = ["1>3 concept-cross:agree", "2>4 concept-cross:jev"];
    const decided = ["1>3 approved 검토자 @", "2>4 approved 검토자 @"];
    assert.deepEqual(await edges(), saved);
    assert.deepEqual(await reviews(), decided);
    assert.equal(await decide(2, 4, false), "not_found", "대기가 아닌 쌍은 다시 정하지 않는다");
    for (const [j, redundant] of [[judgement([[1, 3], [2, 4]]), 2], [judgement([], [dispute(1, 3)]), 1], [judgement(), 0]] as const) {
      assert.deepEqual(await save(j), { pending: 0, cyclesDropped: 0, redundant, skippedRejected: 0 });
      assert.deepEqual(await edges(), saved);
      assert.deepEqual(await reviews(), decided);
    }
  });

  test("승인한 행이 있는데 관계가 지워졌어도 다시 실행하면 오류 없이 승인으로 남는다", async () => {
    await save(judgement([[1, 3]]));
    await decide(1, 3, true);
    await pool.query("DELETE FROM kg.concept_prerequisites");
    assert.deepEqual(await save(judgement([[1, 3]])), { pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 0 });
    assert.deepEqual(await reviews(), ["1>3 approved 검토자 @"]);
  });

  test("거절한 쌍은 다시 실행해도 대기와 관계에 나타나지 않는다", async () => {
    await save(judgement([], [dispute(2, 4)]));
    assert.equal(await decide(2, 4, false), "rejected");
    for (const j of [judgement([[2, 4]]), judgement([], [dispute(2, 4)])]) {
      assert.deepEqual(await save(j), { pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 1 });
      assert.deepEqual(await edges(), []);
      assert.deepEqual(await reviews(), ["2>4 rejected 검토자 @"]);
    }
  });

  test("승인 되돌리기: 관계를 지우고 다시 대기로", async () => {
    await save(judgement([[1, 3]], [dispute(2, 4)]));
    await decide(1, 3, true);
    await decide(2, 4, true);
    assert.equal(await undo(1, 3), "undone");
    assert.deepEqual(await edges(), ["2>4 concept-cross:jev"], "그 쌍의 관계만 지운다");
    assert.deepEqual(await reviews(), ["1>3 pending", "2>4 approved 검토자 @"]);
    assert.equal(await undo(2, 4), "undone");
    assert.deepEqual(await edges(), []);
    assert.equal(await decide(1, 3, true), "approved", "다시 정할 수 있다");
  });

  test("승인 되돌리기: concept-cross 가 아닌 관계는 지우지 않는다", async () => {
    await save(judgement([[1, 3]]));
    await decide(1, 3, true);
    await pool.query("UPDATE kg.concept_prerequisites SET judged_by = 'seed:concepts-essay'");
    assert.equal(await undo(1, 3), "undone");
    assert.deepEqual(await edges(), ["1>3 seed:concepts-essay"]);
    assert.deepEqual(await reviews(), ["1>3 pending"]);
    assert.deepEqual(await listed(), { shown: [], hidden: 1 });
  });

  test("거절 되돌리기: 다시 대기로. 대기이거나 없는 쌍은 not_found", async () => {
    await save(judgement([[1, 3]]));
    assert.equal(await undo(1, 3), "not_found");
    assert.equal(await undo(1, 4), "not_found");
    await decide(1, 3, false);
    assert.equal(await undo(1, 3), "undone");
    assert.deepEqual(await reviews(), ["1>3 pending"]);
    assert.deepEqual(await listed(), { shown: ["1>3"], hidden: 0 });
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

  test("listCrossReviews: 대기만 제목·단원과 함께", async () => {
    await save(judgement([], [dispute(2, 4), dispute(1, 3)]));
    await decide(1, 3, false);
    assert.deepEqual(await cross.listCrossReviews(pool), {
      reviews: [{
        src: 2, dst: 4, srcTitle: "개념2", dstTitle: "개념4", srcUnit: "L4-HCM1-01", dstUnit: "L4-HCM2-01",
        srcPath: "고등 > 공통수학1 > 다항식", dstPath: "고등 > 공통수학2 > 도형", gemini: true, claude: false,
      }],
      hidden: 0,
    });
  });

  test("listCrossReviews: 대상 단원·대상 개념·앞 단원·앞 개념 순", async () => {
    // 단원 id 의 글자순이면 대수(HALG)가 공통수학2 보다 앞선다. 개념 1 은 개념 2 보다 뒤 단원이다.
    await save(judgement([[2, 5]], [dispute(1, 5)]), [5]);
    await save(judgement([[1, 3]], [dispute(1, 4), dispute(2, 4), dispute(2, 3)]));
    assert.deepEqual(await listed(), { shown: ["2>3", "1>3", "2>4", "1>4", "2>5", "1>5"], hidden: 0 });
  });

  test("listCrossReviews: 다른 대기 쌍을 거쳐 이어지는 쌍은 가리고, 앞 쌍을 거절하면 다시 보인다", async () => {
    await link(3, 4, "concept-order:agree");
    await save(judgement([[1, 3], [1, 4]]));
    assert.deepEqual(await listed(), { shown: ["1>3"], hidden: 1 });
    await decide(1, 3, false);
    assert.deepEqual(await listed(), { shown: ["1>4"], hidden: 0 });
    await undo(1, 3);
    await decide(1, 3, true);
    assert.deepEqual(await listed(), { shown: [], hidden: 1 });
  });

  test("저장·승인·되돌리기는 관계 표의 advisory lock 을 잡는다", async () => {
    await tx(async (c) => {
      await cross.saveCross(c, TARGETS, judgement([], [dispute(2, 4)]));
      assert.ok(await holdsLock(c));
    });
    await tx(async (c) => {
      await cross.decideCrossReview(c, { src: 2, dst: 4, approve: true, actor: "검토자" });
      assert.ok(await holdsLock(c));
    });
    await tx(async (c) => {
      await cross.undoCrossReview(c, { src: 2, dst: 4 });
      assert.ok(await holdsLock(c));
    });
  });

  describe("요청 처리", () => {
    let api: typeof import("./conceptCrossHandlers.ts");
    let refreshed = 0;
    const refresh = async () => {
      refreshed++;
      // COMMIT 뒤여야 다른 연결에서 결정이 보인다
      seen = await reviews();
    };
    let seen: string[] = [];
    before(async () => {
      api = await import("./conceptCrossHandlers.ts");
    });
    beforeEach(() => {
      refreshed = 0;
      seen = [];
    });
    const read = async (res: Response) => [res.status, await res.json()];
    const post = async (src: number, dst: number, approve: boolean) => read(await api.handleDecide({ src, dst, approve }, "u-1", refresh));

    test("승인과 되돌리기는 COMMIT 뒤에 캐시를 무효화하고, 거절은 하지 않는다", async () => {
      await save(judgement([[1, 3]], [dispute(2, 4)]));
      assert.deepEqual(await post(2, 4, false), [200, { status: "rejected" }]);
      assert.equal(refreshed, 0);
      assert.deepEqual(await post(1, 3, true), [200, { status: "approved" }]);
      assert.equal(refreshed, 1);
      assert.deepEqual(seen, ["1>3 approved u-1 @", "2>4 rejected u-1 @"]);
      assert.deepEqual(await read(await api.handleUndo({ src: 1, dst: 3 }, refresh)), [200, { status: "undone" }]);
      assert.equal(refreshed, 2);
      assert.deepEqual(seen, ["1>3 pending", "2>4 rejected u-1 @"]);
      assert.deepEqual(await edges(), []);
    });

    test("관계가 지워지지 않은 되돌리기는 캐시를 그대로 둔다", async () => {
      await save(judgement([[1, 3]], [dispute(2, 4)]));
      await post(2, 4, false);
      await post(1, 3, true);
      await pool.query("UPDATE kg.concept_prerequisites SET judged_by = 'seed:concepts-essay'");
      refreshed = 0;
      for (const [src, dst] of [[2, 4], [1, 3]]) {
        assert.deepEqual(await read(await api.handleUndo({ src, dst }, refresh)), [200, { status: "undone" }]);
      }
      assert.equal(refreshed, 0);
      assert.deepEqual(await reviews(), ["1>3 pending", "2>4 pending"]);
    });

    test("순환·중복은 409, 없는 쌍은 404. 캐시는 그대로", async () => {
      await save(judgement([], [dispute(1, 3), dispute(2, 4)]));
      await link(3, 1, "seed:concepts-essay");
      await link(2, 3, "seed:concepts-essay");
      await link(3, 4, "concept-order:agree");
      assert.deepEqual(await post(1, 3, true), [409, { status: "cycle", error: "순환이 생겨 저장하지 않았습니다." }]);
      assert.deepEqual(await post(2, 4, true), [409, { status: "redundant", error: "이미 다른 개념을 거쳐 이어져 있어 저장하지 않았습니다." }]);
      const [status, body] = await post(1, 4, true);
      assert.deepEqual([status, body.status], [404, "not_found"]);
      assert.equal((await api.handleUndo({ src: 1, dst: 3 }, refresh)).status, 404);
      assert.equal(refreshed, 0);
      assert.deepEqual(await reviews(), ["1>3 pending", "2>4 pending"]);
    });

    test("캐시 무효화가 실패해도 결정은 성공으로 답한다", async (t) => {
      t.mock.method(console, "warn", () => {});
      await save(judgement([[1, 3]]));
      const broken = async () => { throw new Error("redis"); };
      assert.deepEqual(await read(await api.handleDecide({ src: 1, dst: 3, approve: true }, "u-1", broken)), [200, { status: "approved" }]);
      assert.deepEqual(await edges(), ["1>3 concept-cross:agree"]);
      assert.deepEqual(await read(await api.handleUndo({ src: 1, dst: 3 }, broken)), [200, { status: "undone" }]);
    });

    test("저장 도중 오류가 나면 모두 되돌리고 500", async () => {
      await save(judgement([[1, 3]]));
      // 관계를 넣은 뒤 결정을 적다가 실패한다
      const [status, body] = await read(await api.handleDecide({ src: 1, dst: 3, approve: true }, "\0", refresh));
      assert.equal(status, 500);
      assert.ok(body.error);
      assert.equal(refreshed, 0);
      assert.deepEqual(await edges(), []);
      assert.deepEqual(await reviews(), ["1>3 pending"]);
    });

    test("목록과 단원", async () => {
      await save(judgement([[1, 3]]));
      const [status, body] = await read(await api.handleReviews());
      assert.deepEqual([status, body.reviews.length, body.hidden], [200, 1, 0]);
      assert.deepEqual(await read(await api.handleUnits()), [200, { units: await cross.listCrossUnits() }]);
    });
  });

  test("개념 정렬 저장은 관계 표를 건드리기 전에 같은 advisory lock 을 기다린다", async () => {
    const env = { GEMINI_API_KEY: "test", ANTHROPIC_API_KEY: "test" };
    const before = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
    const realFetch = globalThis.fetch;
    Object.assign(process.env, env);
    // 모델 대신 답한다. 밖으로 나가는 요청은 없다.
    globalThis.fetch = async (input) => {
      const { hostname } = new URL(input instanceof Request ? input.url : String(input));
      const text = '{"edges":[{"before":1,"after":2}]}';
      if (hostname === "generativelanguage.googleapis.com") return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
      if (hostname === "api.anthropic.com") return Response.json({ type: "message", role: "assistant", content: [{ type: "text", text }] });
      throw new Error(`예상에 없는 요청: ${hostname}`);
    };
    const holder = await pool.connect();
    try {
      const { lockPrerequisites, orderUnit } = await import("./conceptOrder.ts");
      await holder.query("BEGIN");
      await lockPrerequisites(holder);
      const running = orderUnit("L4-HCM2-01");
      running.catch(() => {}); // 아래에서 기다리다 실패해도 처리되지 않은 거부로 남지 않게
      let waiting: { pid: number; touched: boolean }[] = [];
      for (let i = 0; i < 200 && !waiting.length; i++) {
        await new Promise((r) => setTimeout(r, 10));
        waiting = (await pool.query(
          `SELECT w.pid, EXISTS (SELECT 1 FROM pg_locks t WHERE t.pid = w.pid AND t.relation = 'kg.concept_prerequisites'::regclass) AS touched
             FROM pg_locks w WHERE w.locktype = 'advisory' AND NOT w.granted
              AND w.objid = (hashtext('kg.concept_prerequisites')::bigint & 4294967295)::oid`
        )).rows;
      }
      await holder.query("COMMIT");
      const result = await running;
      assert.deepEqual(waiting.map((w) => w.touched), [false]);
      assert.equal(result.saved, 1);
      assert.deepEqual(await edges(), ["3>4 concept-order:agree"]);
    } finally {
      await holder.query("ROLLBACK").catch(() => {});
      holder.release();
      globalThis.fetch = realFetch;
      for (const [k, v] of Object.entries(before)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  });

  // 쓰기 전에 어느 DB 인지 알린다. 사용자와 비밀번호는 보이지 않는다.
  const target = () => `대상 DB: ${new URL(url!).hostname}:${new URL(url!).port}/${new URL(url!).pathname.slice(1)}`;

  test("검토 표 적용 스크립트는 쓰기 전에 대상 DB 를 알린다", async () => {
    const secret = new URL(url!);
    secret.password = "not-to-be-printed";
    const script = new URL("../../../scripts/db-setup-concept-cross.mjs", import.meta.url).pathname;
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [script], { env: { PATH: process.env.PATH, NODE_ENV: "test", DATABASE_URL: secret.href } });
    assert.deepEqual(stdout.trim().split("\n"), [target(), "concept-cross 스키마 적용 완료."]);
    assert.doesNotMatch(stdout + stderr, /not-to-be-printed|postgres/);
  });

  describe("점수 가져오기", () => {
    // 2>5 는 2>3, 3>5 를 승인하면 이미 이어진다. 1>4 는 채점하지 않았다.
    const FILES = [
      judgement([[2, 3]], [dispute(1, 4)]),
      { ...judgement([[3, 5], [2, 5]], [dispute(1, 5)]), unitId: "L4-HALG-01" },
    ];
    const SCORES = "2>3 O\n3>5 O\n2>5 O\n1>5 X 관련만 있음\n";
    const dirs: string[] = [];
    const folder = (scores = SCORES, files = FILES) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "concept-cross-import-"));
      dirs.push(dir);
      for (const j of files) {
        fs.writeFileSync(path.join(dir, `judgement-${j.unitId}.json`), JSON.stringify({ unitId: j.unitId, criteria: "c", judgement: j, usage: [], jevCalls: 0 }));
      }
      fs.writeFileSync(path.join(dir, "scores.txt"), scores);
      return dir;
    };
    const run = (dir: string, dryRun = false) => importer.runImport({ dir, actor: "채점자", dryRun });
    const state = async () => ({ edges: await edges(), reviews: await reviews() });
    const untouched = { edges: [], reviews: [] };
    after(() => dirs.forEach((dir) => fs.rmSync(dir, { recursive: true })));

    test("O 는 저장, X 는 거절, 이미 이어진 O 는 대기. 두 번 실행해도 같다", async () => {
      const dir = folder();
      const first = await run(dir);
      assert.deepEqual(first, {
        units: [
          { unitId: "L4-HCM2-01", saved: { pending: 2, cyclesDropped: 0, redundant: 0, skippedRejected: 0 } },
          { unitId: "L4-HALG-01", saved: { pending: 3, cyclesDropped: 0, redundant: 0, skippedRejected: 0 } },
        ],
        approved: 2, rejected: 1, redundant: [[2, 5]], already: 0, visible: 1, hidden: 1,
      });
      const expected = {
        edges: ["2>3 concept-cross:agree", "3>5 concept-cross:agree"],
        reviews: ["1>4 pending", "1>5 rejected 채점자 @", "2>3 approved 채점자 @", "2>5 pending", "3>5 approved 채점자 @"],
      };
      assert.deepEqual(await state(), expected);
      assert.deepEqual(await run(dir), {
        units: [{ unitId: "L4-HCM2-01", saved: null }, { unitId: "L4-HALG-01", saved: null }],
        approved: 0, rejected: 0, redundant: [[2, 5]], already: 3, visible: 1, hidden: 1,
      });
      assert.deepEqual(await state(), expected);
    });

    test("다른 O 나 저장된 관계로 이어지는 O 는 채점 순서와 상관없이 대기에 남는다", async () => {
      const expected = {
        edges: ["2>3 concept-cross:agree", "3>5 concept-cross:agree"],
        reviews: ["1>4 pending", "1>5 pending", "2>3 approved 채점자 @", "2>5 pending", "3>5 approved 채점자 @"],
      };
      for (const scores of ["2>5 O\n2>3 O\n3>5 O\n", "2>3 O\n2>5 O\n3>5 O\n", "3>5 O\n2>3 O\n2>5 O\n"]) {
        await pool.query("TRUNCATE kg.concept_prerequisites, kg.concept_prerequisite_reviews");
        const dir = folder(scores);
        for (const already of [0, 2]) {
          const r = await run(dir);
          assert.deepEqual([r.approved, r.redundant, r.already], [2 - already, [[2, 5]], already]);
          assert.deepEqual(await state(), expected);
        }
      }
    });

    test("O 하나와 저장된 관계를 거쳐 이어지는 O 도 나중에 승인한다", async () => {
      await link(3, 4, "concept-order:agree");
      const r = await run(folder("2>4 O\n2>3 O\n", [judgement([[2, 4], [2, 3]])]));
      assert.deepEqual([r.approved, r.redundant], [1, [[2, 4]]]);
      assert.deepEqual(await edges(), ["2>3 concept-cross:agree", "3>4 concept-order:agree"]);
    });

    test("쓰기 전에 대상 DB 를 알린다. --dry-run 도 같다", async (t) => {
      const log = t.mock.method(console, "log", () => {});
      for (const dryRun of [true, false]) {
        log.mock.resetCalls();
        await assert.rejects(run(folder("5>3 O\n", [judgement([[5, 3]])]), dryRun), /5>3/);
        assert.deepEqual(log.mock.calls.map((c) => c.arguments), [[target()]], "저장에 실패해도 먼저 나온다");
      }
    });

    test("--dry-run 은 같은 수를 세고 아무것도 남기지 않는다", async () => {
      const r = await run(folder(), true);
      assert.deepEqual([r.approved, r.rejected, r.redundant.length, r.visible, r.hidden], [2, 1, 1, 1, 1]);
      assert.deepEqual(await state(), untouched);
    });

    test("이미 다르게 정한 쌍이 있으면 모두 되돌린다", async () => {
      await save(judgement([[2, 3]]));
      await decide(2, 3, false);
      await assert.rejects(run(folder()), /2>3.*거절/);
      assert.deepEqual(await state(), { edges: [], reviews: ["2>3 rejected 검토자 @"] });
      await undo(2, 3);
      await decide(2, 3, true);
      await assert.rejects(run(folder("3>5 O\n2>3 X\n")), /2>3.*승인/);
      assert.deepEqual(await state(), { edges: ["2>3 concept-cross:agree"], reviews: ["2>3 approved 검토자 @"] });
    });

    test("순환이거나 대기에 없는 쌍이 있으면 쌍을 알리고 모두 되돌린다", async () => {
      await link(5, 3, "seed:concepts-essay"); // 저장할 때 이미 순환이라 대기에 들어가지 않는다
      await assert.rejects(run(folder()), /3>5/);
      assert.deepEqual(await state(), { edges: ["5>3 seed:concepts-essay"], reviews: [] });
      await pool.query("TRUNCATE kg.concept_prerequisites");
      await save(judgement([[2, 3]], [dispute(1, 4)]));
      await save(FILES[1], [5]);
      await link(5, 3, "seed:concepts-essay"); // 대기에 들어간 뒤 순환이 됨
      const before = await state();
      await assert.rejects(run(folder()), /3>5.*순환/);
      assert.deepEqual(await state(), before);
    });

    test("판정 파일에 없는 채점이나 지금 단원과 맞지 않는 개념이 있으면 멈춘다", async () => {
      await assert.rejects(run(folder(`${SCORES}2>4 O\n`)), /판정 파일에 없는 쌍.*2>4/);
      await assert.rejects(run(folder("5>3 O\n", [judgement([[5, 3]])])), /5>3/);
      assert.deepEqual(await state(), untouched);
    });

    test("파일과 채점 형식이 잘못되면 멈춘다", async () => {
      await assert.rejects(run(folder("2>3 0\n")), /1번째 줄/);
      await assert.rejects(run(folder("2>3 O\n\n2>3 X\n")), /3번째 줄.*2>3/);
      await assert.rejects(run(folder("\n")), /채점한 쌍이 없습니다/);
      await assert.rejects(run(folder(SCORES, [])), /판정 파일이 없습니다/);
      const dir = folder();
      fs.renameSync(path.join(dir, "judgement-L4-HALG-01.json"), path.join(dir, "judgement-L4-HPS-01.json"));
      await assert.rejects(run(dir), /단원이 다릅니다/);
    });

    test("인자: --dir, --actor 와 --dry-run·--apply 중 하나", () => {
      const args = ["--dir", "d", "--actor", "a"];
      assert.deepEqual(importer.parseImportArgs([...args, "--dry-run"]), { dir: "d", actor: "a", dryRun: true });
      assert.deepEqual(importer.parseImportArgs([...args, "--apply"]), { dir: "d", actor: "a", dryRun: false });
      for (const bad of [args, [...args, "--dry-run", "--apply"], ["--dir", "d", "--apply"], ["--actor", "a", "--apply"], ["--dir", "--actor", "a", "--apply"], [...args, "--apply", "--x"]]) {
        assert.throws(() => importer.parseImportArgs(bad), /사용법/);
      }
    });

    test("가져오기는 관계 표의 advisory lock 을 잡는다", async () => {
      const input = importer.readImport(folder());
      await tx(async (c) => {
        await importer.importScores(c, input, "채점자");
        assert.ok(await holdsLock(c));
      });
    });
  });
});
