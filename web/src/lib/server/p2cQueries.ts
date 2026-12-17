import { buildProblemInput } from "@/lib/p2c/input";
import { applyAssign, type AssignRole } from "@/lib/p2c/assign";
import { OverrideError, applyManual, applySecondary } from "@/lib/p2c/override";
import { kgPool } from "@/lib/p2c/server/db";
import { loadConceptPool, type ConceptPool } from "@/lib/p2c/server/kg";
import { getRawProblems } from "@/lib/p2c/server/legacy";
import { imagesOf, withImageSrc } from "@/lib/server/legacyDb";
import { RESULT_COLS, resultValues, toResult } from "@/lib/p2c/server/store";
import type { Pick, ProblemResult } from "@/lib/p2c/types";

// /problem2concepts 검토 화면용 조회·수동 수정(dev DB). 원본 MariaDB 는 읽기만 한다.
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
export type ModelPicksVM = { model: string; modelVersion: string | null; error: string | null; concepts: Pick[]; costUsd: number };
export type P2cRowVM = {
  id: number;
  meta: ReturnType<typeof buildProblemInput>["input"]["meta"];
  problemText: string;
  problemHtml: string;
  solutionImages: string[];
  steps: string[];
  truncated: boolean;
  result: ProblemResult;
  gemini: ModelPicksVM | null;
  claude: ModelPicksVM | null;
  candidateIds: string[];
  concepts: Record<string, ConceptVM>; // 이 문제에 나온 개념들
};
export type P2cFilters = { status?: string; reason?: string; source?: string; subject?: string; year?: number; page: number; pageSize: number };
export type P2cSummary = { costUsd: number; jevCalls: number; statuses: Record<string, number> };

export async function summary(): Promise<P2cSummary> {
  const [c, s] = await Promise.all([
    db().query(`SELECT coalesce(sum(cost_usd), 0)::float AS cost, count(*) FILTER (WHERE model_name = 'jev')::int AS jev FROM p2c.model_call`),
    db().query(`SELECT status, count(*)::int AS n FROM p2c.problem_result GROUP BY status`),
  ]);
  return { costUsd: c.rows[0].cost, jevCalls: c.rows[0].jev, statuses: Object.fromEntries(s.rows.map((r) => [r.status, r.n])) };
}

export async function listResults(f: P2cFilters): Promise<{ total: number; items: P2cRowVM[] }> {
  const where: string[] = [];
  const args: unknown[] = [];
  const add = (sql: string, v: unknown) => (args.push(v), where.push(sql.replaceAll("$?", `$${args.length}`)));
  if (f.status) add(`status = $?`, f.status);
  if (f.reason) add(`$? = ANY(review_reasons)`, f.reason);
  if (f.source) add(`decision_source = $?`, f.source);
  if (f.subject || f.year) {
    // 메타 필터는 원본에서 id 를 골라 온다
    const { listProblemIds } = await import("@/lib/p2c/server/legacy");
    add(`problem_id = ANY($?::bigint[])`, await listProblemIds({ subject: f.subject, year: f.year }));
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (await db().query(`SELECT count(*)::int AS n FROM p2c.problem_result ${w}`, args)).rows[0].n as number;
  const rows = (await db().query(`SELECT * FROM p2c.problem_result ${w} ORDER BY problem_id LIMIT ${f.pageSize} OFFSET ${(f.page - 1) * f.pageSize}`, args)).rows;
  if (!rows.length) return { total, items: [] };
  const ids = rows.map((r) => Number(r.problem_id));
  const [raws, calls, pool] = await Promise.all([
    getRawProblems(ids),
    db().query(
      `SELECT DISTINCT ON (problem_id, model_name) problem_id, model_name, model, output, error, cost_usd, request_summary
         FROM p2c.model_call WHERE problem_id = ANY($1::bigint[]) AND model_name <> 'jev' ORDER BY problem_id, model_name, id DESC`,
      [ids]
    ),
    conceptPool(),
  ]);
  const rawBy = new Map(raws.map((r) => [r.id, r]));
  type CallRow = { problem_id: string; model_name: string; model: string | null; output: { concepts?: Pick[] } | null; error: string | null; cost_usd: string | null; request_summary: { candidateIds?: string[] } | null };
  const callBy = new Map<string, CallRow>((calls.rows as CallRow[]).map((c) => [`${c.problem_id}:${c.model_name}`, c]));
  const vm = (id: string): ConceptVM => ({ id, text: pool.text.get(id) ?? id, unitId: pool.unitOf.get(id) ?? null, orderKey: pool.order.get(id) ?? null });
  const picks = (c: CallRow | undefined): ModelPicksVM | null =>
    c ? { model: c.model_name, modelVersion: c.model, error: c.error, concepts: c.output?.concepts ?? [], costUsd: Number(c.cost_usd ?? 0) } : null;
  const items = rows.map((row): P2cRowVM => {
    const id = Number(row.problem_id);
    const raw = rawBy.get(id);
    const p = raw ? buildProblemInput(raw).input : null;
    const g = callBy.get(`${id}:gemini`);
    const c = callBy.get(`${id}:claude`);
    const result = toResult(row);
    const candidateIds: string[] = (g ?? c)?.request_summary?.candidateIds ?? [];
    const ids = new Set<string>([...candidateIds, ...(result.geminiConcepts ?? []), ...(result.claudeConcepts ?? []), ...(result.primaryConceptId ? [result.primaryConceptId] : []), ...result.secondaryConceptIds]);
    return {
      id,
      meta: p?.meta ?? {},
      problemText: p?.problemText ?? "(원본 없음)",
      problemHtml: raw ? withImageSrc(raw.statement, raw.imgPath ?? null) : "",
      solutionImages: raw ? imagesOf(raw.note, raw.imgPath ?? null) : [],
      steps: p?.steps ?? [],
      truncated: p?.truncated ?? false,
      result,
      gemini: picks(g),
      claude: picks(c),
      candidateIds,
      concepts: Object.fromEntries([...ids].map((x) => [x, vm(x)])),
    };
  });
  return { total, items };
}

export async function allConcepts(): Promise<DockConceptVM[]> {
  const pool = await conceptPool();
  return pool.all.map((r) => {
    const m = pool.meta.get(r.id);
    return {
      id: r.id, text: r.text, unitId: r.unitId, orderKey: pool.order.get(r.id) ?? null,
      title: m?.title ?? r.id, statement: m?.statement ?? null, subjectId: m?.subjectId ?? null, subjectName: m?.subjectName ?? null,
      subjectOrder: m?.subjectOrder ?? null, unitName: m?.unitName ?? null, unitOrder: m?.unitOrder ?? null, unitGrade: m?.unitGrade ?? null,
    };
  });
}

// 수동 수정 → overridden (이력은 p2c.manual_override 에 before/after 로 남긴다)
export async function saveOverride(problemId: number, conceptIds: string[], reason: string, allowOutside: boolean, actor: string): Promise<ProblemResult> {
  const pool = await conceptPool();
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const cur = (await client.query(`SELECT * FROM p2c.problem_result WHERE problem_id = $1 FOR UPDATE`, [problemId])).rows[0];
    const before = cur ? toResult(cur) : null;
    const calls = await client.query(
      `SELECT request_summary, output FROM p2c.model_call WHERE problem_id = $1 AND model_name <> 'jev' AND error IS NULL ORDER BY id DESC LIMIT 4`,
      [problemId]
    );
    const allowed = new Set<string>([...(before?.geminiConcepts ?? []), ...(before?.claudeConcepts ?? [])]);
    for (const c of calls.rows) for (const id of c.request_summary?.candidateIds ?? []) allowed.add(id);
    const after = applyManual(before, { conceptIds, reason, allowOutside }, { allowed, known: new Set(pool.all.map((r) => r.id)), order: pool.order, unitOf: pool.unitOf, problemId });
    const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
    await client.query(
      `INSERT INTO p2c.problem_result (${RESULT_COLS.join(",")}) VALUES (${ph})
       ON CONFLICT (problem_id) DO UPDATE SET ${RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ")}, updated_at = now()`,
      resultValues(after)
    );
    await client.query(`INSERT INTO p2c.manual_override (problem_id, before, after, reason, actor) VALUES ($1, $2, $3, $4, $5)`, [
      problemId, before ? JSON.stringify(before) : null, JSON.stringify(after), reason || null, actor,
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

export async function saveSecondary(problemId: number, conceptIds: string[], reason: string, allowOutside: boolean, actor: string): Promise<ProblemResult> {
  const pool = await conceptPool();
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const cur = (await client.query(`SELECT * FROM p2c.problem_result WHERE problem_id = $1 FOR UPDATE`, [problemId])).rows[0];
    const before = cur ? toResult(cur) : null;
    const calls = await client.query(
      `SELECT request_summary, output FROM p2c.model_call WHERE problem_id = $1 AND model_name <> 'jev' AND error IS NULL ORDER BY id DESC LIMIT 4`,
      [problemId]
    );
    const allowed = new Set<string>([...(before?.geminiConcepts ?? []), ...(before?.claudeConcepts ?? [])]);
    for (const c of calls.rows) for (const id of c.request_summary?.candidateIds ?? []) allowed.add(id);
    const after = applySecondary(before, { conceptIds, reason, allowOutside }, { allowed, known: new Set(pool.all.map((r) => r.id)), problemId });
    const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
    await client.query(
      `INSERT INTO p2c.problem_result (${RESULT_COLS.join(",")}) VALUES (${ph})
       ON CONFLICT (problem_id) DO UPDATE SET ${RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ")}, updated_at = now()`,
      resultValues(after)
    );
    await client.query(`INSERT INTO p2c.manual_override (problem_id, before, after, reason, actor) VALUES ($1, $2, $3, $4, $5)`, [
      problemId, before ? JSON.stringify(before) : null, JSON.stringify(after), reason.trim() || `보조개념 등록: ${conceptIds.join(",")}`, actor,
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

// 개념 검색 독: 주/보조 직접 지정 → overridden (이력은 p2c.manual_override)
export async function saveAssign(problemId: number, conceptId: string, role: AssignRole, actor: string): Promise<ProblemResult> {
  const pool = await conceptPool();
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const cur = (await client.query(`SELECT * FROM p2c.problem_result WHERE problem_id = $1 FOR UPDATE`, [problemId])).rows[0];
    const before = cur ? toResult(cur) : null;
    const after = applyAssign(before, { conceptId, role }, { known: new Set(pool.all.map((r) => r.id)), unitOf: pool.unitOf, problemId });
    const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
    await client.query(
      `INSERT INTO p2c.problem_result (${RESULT_COLS.join(",")}) VALUES (${ph})
       ON CONFLICT (problem_id) DO UPDATE SET ${RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ")}, updated_at = now()`,
      resultValues(after)
    );
    await client.query(`INSERT INTO p2c.manual_override (problem_id, before, after, reason, actor) VALUES ($1, $2, $3, $4, $5)`, [
      problemId, before ? JSON.stringify(before) : null, JSON.stringify(after), `개념검색독: ${role} ${conceptId}`, actor,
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

export { OverrideError };
