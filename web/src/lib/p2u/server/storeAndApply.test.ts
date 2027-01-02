import test from "node:test";
import assert from "node:assert/strict";
import { OUT_OF_CURRICULUM } from "../types.ts";
import { upsertPendingReview } from "./store.ts";
import { executeApprovedApply } from "./applyExec.ts";

test("upsertPendingReview: 이미 결정된(approved/rejected/applied) 행은 덮어쓰지 않고 kept_decided 반환", async () => {
  const queries: string[] = [];
  const fakeDb = {
    async query(sql: string) {
      queries.push(sql);
      return { rows: [], rowCount: 0 };
    },
  };
  const result = await upsertPendingReview(fakeDb, {
    problemId: 15796,
    currentUnitIds: ["L4-HCM2-02"],
    proposedUnitId: "L4-HCM2-01",
    curriculumFit: "standard",
    outReason: null,
    confidence: 0.92,
    geminiUnitId: "L4-HCM2-01",
    claudeUnitId: "L4-HCM2-01",
    judgedBy: "agree",
    reason: "집합 연산 증명",
    reviewBucket: "auto_ready",
  });
  assert.equal(result, "kept_decided");
  assert.match(queries[0], /WHERE\s+kg\.unit_routing_reviews\.status\s*=\s*'pending'/i);
});

test("executeApprovedApply: 이동 문항은 비활성화 후 INSERT, suhak-dokbon-v1 개념 엣지 해제, 캐시 무효화 및 work_log 호출", async () => {
  const logSql: string[] = [];
  let cacheInvalidated = 0;
  let workLogs = 0;
  const fakeClient = {
    async query(sql: string) {
      logSql.push(sql.trim());
      if (sql.includes("FROM kg.unit_routing_reviews")) {
        return {
          rows: [
            {
              problem_id: 15796,
              proposed_unit_id: "L4-HCM2-01",
              override_unit_id: null,
              curriculum_fit: "standard",
              judged_by: "agree",
              reason: "집합",
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM kg.nodes")) {
        return { rows: [{ id: "L4-HCM2-01" }, { id: "L4-HCM2-02" }], rowCount: 2 };
      }
      if (sql.includes("FROM kg.problems")) {
        return { rows: [{ id: 15796, is_active: true, meta: {} }], rowCount: 1 };
      }
      if (sql.includes("FROM kg.problem_unit_edges")) {
        return { rows: [{ id: 501, problem_id: 15796, unit_id: "L4-HCM2-02", source: "suhak-dokbon-v1" }], rowCount: 1 };
      }
      if (sql.includes("FROM kg.problem_concept_edges")) {
        return { rows: [{ id: 601, problem_id: 15796, concept_id: 16, unit_id: "L4-HCM2-02", source: "suhak-dokbon-v1" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO kg.problem_unit_edges")) {
        return { rows: [{ id: 999 }], rowCount: 1 };
      }
      return { rows: [], rowCount: 1 };
    },
    release() {},
  };
  const fakePool = {
    async connect() {
      return fakeClient;
    },
  };

  const summary = await executeApprovedApply(fakePool, {
    actor: "tester",
    dryRun: false,
    invalidateCache: async () => {
      cacheInvalidated++;
    },
    writeLog: async () => {
      workLogs++;
    },
  });

  assert.equal(summary.moved, 1);
  assert.equal(summary.merged, 0);
  assert.equal(summary.outOfCurriculum, 0);
  assert.equal(cacheInvalidated, 1);
  assert.equal(workLogs, 1);

  const retireIdx = logSql.findIndex((s) => s.includes("UPDATE kg.problem_unit_edges"));
  const insertIdx = logSql.findIndex((s) => s.includes("INSERT INTO kg.problem_unit_edges"));
  const conceptRetireIdx = logSql.findIndex((s) => s.includes("UPDATE kg.problem_concept_edges"));
  assert.ok(retireIdx >= 0 && insertIdx > retireIdx, "단원 엣지 비활성화가 INSERT보다 먼저 실행되어야 함");
  assert.ok(conceptRetireIdx >= 0, "타 단원 suhak-dokbon-v1 개념 엣지가 비활성화되어야 함");
});

test("executeApprovedApply: OUT_OF_CURRICULUM 승인은 INSERT 없이 기존 L4-H* 단원 엣지와 개념 엣지만 비활성화", async () => {
  const logSql: string[] = [];
  const fakeClient = {
    async query(sql: string) {
      logSql.push(sql.trim());
      if (sql.includes("FROM kg.unit_routing_reviews")) {
        return {
          rows: [
            {
              problem_id: 17499,
              proposed_unit_id: OUT_OF_CURRICULUM,
              override_unit_id: null,
              curriculum_fit: "out_of_curriculum",
              judged_by: "agree",
              reason: "대학 집합론",
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM kg.nodes")) return { rows: [{ id: "L4-HCM2-01" }], rowCount: 1 };
      if (sql.includes("FROM kg.problems")) return { rows: [{ id: 17499, is_active: true, meta: {} }], rowCount: 1 };
      if (sql.includes("FROM kg.problem_unit_edges")) {
        return { rows: [{ id: 701, problem_id: 17499, unit_id: "L4-HCM2-01", source: "suhak-dokbon-v1" }], rowCount: 1 };
      }
      if (sql.includes("FROM kg.problem_concept_edges")) {
        return { rows: [{ id: 801, problem_id: 17499, concept_id: 98, unit_id: "L4-HCM2-01", source: "suhak-dokbon-v1" }], rowCount: 1 };
      }
      return { rows: [], rowCount: 1 };
    },
    release() {},
  };
  const summary = await executeApprovedApply(
    { async connect() { return fakeClient; } },
    { actor: "tester", dryRun: true, invalidateCache: async () => {}, writeLog: async () => {} }
  );
  assert.equal(summary.outOfCurriculum, 1);
  assert.equal(summary.moved, 0);
  assert.ok(!logSql.some((s) => s.includes("INSERT INTO kg.problem_unit_edges")));
  assert.ok(logSql.some((s) => s === "ROLLBACK"), "dryRun이면 ROLLBACK해야 함");
});

function makeOutPool(logSql: string[], logParams: unknown[][]) {
  const mk = (id: number) => ({
    problem_id: id,
    proposed_unit_id: OUT_OF_CURRICULUM,
    override_unit_id: null,
    curriculum_fit: "out_of_curriculum",
    judged_by: "agree",
    reason: "x",
  });
  const client = {
    async query(sql: string, params?: unknown[]) {
      logSql.push(sql.trim());
      logParams.push(params ?? []);
      if (sql.includes("FROM kg.unit_routing_reviews")) return { rows: [mk(1), mk(2)], rowCount: 2 };
      if (sql.includes("FROM kg.nodes")) return { rows: [{ id: "L4-HCM2-01" }], rowCount: 1 };
      if (sql.includes("FROM kg.problems")) {
        return { rows: [1, 2].map((id) => ({ id, is_active: true, meta: {} })), rowCount: 2 };
      }
      return { rows: [], rowCount: 1 };
    },
    release() {},
  };
  return { async connect() { return client; } };
}

const selectSql = (l: string[]) => l.find((s) => s.includes("FROM kg.unit_routing_reviews"))!;

test("executeApprovedApply: 과정 외 includePending은 approved+pending 반영 및 reviewed_* COALESCE", async () => {
  const sqls: string[] = [];
  const params: unknown[][] = [];
  const summary = await executeApprovedApply(makeOutPool(sqls, params), {
    subjectPrefix: OUT_OF_CURRICULUM,
    includePending: true,
    actor: "tester",
    invalidateCache: async () => {},
    writeLog: async () => {},
  });
  const sel = selectSql(sqls);
  assert.match(sel, /status IN \('approved','pending'\)/);
  assert.ok(!sel.includes("status = 'approved'"));
  assert.match(sel, /COALESCE\(override_unit_id, proposed_unit_id\) = 'OUT_OF_CURRICULUM'/);
  assert.equal(summary.targets, 2);
  assert.equal(summary.outOfCurriculum, 2);
  const i = sqls.findIndex((s) => s.includes("SET status = 'applied'"));
  assert.ok(i >= 0);
  assert.match(sqls[i], /reviewed_by = COALESCE\(reviewed_by,/);
  assert.match(sqls[i], /reviewed_at = COALESCE\(reviewed_at,/);
  assert.deepEqual(params[i], [[1, 2], "tester"]);
});

test("executeApprovedApply: includePending 없거나 다른 prefix면 status = 'approved'", async () => {
  for (const o of [
    { subjectPrefix: OUT_OF_CURRICULUM },
    { subjectPrefix: "L4-HCM2-", includePending: true },
  ]) {
    const sqls: string[] = [];
    await executeApprovedApply(makeOutPool(sqls, []), {
      ...o,
      actor: "t",
      dryRun: true,
      invalidateCache: async () => {},
      writeLog: async () => {},
    });
    assert.match(selectSql(sqls), /status = 'approved'/);
    assert.ok(!selectSql(sqls).includes("'pending'"));
  }
});

function makeHandEditedPool(logSql: string[], problemRows?: unknown[]) {
  const client = {
    async query(sql: string) {
      logSql.push(sql.trim());
      if (sql.includes("FROM kg.unit_routing_reviews")) {
        return {
          rows: [
            {
              problem_id: 15796,
              proposed_unit_id: "L4-HCM2-01",
              override_unit_id: null,
              curriculum_fit: "standard",
              judged_by: "agree",
              reason: "x",
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM kg.nodes")) return { rows: [{ id: "L4-HCM2-01" }, { id: "L4-HCM2-02" }], rowCount: 2 };
      if (sql.includes("FROM kg.problems")) { const rows = problemRows ?? [{ id: 15796, is_active: true, meta: { handEdited: true } }]; return { rows, rowCount: rows.length }; }
      if (sql.includes("FROM kg.problem_unit_edges")) {
        return { rows: [{ id: 501, problem_id: 15796, unit_id: "L4-HCM2-02", source: "unit-transfer" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO kg.problem_unit_edges")) return { rows: [{ id: 999 }], rowCount: 1 };
      return { rows: [], rowCount: 1 };
    },
    release() {},
  };
  return { async connect() { return client; } };
}

test("executeApprovedApply: handEdited 문제는 force:true면 반영, force 없으면 conflict 스킵", async () => {
  const opts = { actor: "tester", invalidateCache: async () => {}, writeLog: async () => {} };
  const sqls: string[] = [];
  const forced = await executeApprovedApply(makeHandEditedPool(sqls), { ...opts, force: true });
  assert.ok(!forced.skipped.conflict || forced.skipped.conflict.length === 0);
  assert.equal(forced.moved + forced.merged + forced.outOfCurriculum, 1);
  assert.ok(sqls.some((s) => /UPDATE kg\.unit_routing_reviews/.test(s) && /status = 'applied'/.test(s)));

  const plain = await executeApprovedApply(makeHandEditedPool([]), opts);
  assert.deepEqual(plain.skipped.conflict, [15796]);
});

test("executeApprovedApply: 비활성 문제는 force:true면 반영(is_active 불변), force 없으면 스킵", async () => {
  const opts = { actor: "tester", invalidateCache: async () => {}, writeLog: async () => {} };
  const inactive = [{ id: 15796, is_active: false, meta: {} }];
  const sqls: string[] = [];
  const forced = await executeApprovedApply(makeHandEditedPool(sqls, inactive), { ...opts, force: true });
  assert.ok(!forced.skipped.inactive || forced.skipped.inactive.length === 0);
  assert.equal(forced.moved + forced.merged + forced.outOfCurriculum, 1);
  assert.ok(sqls.some((s) => /UPDATE kg\.unit_routing_reviews/.test(s) && /status = 'applied'/.test(s)));
  assert.ok(!sqls.some((s) => /UPDATE kg\.problems/.test(s)));

  const psqls: string[] = [];
  const plain = await executeApprovedApply(makeHandEditedPool(psqls, inactive), opts);
  assert.deepEqual(plain.skipped.inactive, [15796]);
  assert.ok(!psqls.some((s) => /status = 'applied'/.test(s) && /UPDATE/.test(s)));
});

test("executeApprovedApply: kg.problems에 없는 문제는 force여도 inactive 스킵, 엣지 INSERT 없음", async () => {
  const opts = { actor: "tester", invalidateCache: async () => {}, writeLog: async () => {} };
  const sqls: string[] = [];
  const r = await executeApprovedApply(makeHandEditedPool(sqls, []), { ...opts, force: true });
  assert.deepEqual(r.skipped.inactive, [15796]);
  assert.ok(!sqls.some((s) => s.includes("INSERT INTO kg.problem_unit_edges")));
});
