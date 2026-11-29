import type pg from "pg";
import { scorePilot, type ReportData } from "../report.ts";

// 리포트 숫자 모으기(읽기만)
export async function reportData(db: pg.Pool, jobId: string, orderMissing: string[] = []): Promise<ReportData> {
  const j = (await db.query(`SELECT * FROM p2c.job_run WHERE id = $1`, [jobId])).rows[0];
  if (!j) throw new Error(`job_run 이 없습니다: ${jobId}`);
  const st = await db.query(`SELECT status, count(*)::int AS n FROM p2c.problem_result WHERE last_job_run_id = $1 GROUP BY status`, [jobId]);
  const rs = await db.query(`SELECT x AS reason, count(*)::int AS n FROM p2c.problem_result, unnest(review_reasons) AS x WHERE last_job_run_id = $1 GROUP BY x`, [jobId]);
  const jv = await db.query(
    `SELECT jev_option_map->>jev_choice AS model, jev_confidence FROM p2c.problem_result WHERE last_job_run_id = $1 AND jev_choice IS NOT NULL`,
    [jobId]
  );
  const md = await db.query(
    `SELECT model_name, count(*)::int AS calls, count(*) FILTER (WHERE error IS NOT NULL)::int AS failed, coalesce(avg(latency_ms), 0)::float AS lat,
            coalesce(sum(input_tokens), 0)::int AS it, coalesce(sum(output_tokens), 0)::int AS ot, coalesce(sum(cost_usd), 0)::float AS cost
       FROM p2c.model_call WHERE job_run_id = $1 GROUP BY model_name ORDER BY model_name`,
    [jobId]
  );
  const pl = await db.query(
    `SELECT r.decision_source, r.primary_concept_id, r.secondary_concept_ids, l.primary_concept_id AS lp, l.secondary_concept_ids AS ls
       FROM p2c.pilot_label l JOIN p2c.problem_result r ON r.problem_id = l.problem_id WHERE r.last_job_run_id = $1`,
    [jobId]
  );
  return {
    job: {
      id: j.id, kind: j.kind, env: j.env, dryRun: j.dry_run, scope: j.scope, promptVersions: j.prompt_versions, modelVersions: j.model_versions,
      orderSnapshotId: j.order_snapshot_id, status: j.status, costUsd: Number(j.cost_usd),
    },
    statuses: Object.fromEntries(st.rows.map((r) => [r.status, r.n])),
    reasons: Object.fromEntries(rs.rows.map((r) => [r.reason, r.n])),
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
