import { test } from "node:test";
import assert from "node:assert/strict";
import { evictJobs, isSafeAssetKey, needsCostConfirm, prefixStorage } from "./md2cartoonJobs.ts";

test("prefixStorage: 모든 키에 md2cartoon/{jobId}/ 접두사", async () => {
  const keys: string[] = [];
  const inner = {
    put: async (k: string) => { keys.push(k); },
    get: async (k: string) => { keys.push(k); return null; },
    delete: async (k: string) => { keys.push(k); },
  };
  const s = prefixStorage(inner, "abc");
  await s.put("a.webp", new Uint8Array(), "image/webp");
  await s.get("b");
  await s.delete("c");
  assert.deepEqual(keys, ["md2cartoon/abc/a.webp", "md2cartoon/abc/b", "md2cartoon/abc/c"]);
});

test("evictJobs: 진행 중이 아닌 가장 오래된 것부터 제거", () => {
  const m = new Map<string, { jobId: string; running: boolean; createdAt: string }>();
  m.set("a", { jobId: "a", running: true, createdAt: "2026-01-01" });
  m.set("b", { jobId: "b", running: false, createdAt: "2026-01-02" });
  m.set("c", { jobId: "c", running: false, createdAt: "2026-01-03" });
  evictJobs(m, 2);
  assert.deepEqual([...m.keys()], ["a", "c"]);
  evictJobs(m, 0);
  assert.deepEqual([...m.keys()], ["a"]);
});

test("needsCostConfirm: estimateUsd 0 이면 confirmedUsd 없어도 통과", () => {
  assert.equal(needsCostConfirm({ mode: "models", estimateUsd: 0 }), false);
  assert.equal(needsCostConfirm({ mode: "models", estimateUsd: 1 }), true);
  assert.equal(needsCostConfirm({ mode: "models", estimateUsd: 1 }, 0.5), true);
  assert.equal(needsCostConfirm({ mode: "models", estimateUsd: 1 }, 1), false);
  assert.equal(needsCostConfirm({ mode: "mock", estimateUsd: 0 }), false);
});

test("isSafeAssetKey: .. 거부", () => {
  assert.equal(isSafeAssetKey("a/../b"), false);
  assert.equal(isSafeAssetKey("a/b.webp"), true);
});
