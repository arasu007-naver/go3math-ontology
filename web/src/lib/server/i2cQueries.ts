import { runApply, type ApplySummary } from "@/lib/i2c/apply";
import { bindActor } from "@/lib/i2c/bindFlow";
import { buildIndexInput } from "@/lib/i2c/input";
import { OverrideError, applyAssign, applyManual, type AssignRole } from "@/lib/i2c/override";
import { kgPool } from "@/lib/i2c/server/db";
import { loadConceptPool, type ConceptPool } from "@/lib/i2c/server/kg";
import { RESULT_COLS, getRawBundles, pgEdgeBackend, resultValues, toResult } from "@/lib/i2c/server/store";
import { BOOK, EXTERNAL_CATEGORIES, I2C, KG } from "@/lib/i2c/schema-names";
import type { IndexInput, IndexResult, Pick } from "@/lib/i2c/types";

// /index2concepts 검토 화면용 조회·수동 수정(dev DB). 색인 묶음은 읽기만 한다.
const db = () => kgPool("dev");

let poolCache: { at: number; p: Promise<ConceptPool> } | null = null;
export function conceptPool(): Promise<ConceptPool> {
  if (!poolCache || Date.now() - poolCache.at > 10 * 60_000) {
    const p = loadConceptPool(db());
    poolCache = { at: Date.now(), p };
    p.catch(() => (poolCache = null));
  }
  return poolCache.p;
}

export type ConceptVM = { id: string; text: string; unitId: string | null; orderKey: number[] | null };
export type DockConceptVM = ConceptVM & {
  title: string; statement: string | null; subjectId: string | null; subjectName: string | null; subjectOrder: number | null; unitName: string | null; unitOrder: number | null; unitGrade: number | null;
};
export type ModelPicksVM = { model: string; modelVersion: string | null; error: string | null; primary: Pick | null; secondary: Pick[]; costUsd: number };
export type OverrideLogVM = { id: number; before: IndexResult | null; after: IndexResult; reason: string | null; actor: string; createdAt: string };
export type I2cRowVM = {
  id: number;
  item: IndexInput | null; // 색인 묶음(전처리 후, 잘림 규칙 적용)
  result: IndexResult;
  gemini: ModelPicksVM | null;
  claude: ModelPicksVM | null;
  jevModel: string | null; // JEV 가 채택한 제안의 실제 모델
  candidateIds: string[];
  concepts: Record<string, ConceptVM>;
  overrides: OverrideLogVM[];
};
export type I2cFilters = { status?: string; reason?: string; source?: string; book?: string; chapter?: string; domain?: string; page: number; pageSize: number };
export type I2cSummary = { costUsd: number; jevCalls: number; statuses: Record<string, number>; books: string[]; chapters: string[] };

export async function summary(book?: string): Promise<I2cSummary> {
  const [c, s, b, ch] = await Promise.all([
    db().query(`SELECT coalesce(sum(cost_usd), 0)::float AS cost, count(*) FILTER (WHERE model_name = 'jev')::int AS jev FROM ${I2C.modelCall}`),
    db().query(`SELECT status, count(*)::int AS n FROM ${I2C.indexResult} GROUP BY status`),
    db().query(`SELECT DISTINCT b.book_stem FROM ${BOOK.index} b JOIN ${I2C.indexResult} r ON r.index_id = b.id ORDER BY 1`),
    db().query(`SELECT DISTINCT b.chapter_title FROM ${BOOK.index} b JOIN ${I2C.indexResult} r ON r.index_id = b.id WHERE b.chapter_title IS NOT NULL AND ($1::text IS NULL OR b.book_stem = $1) ORDER BY 1`, [book ?? null]),
  ]);
  return {
    costUsd: c.rows[0].cost, jevCalls: c.rows[0].jev, statuses: Object.fromEntries(s.rows.map((r) => [r.status, r.n])),
    books: b.rows.map((r) => r.book_stem), chapters: ch.rows.map((r) => r.chapter_title),
  };
}

export async function listResults(f: I2cFilters): Promise<{ total: number; items: I2cRowVM[] }> {
  const where: string[] = [];
  const args: unknown[] = [];
  const add = (sql: string, v: unknown) => (args.push(v), where.push(sql.replaceAll("$?", `$${args.length}`)));
  if (f.status) add(`r.status = $?`, f.status);
  if (f.reason) add(`$? = ANY(r.review_reasons)`, f.reason);
  if (f.source) add(`r.decision_source = $?`, f.source);
  if (f.book) add(`b.book_stem = $?`, f.book);
  if (f.chapter) add(`b.chapter_title = $?`, f.chapter);
  if (f.domain === "external") add(`b.category = ANY($?::text[])`, EXTERNAL_CATEGORIES);
  else if (f.domain === "internal") add(`NOT (coalesce(b.category, '') = ANY($?::text[]))`, EXTERNAL_CATEGORIES);
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const from = `FROM ${I2C.indexResult} r JOIN ${BOOK.index} b ON b.id = r.index_id`;
  const total = (await db().query(`SELECT count(*)::int AS n ${from} ${w}`, args)).rows[0].n as number;
  const rows = (await db().query(`SELECT r.* ${from} ${w} ORDER BY b.book_stem, r.index_id LIMIT ${f.pageSize} OFFSET ${(f.page - 1) * f.pageSize}`, args)).rows;
  if (!rows.length) return { total, items: [] };
  const ids = rows.map((r) => Number(r.index_id));
  const [raws, calls, ovs, pool] = await Promise.all([
    getRawBundles(db(), ids),
    db().query(
      `SELECT DISTINCT ON (index_id, model_name) index_id, model_name, model, output, error, cost_usd, request_summary
         FROM ${I2C.modelCall} WHERE index_id = ANY($1::bigint[]) AND model_name <> 'jev' ORDER BY index_id, model_name, id DESC`,
      [ids]
    ),
    db().query(`SELECT id, index_id, before, after, reason, actor, created_at FROM ${I2C.manualOverride} WHERE index_id = ANY($1::bigint[]) ORDER BY id DESC`, [ids]),
    conceptPool(),
  ]);
  const rawBy = new Map(raws.map((r) => [Number(r.index.id), r]));
  type CallRow = { index_id: string; model_name: string; model: string | null; output: { primary?: Pick | null; secondary?: Pick[] } | null; error: string | null; cost_usd: string | null; request_summary: { candidateIds?: string[] } | null };
  const callBy = new Map<string, CallRow>((calls.rows as CallRow[]).map((c) => [`${c.index_id}:${c.model_name}`, c]));
  const vm = (id: string): ConceptVM => ({ id, text: pool.text.get(id) ?? id, unitId: pool.unitOf.get(id) ?? null, orderKey: pool.order.get(id) ?? null });
  const picks = (c: CallRow | undefined): ModelPicksVM | null =>
    c ? { model: c.model_name, modelVersion: c.model, error: c.error, primary: c.output?.primary ?? null, secondary: c.output?.secondary ?? [], costUsd: Number(c.cost_usd ?? 0) } : null;
  const items = rows.map((row): I2cRowVM => {
    const id = Number(row.index_id);
    const raw = rawBy.get(id);
    const item = raw ? buildIndexInput(raw).input : null;
    const g = callBy.get(`${id}:gemini`);
    const c = callBy.get(`${id}:claude`);
    const result = toResult(row);
    const candidateIds: string[] = (g ?? c)?.request_summary?.candidateIds ?? [];
    const want = new Set<string>([
      ...candidateIds, ...[result.geminiPrimary, result.claudePrimary, result.primaryConceptId].filter((x): x is string => !!x),
      ...(result.geminiSecondary ?? []), ...(result.claudeSecondary ?? []), ...result.secondaryConceptIds,
    ]);
    return {
      id,
      item,
      result,
      gemini: picks(g),
      claude: picks(c),
      jevModel: result.jevChoice && result.jevOptionMap ? result.jevOptionMap[result.jevChoice as "A" | "B"] : null,
      candidateIds,
      concepts: Object.fromEntries([...want].map((x) => [x, vm(x)])),
      overrides: ovs.rows.filter((o) => Number(o.index_id) === id).map((o) => ({ id: Number(o.id), before: o.before, after: o.after, reason: o.reason, actor: o.actor, createdAt: new Date(o.created_at).toISOString() })),
    };
  });
  return { total, items };
}

export async function allConcepts(): Promise<DockConceptVM[]> {
  const pool = await conceptPool();
  return pool.rows.map((r) => {
    const m = pool.meta.get(r.id);
    return {
      id: r.id, text: r.text, unitId: r.unitId, orderKey: pool.order.get(r.id) ?? null,
      title: m?.title ?? r.id, statement: m?.statement ?? null, subjectId: m?.subjectId ?? null, subjectName: m?.subjectName ?? null,
      subjectOrder: m?.subjectOrder ?? null, unitName: m?.unitName ?? null, unitOrder: m?.unitOrder ?? null, unitGrade: m?.unitGrade ?? null,
    };
  });
}

async function writeLocked(indexId: number, make: (before: IndexResult | null, client: import("pg").PoolClient) => Promise<IndexResult>, actor: string, reason: string): Promise<IndexResult> {
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const cur = (await client.query(`SELECT * FROM ${I2C.indexResult} WHERE index_id = $1 FOR UPDATE`, [indexId])).rows[0];
    const before = cur ? toResult(cur) : null;
    const after = await make(before, client);
    const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
    await client.query(
      `INSERT INTO ${I2C.indexResult} (${RESULT_COLS.join(",")}) VALUES (${ph})
       ON CONFLICT (index_id) DO UPDATE SET ${RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ")}, updated_at = now()`,
      resultValues(after)
    );
    await client.query(`INSERT INTO ${I2C.manualOverride} (index_id, before, after, reason, actor) VALUES ($1, $2, $3, $4, $5)`, [
      indexId, before ? JSON.stringify(before) : null, JSON.stringify(after), reason || null, actor,
    ]);
    await client.query("COMMIT");
    return after;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

// 수동 수정 → overridden (이력은 i2c.manual_override 에 before/after 로 남긴다). primary=null 은 "개념 없음".
export async function saveOverride(indexId: number, primary: string | null, secondary: string[], reason: string, allowOutside: boolean, actor: string): Promise<IndexResult> {
  const pool = await conceptPool();
  return writeLocked(indexId, async (before, client) => {
    const calls = await client.query(`SELECT request_summary FROM ${I2C.modelCall} WHERE index_id = $1 AND model_name <> 'jev' AND error IS NULL ORDER BY id DESC LIMIT 4`, [indexId]);
    // 후보 + 두 모델 제안 안에서 고른다. 밖은 "후보 밖 추가" 체크와 사유가 있을 때만
    const allowed = new Set<string>([
      ...[before?.geminiPrimary, before?.claudePrimary].filter((x): x is string => !!x), ...(before?.geminiSecondary ?? []), ...(before?.claudeSecondary ?? []),
    ]);
    for (const c of calls.rows) for (const id of c.request_summary?.candidateIds ?? []) allowed.add(id);
    return applyManual(before, { primary, secondary, reason, allowOutside }, { allowed, known: new Set(pool.rows.map((r) => r.id)), indexId });
  }, actor, reason.trim());
}

// 개념 검색 독: 주/관련 직접 지정 → overridden
export async function saveAssign(indexId: number, conceptId: string, role: AssignRole, actor: string): Promise<IndexResult> {
  const pool = await conceptPool();
  return writeLocked(indexId, async (before) => applyAssign(before, { conceptId, role }, { known: new Set(pool.rows.map((r) => r.id)), indexId }), actor, `개념검색독: ${role} ${conceptId}`);
}

export { OverrideError };

// 확정된 i2c 결과를 kg.book_index_concept_edges 에 반영한다(CLI `i2c apply` 와 같은 runApply). dev 풀만 쓴다.
export async function bindAll(write: boolean, actor: string): Promise<ApplySummary> {
  const client = await db().connect();
  try {
    return await runApply(pgEdgeBackend(client, { actor: bindActor(actor) }), { write });
  } finally {
    client.release();
  }
}

// 수정요청 대상: 색인 항목의 주 개념 → 그 KG 개념의 legacy id(source_id, apiv3 MATH_CONCEPT 의 sourceId).
// 주 개념이 없거나 legacy 원본이 없으면 null.
export async function legacyIdOfPrimary(indexId: number): Promise<number | null> {
  const r = await db().query(
    `SELECT c.source_id FROM ${I2C.indexResult} r JOIN ${KG.concepts} c ON c.id = r.primary_concept_id::bigint
      WHERE r.index_id = $1 AND c.source_id > 0`,
    [indexId]
  );
  return r.rows[0] ? Number(r.rows[0].source_id) : null;
}
