import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GET as getReviews } from "./reviews/route.ts";
import { POST as postDecide } from "./reviews/decide/route.ts";
import { POST as postApply } from "./apply/route.ts";
import { POST as postRun } from "./run/route.ts";

const g = globalThis as { __testSession?: unknown };
afterEach(() => {
  delete g.__testSession;
});

const post = (url: string, body: unknown) =>
  new Request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("p2u API: 세션이 없으면 모두 401", async () => {
  assert.equal((await getReviews(new Request("http://localhost/api/p2u/reviews"))).status, 401);
  assert.equal((await postDecide(post("http://localhost/api/p2u/reviews/decide", { mode: "bulk_auto_ready" }))).status, 401);
  assert.equal((await postApply(post("http://localhost/api/p2u/apply", { dryRun: true }))).status, 401);
  assert.equal((await postRun(post("http://localhost/api/p2u/run", { unitId: "L4-HCM1-01" }))).status, 401);
});

for (const [name, body] of [
  ["잘못된 mode", { mode: "unknown" }],
  ["single problemId 누락", { mode: "single", status: "approved" }],
  ["single 잘못된 status", { mode: "single", problemId: 1, status: "applied" }],
  ["single problemId 음수", { mode: "single", problemId: -1, status: "approved" }],
] as [string, unknown][]) {
  test(`POST /api/p2u/reviews/decide 잘못된 본문(${name})은 400`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
    const res = await postDecide(post("http://localhost/api/p2u/reviews/decide", body));
    assert.equal(res.status, 400);
  });
}

test("POST /api/p2u/apply 잘못된 problemIds(음수)는 400", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
  const res = await postApply(post("http://localhost/api/p2u/apply", { problemIds: [-5] }));
  assert.equal(res.status, 400);
});

test("POST /api/p2u/run 빈 unitId는 400", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
  const res = await postRun(post("http://localhost/api/p2u/run", { unitId: "   " }));
  assert.equal(res.status, 400);
});

for (const body of [{ subjectPrefix: "L4-HCM2-", includePending: true }, { includePending: true }]) {
  test(`POST /api/p2u/apply includePending는 과정 외 외에는 400 (${JSON.stringify(body)})`, async () => {
    g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
    const res = await postApply(post("http://localhost/api/p2u/apply", body));
    assert.equal(res.status, 400);
    assert.match(((await res.json()) as { error: string }).error, /includePending/);
  });
}

test("POST /api/p2u/apply 과정 외 + includePending은 200 ok:true이고 상태 조건이 pending을 포함", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
  const { pool } = await import("@/lib/server/l2oPool");
  const original = pool.connect;
  const sqls: string[] = [];
  const client = {
    query: async (sql: string) => {
      sqls.push(sql);
      return { rows: [], rowCount: 0 };
    },
    release: () => {},
  };
  (pool as unknown as { connect: unknown }).connect = async () => client;
  try {
    const res = await postApply(
      post("http://localhost/api/p2u/apply", { subjectPrefix: "OUT_OF_CURRICULUM", includePending: true, dryRun: false })
    );
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as { ok: boolean }).ok, true);
    assert.ok(sqls.some((s) => /status IN \('approved',\s*'pending'\)/.test(s)));
  } finally {
    (pool as unknown as { connect: unknown }).connect = original;
  }
});

test("POST /api/p2u/apply force + includePending은 400이고 error에 force 포함", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
  const { pool } = await import("@/lib/server/l2oPool");
  const original = pool.connect;
  let called = 0;
  (pool as unknown as { connect: unknown }).connect = async () => {
    called++;
    throw new Error("should not be called");
  };
  try {
    const res = await postApply(
      post("http://localhost/api/p2u/apply", { subjectPrefix: "OUT_OF_CURRICULUM", includePending: true, force: true })
    );
    assert.equal(res.status, 400);
    assert.match(((await res.json()) as { error: string }).error, /force/);
    assert.equal(called, 0);
  } finally {
    (pool as unknown as { connect: unknown }).connect = original;
  }
});

test("POST /api/p2u/apply force:true는 200 ok:true", async () => {
  g.__testSession = { user: { id: "u1", email: "a@b.c", name: "tester" } };
  const { pool } = await import("@/lib/server/l2oPool");
  const original = pool.connect;
  const client = { query: async () => ({ rows: [], rowCount: 0 }), release: () => {} };
  (pool as unknown as { connect: unknown }).connect = async () => client;
  try {
    const res = await postApply(post("http://localhost/api/p2u/apply", { subjectPrefix: "ALL", dryRun: false, force: true }));
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as { ok: boolean }).ok, true);
  } finally {
    (pool as unknown as { connect: unknown }).connect = original;
  }
});
