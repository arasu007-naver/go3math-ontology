import type pg from "pg";
import { I2C } from "../schema-names.ts";
import { scorePilot, type BiasData, type ReportData } from "../report.ts";
import { BOOK } from "../schema-names.ts";

// 리포트 숫자 모으기(읽기만)
export async function reportData(db: pg.Pool, jobId: string, orderMissing: string[] = []): Promise<ReportData> {
  const j = (await db.query(`SELECT * FROM ${I2C.jobRun} WHERE id = $1`, [jobId])).rows[0];
  if (!j) throw new Error(`job_run 이 없습니다: ${jobId}`);
  const st = await db.query(`SELECT status, count(*)::int AS n FROM ${I2C.indexResult} WHERE last_job_run_id = $1 GROUP BY status`, [jobId]);
  const rs = await db.query(`SELECT x AS reason, count(*)::int AS n FROM ${I2C.indexResult}, unnest(review_reasons) AS x WHERE last_job_run_id = $1 AND status = 'human_review' GROUP BY x`, [jobId]);
  const ub = await db.query(`SELECT count(*)::int AS n FROM ${I2C.indexResult} WHERE last_job_run_id = $1 AND status = 'auto_confirmed' AND unbound`, [jobId]);
  const gr = await db.query(
    `SELECT b.book_stem AS book, CASE WHEN 'math_external' = ANY(r.review_reasons) THEN 'math_external' ELSE 'math_internal' END AS domain,
            count(*)::int AS total, count(*) FILTER (WHERE r.primary_agree)::int AS agreed
       FROM ${I2C.indexResult} r JOIN ${BOOK.index} b ON b.id = r.index_id
      WHERE r.last_job_run_id = $1 AND r.status <> 'skipped_no_term' GROUP BY 1, 2 ORDER BY 1, 2`,
    [jobId]
  );
  const jv = await db.query(`SELECT jev_option_map->>jev_choice AS model, jev_confidence FROM ${I2C.indexResult} WHERE last_job_run_id = $1 AND jev_choice IS NOT NULL`, [jobId]);
  const md = await db.query(
    `SELECT model_name, count(*)::int AS calls, count(*) FILTER (WHERE error IS NOT NULL)::int AS failed, coalesce(avg(latency_ms), 0)::float AS lat,
            coalesce(sum(input_tokens), 0)::int AS it, coalesce(sum(output_tokens), 0)::int AS ot, coalesce(sum(cost_usd), 0)::float AS cost
       FROM ${I2C.modelCall} WHERE job_run_id = $1 GROUP BY model_name ORDER BY model_name`,
    [jobId]
  );
  const pl = await db.query(
    `SELECT r.decision_source, r.primary_concept_id, r.secondary_concept_ids, l.primary_concept_id AS lp, l.secondary_concept_ids AS ls
       FROM ${I2C.pilotLabel} l JOIN ${I2C.indexResult} r ON r.index_id = l.index_id WHERE r.last_job_run_id = $1`,
    [jobId]
  );
  return {
    job: { id: j.id, kind: j.kind, env: j.env, dryRun: j.dry_run, scope: j.scope, promptVersions: j.prompt_versions, modelVersions: j.model_versions, status: j.status, costUsd: Number(j.cost_usd) },
    statuses: Object.fromEntries(st.rows.map((r) => [r.status, r.n])),
    reasons: Object.fromEntries(rs.rows.map((r) => [r.reason, r.n])),
    unbound: ub.rows[0].n,
    groups: gr.rows,
    jevChoice: {
      gemini: jv.rows.filter((r) => r.model === "gemini").length,
      claude: jv.rows.filter((r) => r.model === "claude").length,
      confidence: jv.rows.map((r) => Number(r.jev_confidence ?? 0)),
    },
    models: md.rows.map((r) => ({ model: r.model_name, calls: r.calls, failed: r.failed, avgLatencyMs: r.lat, inputTokens: r.it, outputTokens: r.ot, costUsd: r.cost })),
    pilot: pl.rows.length
      ? scorePilot(pl.rows.map((r) => ({ decisionSource: r.decision_source, primary: r.primary_concept_id, secondary: r.secondary_concept_ids ?? [], labelPrimary: r.lp, labelSecondary: r.ls ?? [] })))
      : null,
    orderMissingConcepts: orderMissing,
  };
}

// §16.1 p2c.problem_result 를 읽기만 해서 모델 채택 성향을 센다(p2c 테이블은 쓰지 않는다).
export async function biasData(db: pg.Pool, minConfidence = 0.6): Promise<BiasData> {
  const q = async (sql: string) => (await db.query(sql)).rows;
  const [tot] = await q(`SELECT count(*)::int AS total, count(*) FILTER (WHERE primary_agree)::int AS agree, count(*) FILTER (WHERE primary_agree = false)::int AS disagree FROM p2c.problem_result`);
  const side = async (cond: string) => {
    const [r] = await q(
      `SELECT count(*) FILTER (WHERE jev_option_map->>jev_choice = 'gemini')::int AS gemini, count(*) FILTER (WHERE jev_option_map->>jev_choice = 'claude')::int AS claude,
              coalesce(avg(jev_confidence), 0)::float AS mean FROM p2c.problem_result WHERE jev_choice IS NOT NULL AND ${cond}`
    );
    return { gemini: r.gemini as number, claude: r.claude as number, meanConfidence: r.mean as number };
  };
  const [ov] = await q(
    `SELECT count(*) FILTER (WHERE primary_concept_id = CASE WHEN jev_option_map->>jev_choice = 'gemini' THEN gemini_primary ELSE claude_primary END)::int AS kept,
            count(*) FILTER (WHERE primary_concept_id IS DISTINCT FROM CASE WHEN jev_option_map->>jev_choice = 'gemini' THEN gemini_primary ELSE claude_primary END)::int AS changed
       FROM p2c.problem_result WHERE status = 'overridden' AND jev_choice IS NOT NULL`
  );
  return {
    total: tot.total, agree: tot.agree, disagree: tot.disagree,
    reviewed: await side(`status = 'reviewed'`),
    lowConf: await side(`status = 'human_review' AND coalesce(jev_confidence, 0) < ${Number(minConfidence)}`),
    overridden: { kept: ov.kept, changed: ov.changed },
  };
}
