import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MemoryCacheStore,
  createKgCache,
  kgCacheHeaders,
  kgCacheKeys,
  resolveRedisConfig,
  type CacheStore,
} from "./kgCache.ts";

test("resolveRedisConfig parses REDIS_HOST/REDIS_PORT/REDIS_PASSWORD and returns null when unset", () => {
  assert.equal(resolveRedisConfig({}), null);

  const cfg = resolveRedisConfig({
    REDIS_HOST: "127.0.0.1",
    REDIS_PORT: "6380",
    REDIS_PASSWORD: "secret",
    REDIS_DB: "2",
    REDIS_KEY_PREFIX: "custom:kg:",
    KG_CACHE_TTL_SEC: "600",
  });
  assert.deepEqual(cfg, {
    host: "127.0.0.1",
    port: 6380,
    password: "secret",
    db: 2,
    url: undefined,
    keyPrefix: "custom:kg",
    defaultTtlSec: 600,
  });

  const urlCfg = resolveRedisConfig({
    REDIS_URL: "redis://localhost:6379",
  });
  assert.equal(urlCfg?.url, "redis://localhost:6379");
  assert.equal(urlCfg?.host, undefined);
  assert.equal(urlCfg?.defaultTtlSec, 0);
});

test("createKgCache caches values, serves hits, and invalidates via O(1) version bump", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:kg", defaultTtlSec: 300 });

  let calls = 0;
  const loader = async () => ({ count: ++calls });

  const r1 = await cache.getOrSet(kgCacheKeys.tree(), loader);
  assert.equal(r1.status, "miss");
  assert.deepEqual(r1.data, { count: 1 });

  const r2 = await cache.getOrSet(kgCacheKeys.tree(), loader);
  assert.equal(r2.status, "hit");
  assert.deepEqual(r2.data, { count: 1 });
  assert.equal(calls, 1);

  // Version invalidation causes immediate miss without deleting old keys
  const nextVer = await cache.invalidate();
  assert.equal(nextVer, 1);

  const r3 = await cache.getOrSet(kgCacheKeys.tree(), loader);
  assert.equal(r3.status, "miss");
  assert.deepEqual(r3.data, { count: 2 });
  assert.equal(calls, 2);

  // Explicit refresh bypasses cache and updates stored value
  const r4 = await cache.getOrSet(kgCacheKeys.tree(), loader, { bypassCache: true });
  assert.equal(r4.status, "refresh");
  assert.deepEqual(r4.data, { count: 3 });

  const r5 = await cache.getOrSet(kgCacheKeys.tree(), loader);
  assert.equal(r5.status, "hit");
  assert.deepEqual(r5.data, { count: 3 });
});

test("createKgCache coalesces concurrent cold loads for the same key", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:coal" });

  let calls = 0;
  const loader = async () => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 20));
    return { value: "ok", calls };
  };

  const [a, b, c] = await Promise.all([
    cache.getOrSet("same-key", loader),
    cache.getOrSet("same-key", loader),
    cache.getOrSet("same-key", loader),
  ]);

  assert.equal(calls, 1);
  assert.deepEqual(a.data, { value: "ok", calls: 1 });
  assert.deepEqual(b.data, { value: "ok", calls: 1 });
  assert.deepEqual(c.data, { value: "ok", calls: 1 });
});

test("createKgCache falls back gracefully when primary Redis store fails", async () => {
  const brokenRedis: CacheStore = {
    backend: "redis",
    async get() {
      return null;
    },
    async set() {
      // Simulate unavailable write
    },
    async incr() {
      throw new Error("ECONNREFUSED");
    },
  };
  const fallback = new MemoryCacheStore();
  const cache = createKgCache(brokenRedis, {
    keyPrefix: "test:fallback",
    fallbackStore: fallback,
  });

  let calls = 0;
  const r1 = await cache.getOrSet("k1", async () => ({ n: ++calls }));
  assert.equal(r1.status, "miss");
  assert.equal(r1.data.n, 1);

  // Second read hits fallback memory store
  const r2 = await cache.getOrSet("k1", async () => ({ n: ++calls }));
  assert.equal(r2.status, "hit");
  assert.equal(r2.backend, "memory");
  assert.equal(r2.data.n, 1);

  // Invalidate succeeds via fallback even when Redis incr fails
  await cache.invalidate();
  const r3 = await cache.getOrSet("k1", async () => ({ n: ++calls }));
  assert.equal(r3.status, "miss");
  assert.equal(r3.data.n, 2);
});

test("kgCacheKeys and kgCacheHeaders format deterministic keys and headers", () => {
  assert.equal(kgCacheKeys.tree(), "ontology:tree");
  assert.equal(
    kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
    "ontology:chapter-concepts:basic:L3-MID1-01"
  );
  assert.equal(
    kgCacheKeys.search("basic", 20, "  이차함수  "),
    "ontology:search:basic:20:이차함수"
  );
  assert.deepEqual(kgCacheHeaders({ status: "hit", backend: "redis" }), {
    "X-KG-Cache": "HIT (redis)",
  });
});

test("createKgCache supports in-place batch overwrite (no TTL) and stale key pruning", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:warm", defaultTtlSec: 0 });

  const ver = await cache.invalidate();
  const batch1 = await cache.setBatchAtVersion(ver, [
    { logicalKey: kgCacheKeys.tree(), value: { root: "Go3 Math v1" }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"), value: { total: 21 }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.search("basic", 20, "stale"), value: { total: 1 }, ttlSec: 0 },
  ]);
  assert.equal(batch1.written, 3);
  assert.equal(batch1.backend, "memory");

  // Overwrite in-place at the same version and prune unlisted stale keys
  const batch2 = await cache.setBatchAtVersion(ver, [
    { logicalKey: kgCacheKeys.tree(), value: { root: "Go3 Math v2" }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"), value: { total: 22 }, ttlSec: 0 },
  ]);
  assert.equal(batch2.written, 2);

  const pruned = await cache.pruneStaleKeys(ver, [
    kgCacheKeys.tree(),
    kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
  ]);
  assert.equal(pruned, 1);

  let loaderCalled = 0;
  const hit = await cache.getOrSet(kgCacheKeys.tree(), async () => {
    loaderCalled += 1;
    return { root: "fresh" };
  });
  assert.equal(hit.status, "hit");
  assert.deepEqual(hit.data, { root: "Go3 Math v2" });
  assert.equal(loaderCalled, 0);

  // Pruned search key should now miss
  const searchMiss = await cache.getOrSet(kgCacheKeys.search("basic", 20, "stale"), async () => ({
    total: 99,
  }));
  assert.equal(searchMiss.status, "miss");
  assert.deepEqual(searchMiss.data, { total: 99 });

  await cache.setMeta("last-warm", { version: ver, totalKeys: 2 }, 0);
  const meta = await cache.getMeta<{ version: number; totalKeys: number }>("last-warm");
  assert.deepEqual(meta, { version: ver, totalKeys: 2 });
});

test("createKgCache deleteByLogicalPattern clears only matching logical keys at the given version", async () => {
  const store = new MemoryCacheStore();
  const fallback = new MemoryCacheStore();
  const cache = createKgCache(store, {
    keyPrefix: "test:pattern",
    defaultTtlSec: 0,
    fallbackStore: fallback,
  });

  const ver = await cache.invalidate();
  await cache.setBatchAtVersion(ver, [
    { logicalKey: kgCacheKeys.tree(), value: { root: "Go3" }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.conceptProblems(10), value: { total: 1 }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.search("basic", 20, "이차함수"), value: { total: 3 }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.search("high", 20, "미분"), value: { total: 2 }, ttlSec: 0 },
  ]);

  const deleted = await cache.deleteByLogicalPattern(ver, "ontology:search:*");
  assert.equal(deleted, 2);

  // Unaffected keys stay warm at the same version
  const treeRes = await cache.getOrSet(kgCacheKeys.tree(), async () => {
    throw new Error("should hit");
  });
  assert.equal(treeRes.status, "hit");
  assert.deepEqual(treeRes.data, { root: "Go3" });

  const cpRes = await cache.getOrSet(kgCacheKeys.conceptProblems(10), async () => {
    throw new Error("should hit");
  });
  assert.equal(cpRes.status, "hit");

  // Search keys were deleted and now miss
  const searchRes = await cache.getOrSet(
    kgCacheKeys.search("basic", 20, "이차함수"),
    async () => ({ total: 99 })
  );
  assert.equal(searchRes.status, "miss");
  assert.deepEqual(searchRes.data, { total: 99 });
});

test("setBatchAtVersion evicts stale entries from fallbackStore when primaryStore succeeds", async () => {
  const primary = new MemoryCacheStore();
  const fallback = new MemoryCacheStore();
  const cache = createKgCache(primary, {
    keyPrefix: "test:fb-sync",
    defaultTtlSec: 0,
    fallbackStore: fallback,
  });

  const ver = await cache.invalidate();
  // Seed both primary and fallback via getOrSet
  await cache.getOrSet(kgCacheKeys.conceptProblems(10), async () => ({ total: 5 }));
  assert.notEqual(
    await fallback.get(`test:fb-sync:v${ver}:${kgCacheKeys.conceptProblems(10)}`),
    null
  );

  // Overwrite in primary via setBatchAtVersion -> fallback must not keep stale value
  await cache.setBatchAtVersion(ver, [
    { logicalKey: kgCacheKeys.conceptProblems(10), value: { total: 4 }, ttlSec: 0 },
  ]);

  assert.equal(
    await fallback.get(`test:fb-sync:v${ver}:${kgCacheKeys.conceptProblems(10)}`),
    null
  );
});
