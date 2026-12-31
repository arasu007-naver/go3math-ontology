import Redis from "ioredis";

export type KgCacheStatus = "hit" | "miss" | "refresh" | "bypass";
export type KgCacheBackend = "redis" | "memory";

export interface KgCacheResult<T> {
  data: T;
  status: KgCacheStatus;
  backend: KgCacheBackend;
}

export interface KgCacheOptions {
  ttlSec?: number;
  bypassCache?: boolean;
}

export interface RedisConfig {
  host?: string;
  port: number;
  password?: string;
  db: number;
  url?: string;
  keyPrefix: string;
  defaultTtlSec: number;
}

export interface CacheStore {
  readonly backend: KgCacheBackend;
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSec: number): Promise<void>;
  setMany?(entries: { key: string; value: string; ttlSec: number }[]): Promise<number>;
  delete?(keys: string[]): Promise<number>;
  deleteByPattern?(pattern: string, keepKeys?: ReadonlySet<string>): Promise<number>;
  incr(key: string): Promise<number>;
  ping?(): Promise<string>;
}

const DEFAULT_KEY_PREFIX = "go3math:kg";
const DEFAULT_TTL_SEC = 0; // 0 = no TTL (persist until overwritten by Cache KG)
const MEMORY_MAX_ENTRIES = 500;
const REDIS_ERROR_COOLDOWN_MS = 10_000;

export function resolveRedisConfig(
  env: Record<string, string | undefined> = process.env
): RedisConfig | null {
  const host = env.REDIS_HOST?.trim();
  const url = env.REDIS_URL?.trim();
  if (!host && !url) return null;

  const parsedPort = Number.parseInt(env.REDIS_PORT?.trim() || "6379", 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 6379;

  const parsedDb = Number.parseInt(env.REDIS_DB?.trim() || "0", 10);
  const db = Number.isFinite(parsedDb) && parsedDb >= 0 ? parsedDb : 0;

  const rawTtl = env.KG_CACHE_TTL_SEC?.trim();
  const parsedTtl = rawTtl ? Number.parseInt(rawTtl, 10) : DEFAULT_TTL_SEC;
  const defaultTtlSec =
    Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl : DEFAULT_TTL_SEC;

  const password = env.REDIS_PASSWORD?.trim() || undefined;
  const keyPrefix = (env.REDIS_KEY_PREFIX?.trim() || DEFAULT_KEY_PREFIX).replace(/:+$/, "");

  return {
    host: host || undefined,
    port,
    password,
    db,
    url: host ? undefined : url,
    keyPrefix,
    defaultTtlSec,
  };
}

export class MemoryCacheStore implements CacheStore {
  readonly backend: KgCacheBackend = "memory";
  private readonly map = new Map<string, { value: string; expiresAt: number | null }>();
  private readonly maxEntries: number;

  constructor(maxEntries = MEMORY_MAX_ENTRIES) {
    this.maxEntries = maxEntries;
  }

  async get(key: string): Promise<string | null> {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() >= entry.expiresAt) {
      this.map.delete(key);
      return null;
    }
    // Refresh insertion order (LRU)
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  async set(key: string, value: string, ttlSec: number): Promise<void> {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) {
        this.map.delete(oldestKey);
      }
    }
    const expiresAt = ttlSec > 0 ? Date.now() + ttlSec * 1000 : null;
    this.map.set(key, { value, expiresAt });
  }

  async setMany(entries: { key: string; value: string; ttlSec: number }[]): Promise<number> {
    for (const entry of entries) {
      await this.set(entry.key, entry.value, entry.ttlSec);
    }
    return entries.length;
  }

  async delete(keys: string[]): Promise<number> {
    let deleted = 0;
    for (const key of keys) {
      if (this.map.delete(key)) {
        deleted += 1;
      }
    }
    return deleted;
  }

  async deleteByPattern(pattern: string, keepKeys?: ReadonlySet<string>): Promise<number> {
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    const regex = new RegExp(`^${escaped}$`);
    let deleted = 0;
    for (const key of [...this.map.keys()]) {
      if (regex.test(key) && (!keepKeys || !keepKeys.has(key))) {
        this.map.delete(key);
        deleted += 1;
      }
    }
    return deleted;
  }

  async incr(key: string): Promise<number> {
    const existing = await this.get(key);
    const current = existing ? Number.parseInt(existing, 10) : 0;
    const next = Number.isFinite(current) ? current + 1 : 1;
    this.map.set(key, { value: String(next), expiresAt: null });
    return next;
  }

  async ping(): Promise<string> {
    return "PONG";
  }

  clear(): void {
    this.map.clear();
  }
}

class RedisCacheStore implements CacheStore {
  readonly backend: KgCacheBackend = "redis";
  private readonly client: Redis;
  private downUntil = 0;

  constructor(client: Redis) {
    this.client = client;
  }

  private isCoolingDown(): boolean {
    return Date.now() < this.downUntil;
  }

  private markError(err: unknown): void {
    this.downUntil = Date.now() + REDIS_ERROR_COOLDOWN_MS;
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[kgCache] Redis unavailable, temporarily falling back:",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  private async ensureConnected(): Promise<boolean> {
    if (this.isCoolingDown()) return false;
    if (this.client.status === "ready") return true;
    try {
      if (this.client.status === "wait") {
        await this.client.connect();
      }
      return (this.client.status as string) === "ready";
    } catch (err) {
      this.markError(err);
      return false;
    }
  }

  async get(key: string): Promise<string | null> {
    if (!(await this.ensureConnected())) return null;
    try {
      return await this.client.get(key);
    } catch (err) {
      this.markError(err);
      return null;
    }
  }

  async set(key: string, value: string, ttlSec: number): Promise<void> {
    if (!(await this.ensureConnected())) return;
    try {
      if (ttlSec > 0) {
        await this.client.set(key, value, "EX", Math.max(1, Math.floor(ttlSec)));
      } else {
        await this.client.set(key, value);
      }
    } catch (err) {
      this.markError(err);
    }
  }

  async setMany(entries: { key: string; value: string; ttlSec: number }[]): Promise<number> {
    if (entries.length === 0) return 0;
    if (!(await this.ensureConnected())) return 0;
    try {
      // Write in chunks via Redis pipeline so 1,000+ keys finish in ~20ms
      const CHUNK = 200;
      let written = 0;
      for (let i = 0; i < entries.length; i += CHUNK) {
        const slice = entries.slice(i, i + CHUNK);
        const pipe = this.client.pipeline();
        for (const entry of slice) {
          if (entry.ttlSec > 0) {
            pipe.set(entry.key, entry.value, "EX", Math.max(1, Math.floor(entry.ttlSec)));
          } else {
            pipe.set(entry.key, entry.value);
          }
        }
        // pipeline 은 명령별 실패(용량 초과, 읽기 전용 등)를 예외로 던지지 않고 결과에 담아 돌려준다
        const failed = (await pipe.exec())?.find(([err]) => err)?.[0];
        if (failed) throw failed;
        written += slice.length;
      }
      return written;
    } catch (err) {
      this.markError(err);
      return 0;
    }
  }

  async delete(keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    if (!(await this.ensureConnected())) return 0;
    try {
      let deleted = 0;
      const CHUNK = 200;
      for (let i = 0; i < keys.length; i += CHUNK) {
        const slice = keys.slice(i, i + CHUNK);
        deleted += await this.client.unlink(...slice);
      }
      return deleted;
    } catch (err) {
      this.markError(err);
      return 0;
    }
  }

  async deleteByPattern(pattern: string, keepKeys?: ReadonlySet<string>): Promise<number> {
    if (!(await this.ensureConnected())) return 0;
    try {
      let cursor = "0";
      let deleted = 0;
      const toDelete: string[] = [];

      do {
        const [nextCursor, keys] = await this.client.scan(
          cursor,
          "MATCH",
          pattern,
          "COUNT",
          500
        );
        cursor = nextCursor;
        for (const key of keys) {
          if (!keepKeys || !keepKeys.has(key)) {
            toDelete.push(key);
          }
        }
      } while (cursor !== "0");

      const CHUNK = 200;
      for (let i = 0; i < toDelete.length; i += CHUNK) {
        const slice = toDelete.slice(i, i + CHUNK);
        const pipe = this.client.pipeline();
        pipe.unlink(...slice);
        await pipe.exec();
        deleted += slice.length;
      }
      return deleted;
    } catch (err) {
      this.markError(err);
      return 0;
    }
  }

  async incr(key: string): Promise<number> {
    if (!(await this.ensureConnected())) {
      throw new Error("Redis unavailable");
    }
    try {
      return await this.client.incr(key);
    } catch (err) {
      this.markError(err);
      throw err;
    }
  }

  async ping(): Promise<string> {
    if (!(await this.ensureConnected())) {
      throw new Error("Redis unavailable");
    }
    return this.client.ping();
  }
}

export interface KgCacheInstance {
  readonly backend: KgCacheBackend;
  getVersion(): Promise<number>;
  getOrSet<T>(
    logicalKey: string,
    loader: () => Promise<T>,
    opts?: KgCacheOptions
  ): Promise<KgCacheResult<T>>;
  setBatchAtVersion(
    version: number,
    entries: { logicalKey: string; value: unknown; ttlSec?: number }[]
  ): Promise<{ written: number; backend: KgCacheBackend }>;
  deleteByLogicalPattern(version: number, logicalPattern: string): Promise<number>;
  pruneStaleKeys(
    keepVersion: number,
    keepLogicalKeys?: Iterable<string>
  ): Promise<number>;
  getMeta<T>(metaKey: string): Promise<T | null>;
  setMeta<T>(metaKey: string, value: T, ttlSec?: number): Promise<void>;
  invalidate(): Promise<number>;
  ping(): Promise<{ ok: boolean; backend: KgCacheBackend; latencyMs: number; error?: string }>;
}

export function createKgCache(
  primaryStore: CacheStore,
  opts: {
    keyPrefix?: string;
    defaultTtlSec?: number;
    fallbackStore?: CacheStore;
  } = {}
): KgCacheInstance {
  const keyPrefix = (opts.keyPrefix || DEFAULT_KEY_PREFIX).replace(/:+$/, "");
  const defaultTtlSec = opts.defaultTtlSec ?? DEFAULT_TTL_SEC;
  const fallbackStore = opts.fallbackStore;
  const versionKey = `${keyPrefix}:ver`;
  const inflight = new Map<string, Promise<unknown>>();

  async function readVersionFrom(store: CacheStore): Promise<number | null> {
    try {
      const raw = await store.get(versionKey);
      if (raw == null) return null;
      const parsed = Number.parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  async function getVersion(): Promise<number> {
    const v = await readVersionFrom(primaryStore);
    if (v != null) return v;
    if (fallbackStore) {
      const fv = await readVersionFrom(fallbackStore);
      if (fv != null) return fv;
    }
    return 0;
  }

  function formatKey(version: number, logicalKey: string): string {
    return `${keyPrefix}:v${version}:${logicalKey}`;
  }

  async function getOrSet<T>(
    logicalKey: string,
    loader: () => Promise<T>,
    callOpts: KgCacheOptions = {}
  ): Promise<KgCacheResult<T>> {
    const ttlSec = callOpts.ttlSec ?? defaultTtlSec;
    const bypassCache = Boolean(callOpts.bypassCache);

    const version = await getVersion();
    const fullKey = formatKey(version, logicalKey);

    if (!bypassCache) {
      const cachedRaw = await primaryStore.get(fullKey);
      if (cachedRaw !== null) {
        try {
          return {
            data: JSON.parse(cachedRaw) as T,
            status: "hit",
            backend: primaryStore.backend,
          };
        } catch {
          // Corrupted cache entry — fall through and reload
        }
      }

      if (fallbackStore) {
        const fallbackRaw = await fallbackStore.get(fullKey);
        if (fallbackRaw !== null) {
          try {
            return {
              data: JSON.parse(fallbackRaw) as T,
              status: "hit",
              backend: fallbackStore.backend,
            };
          } catch {
            // Fall through
          }
        }
      }
    }

    const inflightKey = `${bypassCache ? "refresh:" : ""}${fullKey}`;
    const existingPromise = inflight.get(inflightKey) as Promise<T> | undefined;
    if (existingPromise) {
      const data = await existingPromise;
      return {
        data,
        status: bypassCache ? "refresh" : "miss",
        backend: primaryStore.backend,
      };
    }

    const loadPromise = (async () => {
      const data = await loader();
      try {
        // 읽는 동안 그래프가 바뀌어 버전이 올라갔으면, 다시 읽히지 않을 옛 버전 키를 남기지 않는다
        if ((await getVersion()) !== version) return data;
        const serialized = JSON.stringify(data);
        await primaryStore.set(fullKey, serialized, ttlSec);
        if (fallbackStore) {
          await fallbackStore.set(fullKey, serialized, ttlSec > 0 ? Math.min(ttlSec, 60) : 60);
        }
      } catch {
        // Serialization or cache-write errors should never break the response
      }
      return data;
    })();

    inflight.set(inflightKey, loadPromise);
    try {
      const data = await loadPromise;
      return {
        data,
        status: bypassCache ? "refresh" : "miss",
        backend: primaryStore.backend,
      };
    } finally {
      inflight.delete(inflightKey);
    }
  }

  async function invalidate(): Promise<number> {
    const prevVer = await getVersion();
    let nextVer = 1;
    try {
      nextVer = await primaryStore.incr(versionKey);
    } catch {
      if (fallbackStore) {
        nextVer = await fallbackStore.incr(versionKey);
      }
    }
    if (fallbackStore) {
      try {
        await fallbackStore.set(versionKey, String(nextVer), 0);
      } catch {
        // Ignore fallback sync error
      }
    }
    if (prevVer > 0 && prevVer !== nextVer) {
      const oldPattern = `${keyPrefix}:v${prevVer}:*`;
      if (primaryStore.deleteByPattern) {
        void primaryStore.deleteByPattern(oldPattern).catch(() => {});
      }
      if (fallbackStore?.deleteByPattern) {
        void fallbackStore.deleteByPattern(oldPattern).catch(() => {});
      }
    }
    return nextVer;
  }

  async function ping(): Promise<{
    ok: boolean;
    backend: KgCacheBackend;
    latencyMs: number;
    error?: string;
  }> {
    const start = performance.now();
    try {
      if (primaryStore.ping) {
        await primaryStore.ping();
      }
      return {
        ok: true,
        backend: primaryStore.backend,
        latencyMs: Number((performance.now() - start).toFixed(2)),
      };
    } catch (err) {
      return {
        ok: false,
        backend: primaryStore.backend,
        latencyMs: Number((performance.now() - start).toFixed(2)),
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async function setBatchAtVersion(
    version: number,
    entries: { logicalKey: string; value: unknown; ttlSec?: number }[]
  ): Promise<{ written: number; backend: KgCacheBackend }> {
    const serialized = entries.map((e) => ({
      key: formatKey(version, e.logicalKey),
      value: JSON.stringify(e.value),
      ttlSec: e.ttlSec ?? defaultTtlSec,
    }));

    let written = 0;
    let usedBackend: KgCacheBackend = primaryStore.backend;
    if (primaryStore.setMany) {
      written = await primaryStore.setMany(serialized);
    } else {
      for (const item of serialized) {
        await primaryStore.set(item.key, item.value, item.ttlSec);
        written += 1;
      }
    }

    if (written === 0 && fallbackStore) {
      usedBackend = fallbackStore.backend;
      if (fallbackStore.setMany) {
        written = await fallbackStore.setMany(serialized);
      } else {
        for (const item of serialized) {
          await fallbackStore.set(item.key, item.value, item.ttlSec);
          written += 1;
        }
      }
    } else if (written > 0 && fallbackStore?.delete) {
      await fallbackStore.delete(serialized.map((item) => item.key)).catch(() => {});
    }

    return { written, backend: usedBackend };
  }

  async function deleteByLogicalPattern(
    version: number,
    logicalPattern: string
  ): Promise<number> {
    const pattern = formatKey(version, logicalPattern);
    let deleted = 0;
    if (primaryStore.deleteByPattern) {
      deleted += await primaryStore.deleteByPattern(pattern);
    }
    if (fallbackStore?.deleteByPattern) {
      await fallbackStore.deleteByPattern(pattern);
    }
    return deleted;
  }

  async function pruneStaleKeys(
    keepVersion: number,
    keepLogicalKeys?: Iterable<string>
  ): Promise<number> {
    const keepSet = new Set<string>([versionKey]);
    if (keepLogicalKeys) {
      for (const lk of keepLogicalKeys) {
        keepSet.add(formatKey(keepVersion, lk));
      }
    }
    const pattern = `${keyPrefix}:v*:*`;
    let deleted = 0;
    if (primaryStore.deleteByPattern) {
      deleted += await primaryStore.deleteByPattern(pattern, keepSet);
    }
    if (fallbackStore?.deleteByPattern) {
      await fallbackStore.deleteByPattern(pattern, keepSet);
    }
    return deleted;
  }

  async function getMeta<T>(metaKey: string): Promise<T | null> {
    const key = `${keyPrefix}:meta:${metaKey}`;
    const raw = (await primaryStore.get(key)) ?? (fallbackStore ? await fallbackStore.get(key) : null);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async function setMeta<T>(metaKey: string, value: T, ttlSec = 0): Promise<void> {
    const key = `${keyPrefix}:meta:${metaKey}`;
    const serialized = JSON.stringify(value);
    await primaryStore.set(key, serialized, ttlSec);
    if (fallbackStore) {
      await fallbackStore.set(key, serialized, ttlSec);
    }
  }

  return {
    backend: primaryStore.backend,
    getVersion,
    getOrSet,
    setBatchAtVersion,
    deleteByLogicalPattern,
    pruneStaleKeys,
    getMeta,
    setMeta,
    invalidate,
    ping,
  };
}

// Persist only stateful connections/stores on globalThis across Next.js dev HMR reloads;
// module-level wrapper always reflects the latest KgCacheInstance methods after HMR.
const globalForKgCache = globalThis as typeof globalThis & {
  __go3KgRedis?: Redis;
  __go3KgMemoryStore?: MemoryCacheStore;
  __go3KgFallbackStore?: MemoryCacheStore;
};

let moduleCacheInstance: KgCacheInstance | null = null;

function createRedisClient(cfg: RedisConfig): Redis {
  const baseOptions = {
    lazyConnect: true,
    connectTimeout: 2000,
    commandTimeout: 1500,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times: number) {
      if (times > 3) return null;
      return Math.min(times * 200, 1000);
    },
  };

  const client = cfg.url
    ? new Redis(cfg.url, baseOptions)
    : new Redis({
        host: cfg.host,
        port: cfg.port,
        password: cfg.password,
        db: cfg.db,
        ...baseOptions,
      });

  // Prevent unhandled 'error' event crashes in Node.js
  client.on("error", () => {});
  return client;
}

export function getKgCache(): KgCacheInstance {
  if (moduleCacheInstance) {
    return moduleCacheInstance;
  }

  const cfg = resolveRedisConfig(process.env);
  if (cfg) {
    const client = globalForKgCache.__go3KgRedis ?? createRedisClient(cfg);
    globalForKgCache.__go3KgRedis = client;
    const redisStore = new RedisCacheStore(client);
    const fallbackStore =
      globalForKgCache.__go3KgFallbackStore ?? new MemoryCacheStore(200);
    globalForKgCache.__go3KgFallbackStore = fallbackStore;
    moduleCacheInstance = createKgCache(redisStore, {
      keyPrefix: cfg.keyPrefix,
      defaultTtlSec: cfg.defaultTtlSec,
      fallbackStore,
    });
  } else {
    const rawTtl = process.env.KG_CACHE_TTL_SEC?.trim();
    const parsedTtl = rawTtl ? Number.parseInt(rawTtl, 10) : DEFAULT_TTL_SEC;
    const defaultTtlSec =
      Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl : DEFAULT_TTL_SEC;
    const memStore = globalForKgCache.__go3KgMemoryStore ?? new MemoryCacheStore();
    globalForKgCache.__go3KgMemoryStore = memStore;
    moduleCacheInstance = createKgCache(memStore, {
      keyPrefix: process.env.REDIS_KEY_PREFIX?.trim() || DEFAULT_KEY_PREFIX,
      defaultTtlSec,
    });
  }

  return moduleCacheInstance;
}

export const kgCacheKeys = {
  tree: () => "ontology:tree",
  chapterConcepts: (track: string, unitId: string) =>
    `ontology:chapter-concepts:${track}:${unitId}`,
  chapterQuestions: (unitId: string) =>
    `ontology:chapter-questions:${unitId}`,
  conceptProblems: (conceptId: number) =>
    `ontology:concept-problems:${conceptId}`,
  search: (track: string, limit: number, query: string) =>
    `ontology:search:${track}:${limit}:${query.trim().toLowerCase()}`,
} as const;

export async function kgCached<T>(
  logicalKey: string,
  loader: () => Promise<T>,
  opts?: KgCacheOptions
): Promise<KgCacheResult<T>> {
  return getKgCache().getOrSet(logicalKey, loader, opts);
}

export async function invalidateKgCache(): Promise<number> {
  try {
    return await getKgCache().invalidate();
  } catch {
    return 0;
  }
}

export function kgCacheHeaders(result: {
  status: KgCacheStatus;
  backend: KgCacheBackend;
}): Record<string, string> {
  return {
    "X-KG-Cache": `${result.status.toUpperCase()} (${result.backend})`,
  };
}

export async function closeKgRedis(): Promise<void> {
  if (globalForKgCache.__go3KgRedis) {
    try {
      await globalForKgCache.__go3KgRedis.quit();
    } catch {
      globalForKgCache.__go3KgRedis.disconnect();
    }
    globalForKgCache.__go3KgRedis = undefined;
  }
  moduleCacheInstance = null;
}
