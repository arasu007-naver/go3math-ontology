import type pg from "pg";
import { defaultPricing } from "../../p2c/cost.ts";
import { embedder, jsonb, memoizeTexts, noNul } from "../../p2c/server/store.ts";
import type { Edge, EdgeBackend, NewEdge } from "../apply.ts";
import { APPLY_STATUSES } from "../apply.ts";
import { buildIndexInput, type RawIndexBundle } from "../input.ts";
import type { CallRecord, I2cStore, JobCounters } from "../runner.ts";
import { BOOK, BUNDLED_SQL, EXTERNAL_CATEGORIES, I2C } from "../schema-names.ts";
import type { IndexResult } from "../types.ts";

export { embedder, memoizeTexts, jsonb, noNul };

// i2c 스키마 읽기·쓰기(Postgres). 쓰기는 --write 일 때만 이 구현을 쓴다.

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pg 행
export const toResult = (r: Record<string, any>): IndexResult => ({
  indexId: Number(r.index_id), status: r.status, geminiPrimary: r.gemini_primary, geminiSecondary: r.gemini_secondary, claudePrimary: r.claude_primary,
  claudeSecondary: r.claude_secondary, primaryAgree: r.primary_agree, jevOptionMap: r.jev_option_map, jevChoice: r.jev_choice, jevConfidence: r.jev_confidence,
  jevProbabilities: r.jev_probabilities, decisionSource: r.decision_source, primaryConceptId: r.primary_concept_id, secondaryConceptIds: r.secondary_concept_ids ?? [],
  unbound: !!r.unbound, reviewReasons: r.review_reasons ?? [], retryCount: r.retry_count ?? 0, candidateSetHash: r.candidate_set_hash,
  orderSnapshotId: r.order_snapshot_id, inputHash: r.input_hash, lastJobRunId: r.last_job_run_id,
});

export const RESULT_COLS = [
  "index_id", "status", "gemini_primary", "gemini_secondary", "claude_primary", "claude_secondary", "primary_agree", "jev_option_map", "jev_choice", "jev_confidence",
  "jev_probabilities", "decision_source", "primary_concept_id", "secondary_concept_ids", "unbound", "review_reasons", "retry_count", "candidate_set_hash",
  "order_snapshot_id", "input_hash", "last_job_run_id",
];
export const resultValues = (r: IndexResult) => [
  r.indexId, r.status, r.geminiPrimary, r.geminiSecondary, r.claudePrimary, r.claudeSecondary, r.primaryAgree, r.jevOptionMap ? JSON.stringify(r.jevOptionMap) : null,
  r.jevChoice, r.jevConfidence, r.jevProbabilities ? JSON.stringify(r.jevProbabilities) : null, r.decisionSource, r.primaryConceptId, r.secondaryConceptIds, r.unbound,
  r.reviewReasons, r.retryCount, r.candidateSetHash, r.orderSnapshotId, r.inputHash, r.lastJobRunId,
];

export function pgStore(db: pg.Pool): I2cStore {
  return {
    async findCall(hash) {
      const r = await db.query(`SELECT output, model FROM ${I2C.modelCall} WHERE input_hash = $1 AND error IS NULL ORDER BY id DESC LIMIT 1`, [hash]);
      return r.rows[0] ? { output: r.rows[0].output, model: r.rows[0].model } : null;
    },
    async saveCall(c: CallRecord) {
      await db.query(
        `INSERT INTO ${I2C.modelCall} (job_run_id, index_id, model_name, model, prompt_version, candidate_set_hash, request_summary, output, raw_response,
           input_tokens, output_tokens, cost_usd, latency_ms, attempt, error, input_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (input_hash) WHERE error IS NULL DO NOTHING`,
        [c.jobRunId, c.indexId, c.modelName, c.model, c.promptVersion, c.candidateSetHash, jsonb(c.requestSummary),
          c.output == null ? null : jsonb(c.output), c.rawResponse == null ? null : jsonb(c.rawResponse),
          c.inputTokens, c.outputTokens, c.costUsd, c.latencyMs, c.attempt, noNul(c.error), c.inputHash]
      );
    },
    async getResult(id) {
      const r = await db.query(`SELECT * FROM ${I2C.indexResult} WHERE index_id = $1`, [id]);
      return r.rows[0] ? toResult(r.rows[0]) : null;
    },
    async saveResult(r) {
      const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
      const upd = RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ");
      // 잠긴 행(overridden/applied)은 바꾸지 않는다
      await db.query(
        `INSERT INTO ${I2C.indexResult} (${RESULT_COLS.join(",")}) VALUES (${ph})
         ON CONFLICT (index_id) DO UPDATE SET ${upd}, updated_at = now()
         WHERE ${I2C.indexResult}.status NOT IN ('overridden','applied')`,
        resultValues(r)
      );
    },
  };
}

// 설정: i2c.config 가 있으면 덮어쓴다
export type I2cConfig = { max_candidates: number; jev_min_confidence: number; max_index_retries: number; pricing: ReturnType<typeof defaultPricing> };
export function defaultConfig(): I2cConfig {
  return { max_candidates: Number(process.env.I2C_MAX_CANDIDATES) || 40, jev_min_confidence: 0.6, max_index_retries: 2, pricing: defaultPricing() };
}
export async function loadConfig(db: pg.Pool | null): Promise<I2cConfig> {
  const cfg = defaultConfig();
  if (!db) return cfg;
  try {
    const r = await db.query(`SELECT key, value FROM ${I2C.config}`);
    for (const row of r.rows) (cfg as Record<string, unknown>)[row.key] = row.value;
  } catch {
    // 스키마가 아직 없으면 기본값
  }
  return cfg;
}

// ---- 대상 색인과 묶음(kg.book_index·딕셔너리·플래시카드·퀴즈는 읽기만)
export async function listIndexIds(db: pg.Pool, f: { scope: "all" | "bundled"; book?: string; domain?: "internal" | "external" }): Promise<number[]> {
  const where: string[] = [];
  const args: unknown[] = [];
  if (f.scope === "bundled") where.push(BUNDLED_SQL);
  if (f.book) where.push(`b.book_stem = $${args.push(f.book)}`);
  if (f.domain) {
    const n = args.push(EXTERNAL_CATEGORIES);
    where.push(f.domain === "external" ? `b.category = ANY($${n}::text[])` : `NOT (coalesce(b.category, '') = ANY($${n}::text[]))`);
  }
  const r = await db.query(`SELECT b.id FROM ${BOOK.index} b ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY b.id`, args);
  return r.rows.map((x) => Number(x.id));
}

export async function getRawBundles(db: pg.Pool, ids: number[]): Promise<RawIndexBundle[]> {
  if (!ids.length) return [];
  const [ix, dc, fc, qz] = await Promise.all([
    db.query(`SELECT id, book_stem, book_title, chapter_title, term, category, definition, formula, pages FROM ${BOOK.index} WHERE id = ANY($1::bigint[])`, [ids]),
    db.query(`SELECT DISTINCT ON (${BOOK.link}) ${BOOK.link} AS link, term, english_term, definition, formula, geometric_meaning, theorems, misconceptions, examples, prerequisites, subsequent_concepts
                FROM ${BOOK.dictionary} WHERE ${BOOK.link} = ANY($1::bigint[]) ORDER BY ${BOOK.link}, id`, [ids]),
    db.query(`SELECT id, ${BOOK.link} AS link, front, back, hint, formula FROM ${BOOK.flashcards} WHERE ${BOOK.link} = ANY($1::bigint[]) ORDER BY id`, [ids]),
    db.query(`SELECT id, ${BOOK.link} AS link, question, options, correct_option_id, explanation, socratic_hints FROM ${BOOK.quizzes} WHERE ${BOOK.link} = ANY($1::bigint[]) ORDER BY id`, [ids]),
  ]);
  const by = <T extends { link: string }>(rows: T[]) => {
    const m = new Map<number, T[]>();
    for (const r of rows) (m.get(Number(r.link)) ?? m.set(Number(r.link), []).get(Number(r.link))!).push(r);
    return m;
  };
  const dm = by(dc.rows), fm = by(fc.rows), qm = by(qz.rows);
  return ix.rows.map((row) => ({ index: row, dictionary: dm.get(Number(row.id))?.[0] ?? null, flashcards: fm.get(Number(row.id)) ?? [], quizzes: qm.get(Number(row.id)) ?? [] }));
}
export const prepareAll = (raws: RawIndexBundle[]) => raws.map((r) => buildIndexInput(r));

// job_run
export async function createJob(db: pg.Pool, j: { mode: string; kind: string; env: string; dryRun: boolean; callModels: boolean; scope: unknown; promptVersions: unknown; modelVersions: unknown; total: number; orderSnapshotId: string | null; createdBy: string }): Promise<string> {
  const r = await db.query(
    `INSERT INTO ${I2C.jobRun} (mode, kind, env, dry_run, call_models, scope, prompt_versions, model_versions, status, total, order_snapshot_id, created_by, started_at)
     VALUES ($11,$1,$2,$3,$4,$5,$6,$7,'running',$8,$9,$10,now()) RETURNING id`,
    [j.kind, j.env, j.dryRun, j.callModels, JSON.stringify(j.scope), JSON.stringify(j.promptVersions), JSON.stringify(j.modelVersions), j.total, j.orderSnapshotId, j.createdBy, j.mode]
  );
  return r.rows[0].id;
}

export async function updateJob(db: pg.Pool, id: string, c: JobCounters, cursor: number | null, status?: string, error?: string): Promise<void> {
  await db.query(
    `UPDATE ${I2C.jobRun} SET processed=$2, auto_confirmed=$3, jev_calls=$4, human_review=$5, failed=$6, cost_usd=$7,
       cursor_index_id=COALESCE($8, cursor_index_id), status=COALESCE($9, status), error=COALESCE($10, error),
       finished_at = CASE WHEN $9 IN ('done','failed','cancelled','paused') THEN now() ELSE finished_at END
     WHERE id=$1`,
    [id, c.processed, c.autoConfirmed, c.jevCalls, c.humanReview, c.failed, c.costUsd, cursor, status ?? null, error ?? null]
  );
}

export async function idsByStatus(db: pg.Pool, status: string): Promise<number[]> {
  return (await db.query(`SELECT index_id FROM ${I2C.indexResult} WHERE status = $1 ORDER BY index_id`, [status])).rows.map((r) => Number(r.index_id));
}
export async function pilotIds(db: pg.Pool): Promise<number[]> {
  return (await db.query(`SELECT index_id FROM ${I2C.pilotLabel} ORDER BY index_id`)).rows.map((r) => Number(r.index_id));
}
// 이미 성공 기록이 있는 바인딩 호출 수(비용 추정용)
export async function cachedBindCalls(db: pg.Pool, ids: number[]): Promise<number> {
  try {
    const r = await db.query(`SELECT count(DISTINCT (index_id, model_name))::int AS n FROM ${I2C.modelCall} WHERE error IS NULL AND model_name <> 'jev' AND index_id = ANY($1::bigint[])`, [ids]);
    return r.rows[0].n;
  } catch {
    return 0;
  }
}

// apply: kg.book_index_concept_edges (§11.2). 한 트랜잭션(client)에서 실행한다.
export function pgEdgeBackend(client: pg.PoolClient, o: { jobRunId?: string | null; actor: string }): EdgeBackend {
  return {
    async targets() {
      const r = await client.query(`SELECT * FROM ${I2C.indexResult} WHERE status = ANY($1::text[]) ORDER BY index_id`, [[...APPLY_STATUSES]]);
      return r.rows.map(toResult);
    },
    async activeEdges(indexId): Promise<Edge[]> {
      const r = await client.query(`SELECT id, concept_id::text AS concept_id, is_primary FROM ${BOOK.edges} WHERE index_id = $1 AND is_active ORDER BY id`, [indexId]);
      return r.rows.map((x) => ({ id: Number(x.id), indexId, conceptId: x.concept_id, isPrimary: x.is_primary }));
    },
    async deactivate(ids) {
      await client.query(`UPDATE ${BOOK.edges} SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = ANY($1::bigint[])`, [ids]);
    },
    async insertEdge(e: NewEdge) {
      const r = await client.query(
        `INSERT INTO ${BOOK.edges} (index_id, concept_id, is_primary, decision_source, job_run_id) VALUES ($1, $2::bigint, $3, $4, $5) RETURNING id`,
        [e.indexId, e.conceptId, e.isPrimary, e.decisionSource, o.jobRunId ?? null]
      );
      return Number(r.rows[0].id);
    },
    async supersede(oldIds, newId) {
      await client.query(`UPDATE ${BOOK.edges} SET superseded_by = $2, updated_at = now() WHERE id = ANY($1::bigint[])`, [oldIds, newId]);
    },
    async markApplied(indexId) {
      await client.query(`UPDATE ${I2C.indexResult} SET status = 'applied', updated_at = now() WHERE index_id = $1`, [indexId]);
    },
    async workLog(summary, count, detail) {
      await client.query(`INSERT INTO ${BOOK.workLog} (category, action, summary, item_count, detail, actor) VALUES ('book_index', 'update', $1, $2, $3, $4)`, [summary, count, JSON.stringify(detail), o.actor]);
    },
    async transaction(fn) {
      await client.query("BEGIN");
      try {
        const v = await fn();
        await client.query("COMMIT");
        return v;
      } catch (e) {
        await client.query("ROLLBACK").catch(() => {});
        throw e;
      }
    },
  };
}
