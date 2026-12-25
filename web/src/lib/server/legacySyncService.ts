import type pg from "pg";
import { timingSafeEqual } from "node:crypto";
import { KG } from "../c2w/schema-names.ts";
import { TEXTBOOK_WRITER } from "../textbookSource.ts";
import { syncConceptFromLegacy, type LegacyReader } from "../c2w/server/legacySync.ts";

// admin-web(concept-form/unit-form)의 수정을 KG 에 즉시 반영하는 외부 동기화. legacy 는 SELECT 만 한다.
export type LegacySourceType = "MATH_CONCEPT" | "CONCEPT" | "UNIT";
export type LegacySyncReason = "updated" | "no_change" | "not_in_kg" | "merged_member" | "textbook" | "error";
export type LegacySyncOutcome = { inKg: boolean; updated: boolean; conceptId: number | null; reason: LegacySyncReason; error?: string };

export async function syncLegacySource(db: pg.Pool, sourceType: LegacySourceType, sourceId: number, read?: LegacyReader): Promise<LegacySyncOutcome> {
  if (sourceType === "UNIT") return { inKg: false, updated: false, conceptId: null, reason: "not_in_kg" };
  let conceptId: number;
  try {
    const own = await db.query(`SELECT id, written_by FROM ${KG.concepts} WHERE source_id = $1`, [sourceId]);
    const row = own.rows[0];
    if (!row) {
      const m = await db.query(`SELECT id FROM ${KG.concepts} WHERE $1 = ANY(merged_source_ids) LIMIT 1`, [sourceId]);
      if (m.rows[0]) return { inKg: true, updated: false, conceptId: Number(m.rows[0].id), reason: "merged_member" };
      return { inKg: false, updated: false, conceptId: null, reason: "not_in_kg" };
    }
    conceptId = Number(row.id);
    if (row.written_by === TEXTBOOK_WRITER) return { inKg: true, updated: false, conceptId, reason: "textbook" };
  } catch (e) {
    return { inKg: false, updated: false, conceptId: null, reason: "error", error: e instanceof Error ? e.message : String(e) };
  }
  const r = await syncConceptFromLegacy(db, conceptId, read);
  if (r.error) return { inKg: true, updated: false, conceptId, reason: "error", error: r.error };
  return { inKg: true, updated: r.updated, conceptId, reason: r.updated ? "updated" : "no_change" };
}

const json = (body: unknown, status: number) => Response.json(body, { status });

// POST /api/external/legacy-sync 본문. 공유 비밀값 헤더로 인증한다.
export async function handleLegacySync(request: Request, env: Record<string, string | undefined>, getDb: () => pg.Pool, read?: LegacyReader): Promise<Response> {
  const secret = env.LEGACY_SYNC_SECRET;
  if (!secret || secret.length < 16) return json({ ok: false, error: "LEGACY_SYNC_SECRET 이 설정되지 않았습니다." }, 503);
  const given = Buffer.from(request.headers.get("x-legacy-sync-secret") ?? "");
  const want = Buffer.from(secret);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return json({ ok: false, error: "인증 실패" }, 401);

  const body = (await request.json().catch(() => null)) as { sourceType?: unknown; sourceId?: unknown } | null;
  const t = body?.sourceType;
  const id = body?.sourceId;
  if ((t !== "MATH_CONCEPT" && t !== "CONCEPT" && t !== "UNIT") || typeof id !== "number" || !Number.isInteger(id) || id <= 0)
    return json({ ok: false, error: "sourceType 또는 sourceId 가 올바르지 않습니다." }, 400);

  const out = t === "UNIT" ? await syncLegacySource(null as never, t, id) : await syncLegacySource(getDb(), t, id, read);
  console.log(`[legacy-sync] sourceType=${t} sourceId=${id} inKg=${out.inKg} updated=${out.updated} reason=${out.reason}`);
  const failed = out.error !== undefined;
  return json({ ok: !failed, sourceType: t, sourceId: id, ...out }, failed ? 502 : 200);
}
