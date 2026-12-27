// KG 를 고친 스크립트가 커밋 뒤에 부른다. 웹 서버가 쓰는 Redis KG 캐시를 무효화한다.
// 서버 캐시가 인메모리(Redis 미설정)이거나 Redis 에 닿지 못하면 밖에서 비울 수 없으므로 안내만 한다. 예외는 던지지 않는다.
const MANUAL = "실행 중인 웹 서버에서 'Cache KG'를 눌러 주세요.";

export async function refreshKgCache(log = console.log) {
  try {
    const { closeKgRedis, getKgCache, resolveRedisConfig } = await import("../../src/lib/server/kgCache.ts");
    if (!resolveRedisConfig(process.env)) {
      log(`[KG 캐시] Redis 설정이 없어 비우지 못했습니다. ${MANUAL}`);
      return false;
    }
    try {
      const cache = getKgCache();
      const ping = await cache.ping();
      if (!ping.ok) throw new Error(ping.error);
      const version = await cache.invalidate();
      await cache.pruneStaleKeys(version); // 연결을 닫기 전에 만료 없는 옛 버전 키를 지운다
      log(`[KG 캐시] 무효화했습니다 (버전 ${version}).`);
      return true;
    } finally {
      await closeKgRedis();
    }
  } catch (e) {
    log(`[KG 캐시] 비우지 못했습니다: ${e instanceof Error ? e.message : e}. ${MANUAL}`);
    return false;
  }
}
