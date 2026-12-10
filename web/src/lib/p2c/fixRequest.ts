// 문제 수정요청: api-v3 POST /api/unit-fix-requests 호출 (토큰은 로그에 남기지 않는다)
export function parseProblemId(body: unknown): number | null {
  const v = (body as { problemId?: unknown } | null)?.problemId;
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

export function parseLegacyId(body: unknown): number | null {
  const v = (body as { legacyId?: unknown } | null)?.legacyId;
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

export async function requestFix(problemId: number, token: string, baseUrl: string, fetchFn: typeof fetch = fetch, sourceType: "UNIT" | "MATH_CONCEPT" = "UNIT"): Promise<{ status: number; body: Record<string, unknown> }> {
  try {
    const res = await fetchFn(`${baseUrl}/api/unit-fix-requests`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ sourceType, sourceId: problemId }),
      cache: "no-store",
    });
    if (res.status === 201) {
      const d = (await res.json().catch(() => ({}))) as { id?: number; unitModelId?: number };
      return { status: 200, body: { ok: true, id: d.id, unitModelId: d.unitModelId } };
    }
    console.warn(`[p2c-fix-request] apiv3 ${res.status} ${baseUrl}`);
    const why = res.status === 401 || res.status === 403 ? "apiv3 가 로그인 토큰을 거부했습니다" : "apiv3 응답 오류";
    return { status: 502, body: { error: `${why} (HTTP ${res.status})` } };
  } catch (e) {
    console.warn(`[p2c-fix-request] apiv3 연결 실패 ${baseUrl}: ${(e as Error).message}`);
    return { status: 502, body: { error: `apiv3(${baseUrl}) 에 연결할 수 없습니다.` } };
  }
}
