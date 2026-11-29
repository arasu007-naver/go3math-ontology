import type pg from "pg";
import { cachedEmbed, type EmbedStore } from "../../e2c/embedCache.ts";
import { sha256 } from "../../e2c/hash.ts";
import { DEFAULT_CONFIG } from "../../e2c/config.ts";
import { EMBED_MODEL, embedTexts } from "../../server/embedding.ts";
import { defaultPricing } from "../cost.ts";
import type { CallRecord, JobCounters, P2cStore } from "../runner.ts";
import type { ProblemResult } from "../types.ts";

// p2c 스키마 읽기·쓰기(Postgres). 쓰기는 --write 일 때만 이 구현을 쓴다.

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pg 행
const toResult = (r: Record<string, any>): ProblemResult => ({
  problemId: Number(r.problem_id), status: r.status, geminiConcepts: r.gemini_concepts, geminiPrimary: r.gemini_primary,
  claudeConcepts: r.claude_concepts, claudePrimary: r.claude_primary, primaryAgree: r.primary_agree, jevOptionMap: r.jev_option_map,
  jevChoice: r.jev_choice, jevConfidence: r.jev_confidence, jevProbabilities: r.jev_probabilities, decisionSource: r.decision_source,
  primaryConceptId: r.primary_concept_id, secondaryConceptIds: r.secondary_concept_ids ?? [], finalUnitId: r.final_unit_id,
  reviewReasons: r.review_reasons ?? [], retryCount: r.retry_count ?? 0, candidateSetHash: r.candidate_set_hash,
  orderSnapshotId: r.order_snapshot_id, inputHash: r.input_hash, lastJobRunId: r.last_job_run_id,
});
export { toResult };

export const RESULT_COLS = [
  "problem_id", "status", "gemini_concepts", "gemini_primary", "claude_concepts", "claude_primary", "primary_agree", "jev_option_map",
  "jev_choice", "jev_confidence", "jev_probabilities", "decision_source", "primary_concept_id", "secondary_concept_ids", "final_unit_id",
  "review_reasons", "retry_count", "candidate_set_hash", "order_snapshot_id", "input_hash", "last_job_run_id",
];
export const resultValues = (r: ProblemResult) => [
  r.problemId, r.status, r.geminiConcepts, r.geminiPrimary, r.claudeConcepts, r.claudePrimary, r.primaryAgree,
  r.jevOptionMap ? JSON.stringify(r.jevOptionMap) : null, r.jevChoice, r.jevConfidence, r.jevProbabilities ? JSON.stringify(r.jevProbabilities) : null,
  r.decisionSource, r.primaryConceptId, r.secondaryConceptIds, r.finalUnitId, r.reviewReasons, r.retryCount, r.candidateSetHash,
  r.orderSnapshotId, r.inputHash, r.lastJobRunId,
];

// Postgres jsonb·text 는 NUL(\u0000)을 받지 않는다. 모델 응답에 섞여 오면 빼고 저장한다(2026-11-29 전체 실행에서 발생).
export const jsonb = (v: unknown) => JSON.stringify(v).replace(/(?<!\\)\\u0000/g, "");
export const noNul = (v: string | null) => (v == null ? v : v.replace(/\u0000/g, ""));

export function pgStore(db: pg.Pool): P2cStore {
  return {
    async findCall(hash) {
      const r = await db.query(`SELECT output, model FROM p2c.model_call WHERE input_hash = $1 AND error IS NULL ORDER BY id DESC LIMIT 1`, [hash]);
      return r.rows[0] ? { output: r.rows[0].output, model: r.rows[0].model } : null;
    },
    async saveCall(c: CallRecord) {
      await db.query(
        `INSERT INTO p2c.model_call (job_run_id, problem_id, model_name, model, prompt_version, candidate_set_hash, request_summary, output, raw_response,
           input_tokens, output_tokens, cost_usd, latency_ms, attempt, error, input_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (input_hash) WHERE error IS NULL DO NOTHING`,
        [c.jobRunId, c.problemId, c.modelName, c.model, c.promptVersion, c.candidateSetHash, jsonb(c.requestSummary),
          c.output == null ? null : jsonb(c.output), c.rawResponse == null ? null : jsonb(c.rawResponse),
          c.inputTokens, c.outputTokens, c.costUsd, c.latencyMs, c.attempt, noNul(c.error), c.inputHash]
      );
    },
    async getResult(id) {
      const r = await db.query(`SELECT * FROM p2c.problem_result WHERE problem_id = $1`, [id]);
      return r.rows[0] ? toResult(r.rows[0]) : null;
    },
    async saveResult(r) {
      const ph = RESULT_COLS.map((_, i) => `$${i + 1}`).join(",");
      const upd = RESULT_COLS.slice(1).map((c) => `${c} = EXCLUDED.${c}`).join(", ");
      // 잠긴 행(overridden/applied)은 바꾸지 않는다
      await db.query(
        `INSERT INTO p2c.problem_result (${RESULT_COLS.join(",")}) VALUES (${ph})
         ON CONFLICT (problem_id) DO UPDATE SET ${upd}, updated_at = now()
         WHERE p2c.problem_result.status NOT IN ('overridden','applied')`,
        resultValues(r)
      );
    },
  };
}

// 설정: p2c.config 가 있으면 덮어쓴다
export type P2cConfig = {
  max_candidates: number;
  jev_min_confidence: number;
  max_problem_retries: number;
  subject_map: Record<string, string[]>;
  pricing: ReturnType<typeof defaultPricing>;
};
export function defaultConfig(): P2cConfig {
  return {
    max_candidates: Number(process.env.P2C_MAX_CANDIDATES) || 40,
    jev_min_confidence: 0.6,
    max_problem_retries: 2,
    subject_map: DEFAULT_CONFIG.subject_map,
    pricing: defaultPricing(),
  };
}
export async function loadConfig(db: pg.Pool | null): Promise<P2cConfig> {
  const cfg = defaultConfig();
  if (!db) return cfg;
  try {
    const r = await db.query(`SELECT key, value FROM p2c.config`);
    for (const row of r.rows) (cfg as Record<string, unknown>)[row.key] = row.value;
  } catch {
    // 스키마가 아직 없으면 기본값
  }
  return cfg;
}

// 임베딩 캐시: e2c.embedding_cache 를 같이 쓴다. readOnly 면 캐시에 없을 때 null(드라이런: API 호출 0건)
export function embedder(db: pg.Pool, readOnly: boolean): (texts: string[]) => Promise<number[][] | null> {
  const store: EmbedStore = {
    async getMany(hashes) {
      const r = await db.query(`SELECT text_hash, vector FROM e2c.embedding_cache WHERE text_hash = ANY($1::text[])`, [hashes]);
      return new Map(r.rows.map((x) => [String(x.text_hash), x.vector as number[]]));
    },
    async putMany(entries) {
      if (!entries.length) return;
      await db.query(
        `INSERT INTO e2c.embedding_cache (text_hash, model, vector) SELECT h, $2, v::jsonb FROM unnest($1::text[], $3::text[]) AS t(h, v) ON CONFLICT DO NOTHING`,
        [entries.map((e) => e.hash), EMBED_MODEL, entries.map((e) => JSON.stringify(e.vector))]
      );
    },
  };
  if (!readOnly) return cachedEmbed(store, embedTexts, EMBED_MODEL);
  return async (texts) => {
    const hashes = texts.map((t) => sha256(EMBED_MODEL + t));
    const have = await store.getMany([...new Set(hashes)]);
    return hashes.every((h) => have.has(h)) ? hashes.map((h) => have.get(h)!) : null;
  };
}

// job_run
export async function createJob(db: pg.Pool, j: { mode: string; kind: string; env: string; dryRun: boolean; callModels: boolean; scope: unknown; promptVersions: unknown; modelVersions: unknown; total: number; orderSnapshotId: string | null; createdBy: string }): Promise<string> {
  const r = await db.query(
    `INSERT INTO p2c.job_run (mode, kind, env, dry_run, call_models, scope, prompt_versions, model_versions, status, total, order_snapshot_id, created_by, started_at)
     VALUES ($11,$1,$2,$3,$4,$5,$6,$7,'running',$8,$9,$10,now()) RETURNING id`,
    [j.kind, j.env, j.dryRun, j.callModels, JSON.stringify(j.scope), JSON.stringify(j.promptVersions), JSON.stringify(j.modelVersions), j.total, j.orderSnapshotId, j.createdBy, j.mode]
  );
  return r.rows[0].id;
}

export async function updateJob(db: pg.Pool, id: string, c: JobCounters, cursor: number | null, status?: string, error?: string): Promise<void> {
  await db.query(
    `UPDATE p2c.job_run SET processed=$2, auto_confirmed=$3, jev_calls=$4, human_review=$5, failed=$6, cost_usd=$7,
       cursor_problem_id=COALESCE($8, cursor_problem_id), status=COALESCE($9, status), error=COALESCE($10, error),
       finished_at = CASE WHEN $9 IN ('done','failed','cancelled','paused') THEN now() ELSE finished_at END
     WHERE id=$1`,
    [id, c.processed, c.autoConfirmed, c.jevCalls, c.humanReview, c.failed, c.costUsd, cursor, status ?? null, error ?? null]
  );
}

export async function idsByStatus(db: pg.Pool, status: string): Promise<number[]> {
  return (await db.query(`SELECT problem_id FROM p2c.problem_result WHERE status = $1 ORDER BY problem_id`, [status])).rows.map((r) => Number(r.problem_id));
}
export async function pilotIds(db: pg.Pool): Promise<number[]> {
  return (await db.query(`SELECT problem_id FROM p2c.pilot_label ORDER BY problem_id`)).rows.map((r) => Number(r.problem_id));
}
// 이미 성공 기록이 있는 추출 호출 수(비용 추정용)
export async function cachedExtractCalls(db: pg.Pool, ids: number[]): Promise<number> {
  try {
    const r = await db.query(`SELECT count(DISTINCT (problem_id, model_name))::int AS n FROM p2c.model_call WHERE error IS NULL AND model_name <> 'jev' AND problem_id = ANY($1::bigint[])`, [ids]);
    return r.rows[0].n;
  } catch {
    return 0;
  }
}

// Batch 진행 상태(job_run.batch_state)
export async function saveBatchState(db: pg.Pool, jobId: string, state: unknown): Promise<void> {
  await db.query(`UPDATE p2c.job_run SET batch_state = $2 WHERE id = $1`, [jobId, state == null ? null : JSON.stringify(state)]);
}

// 개념 후보 텍스트(수백 개, 모든 문제가 같이 씀)의 벡터는 메모리에 한 번만 둔다.
// 문제마다 DB 에서 다시 읽으면 묶음 500문항 × 후보 423개 × 3072차원이 동시에 올라와 힙이 넘친다(2026-11-29 OOM).
export function memoizeTexts(embed: (texts: string[]) => Promise<number[][] | null>, keep: Set<string>): (texts: string[]) => Promise<number[][] | null> {
  const mem = new Map<string, number[]>();
  return async (texts) => {
    const need = [...new Set(texts.filter((t) => !mem.has(t)))];
    let got = new Map<string, number[]>();
    if (need.length) {
      const v = await embed(need);
      if (!v) return null;
      got = new Map(need.map((t, i) => [t, v[i]]));
      for (const [t, vec] of got) if (keep.has(t)) mem.set(t, vec);
    }
    return texts.map((t) => mem.get(t) ?? got.get(t)!);
  };
}
