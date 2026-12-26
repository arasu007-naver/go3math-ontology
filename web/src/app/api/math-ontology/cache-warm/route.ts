import { requireSession } from "@/lib/server/auth";
import { getKgCacheStatus, warmKgCache } from "@/lib/server/kgCacheWarm";

// GET /api/math-ontology/cache-warm — 현재 Redis KG 캐시 연결 상태·버전·최근 캐싱 결과 조회
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;

  try {
    const status = await getKgCacheStatus();
    return Response.json(status);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}

// POST /api/math-ontology/cache-warm — Knowledge Graph DB 전체(트리·단원 개념·단원 문제·개념 예제)를 Redis에 일괄 캐싱
export async function POST() {
  const s = await requireSession();
  if (s instanceof Response) return s;

  try {
    const result = await warmKgCache();
    return Response.json(result);
  } catch (e) {
    return Response.json(
      { error: `KG 캐싱 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
