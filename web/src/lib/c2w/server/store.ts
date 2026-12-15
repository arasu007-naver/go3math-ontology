import type pg from "pg";
import { DEFAULT_CONFIG, geminiPricing, type Pricing } from "../../e2c/config.ts";
import { maskJson } from "../mask.ts";
import { GateError, type AssetRow, type C2wStore, type ConceptJob, type ScriptRow, type WebtoonRow } from "../runner.ts";
import { C2W, KG_C2W } from "../schema-names.ts";

// c2w 작업 스키마 PostgreSQL 저장소(db/c2w-schema.sql)
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pg 행은 열 이름으로 읽는다
type Row = Record<string, any>;
const j = (v: unknown) => (v == null ? null : JSON.stringify(v).replace(/\\u0000/g, ""));
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

export const toJob = (r: Row): ConceptJob => ({
  conceptId: Number(r.concept_id), status: r.status, inputHash: r.input_hash, bundle: r.bundle, currentScriptId: r.current_script_id == null ? null : Number(r.current_script_id),
  currentVersion: Number(r.current_version ?? 0), reviewReasons: r.review_reasons ?? [], retryCount: Number(r.retry_count ?? 0), lastJobRunId: r.last_job_run_id,
});
export const toScript = (r: Row): ScriptRow => ({
  id: Number(r.id), conceptId: Number(r.concept_id), version: Number(r.version), outline: r.outline, storyboard: r.storyboard, writerModel: r.writer_model,
  verifierModel: r.verifier_model, verification: r.verification, inputHash: r.input_hash, manualEdit: !!r.manual_edit, approvedBy: r.approved_by, approvedAt: iso(r.approved_at), manuscript: r.manuscript ?? null,
});
const toAsset = (r: Row): AssetRow => ({
  id: Number(r.id), conceptId: Number(r.concept_id), scriptId: Number(r.script_id), kind: r.kind, panelId: r.panel_id, storageKey: r.storage_key, sha256: r.sha256,
  width: r.width, height: r.height, bytes: r.bytes, panelHash: r.panel_hash, stale: !!r.stale,
});
const toWebtoon = (r: Row): WebtoonRow => ({
  id: Number(r.id), conceptId: Number(r.concept_id), version: r.version, scriptId: Number(r.script_id), bibleVersion: r.bible_version, manifestKey: r.manifest_key,
  thumbnailKey: r.thumbnail_key, episodeCount: r.episode_count, panelCount: r.panel_count, altTexts: r.alt_texts, textLayer: r.text_layer, publishedBy: r.published_by,
  isActive: r.is_active, supersededBy: r.superseded_by == null ? null : Number(r.superseded_by), title: r.title ?? null,
});

export function pgStore(db: pg.Pool): C2wStore {
  return {
    async getJob(id) {
      const r = await db.query(`SELECT * FROM ${C2W.conceptJob} WHERE concept_id = $1`, [id]);
      return r.rows[0] ? toJob(r.rows[0]) : null;
    },
    async saveJob(x) {
      await db.query(
        `INSERT INTO ${C2W.conceptJob} (concept_id, status, input_hash, bundle, current_script_id, current_version, review_reasons, retry_count, last_job_run_id, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,now())
         ON CONFLICT (concept_id) DO UPDATE SET status=$2, input_hash=$3, bundle=$4, current_script_id=$5, current_version=$6, review_reasons=$7, retry_count=$8, last_job_run_id=$9, updated_at=now()`,
        [x.conceptId, x.status, x.inputHash, j(x.bundle), x.currentScriptId, x.currentVersion, x.reviewReasons, x.retryCount, x.lastJobRunId]
      );
    },
    async findCall(hash) {
      const r = await db.query(`SELECT output, model FROM ${C2W.modelCall} WHERE input_hash = $1 AND error IS NULL ORDER BY id DESC LIMIT 1`, [hash]);
      return r.rows[0] ? { output: r.rows[0].output, model: r.rows[0].model } : null;
    },
    async saveCall(c) {
      await db.query(
        `INSERT INTO ${C2W.modelCall} (job_run_id, concept_id, panel_id, stage, provider, model, prompt_version, request_summary, output, raw_response,
           input_tokens, output_tokens, image_count, cost_usd, latency_ms, attempt, error, input_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         ON CONFLICT (input_hash) WHERE error IS NULL DO NOTHING`,
        [c.jobRunId, c.conceptId, c.panelId, c.stage, c.provider, c.model, c.promptVersion, j(maskJson(c.requestSummary)), j(maskJson(c.output)), j(maskJson(c.rawResponse)),
          c.inputTokens, c.outputTokens, c.imageCount, c.costUsd, c.latencyMs, c.attempt, c.error, c.inputHash]
      );
    },
    async latestScript(conceptId) {
      const r = await db.query(`SELECT * FROM ${C2W.script} WHERE concept_id = $1 ORDER BY version DESC LIMIT 1`, [conceptId]);
      return r.rows[0] ? toScript(r.rows[0]) : null;
    },
    async getScript(id) {
      const r = await db.query(`SELECT * FROM ${C2W.script} WHERE id = $1`, [id]);
      return r.rows[0] ? toScript(r.rows[0]) : null;
    },
    async insertScript(s) {
      const r = await db.query(
        `INSERT INTO ${C2W.script} (concept_id, version, outline, storyboard, writer_model, verifier_model, verification, input_hash, manual_edit, manuscript)
         SELECT $1, coalesce(max(version), 0) + 1, $2, $3, $4, $5, $6, $7, $8, $9 FROM ${C2W.script} WHERE concept_id = $1
         RETURNING *`,
        [s.conceptId, j(s.outline), j(s.storyboard), s.writerModel, s.verifierModel, j(s.verification), s.inputHash, s.manualEdit, s.manuscript ?? null]
      );
      return toScript(r.rows[0]);
    },
    async approveScript(id, actor) {
      await db.query(`UPDATE ${C2W.script} SET approved_by = $2, approved_at = now() WHERE id = $1`, [id, actor]);
    },
    async markStale(conceptId, except) {
      const r = await db.query(`UPDATE ${C2W.asset} SET stale = true WHERE concept_id = $1 AND script_id <> $2 AND NOT stale`, [conceptId, except]);
      return r.rowCount ?? 0;
    },
    async listAssets(scriptId) {
      const r = await db.query(`SELECT * FROM ${C2W.asset} WHERE script_id = $1 ORDER BY id`, [scriptId]);
      return r.rows.map(toAsset);
    },
    async findPanelAsset(ph) {
      const r = await db.query(`SELECT * FROM ${C2W.asset} WHERE panel_hash = $1 ORDER BY id DESC LIMIT 1`, [ph]);
      return r.rows[0] ? toAsset(r.rows[0]) : null;
    },
    async saveAsset(a) {
      const r = await db.query(
        `INSERT INTO ${C2W.asset} (concept_id, script_id, kind, panel_id, storage_key, sha256, width, height, bytes, panel_hash, stale)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [a.conceptId, a.scriptId, a.kind, a.panelId, a.storageKey, a.sha256, a.width, a.height, a.bytes, a.panelHash, a.stale]
      );
      return toAsset(r.rows[0]);
    },
    async addReview(r) {
      await db.query(`INSERT INTO ${C2W.review} (concept_id, script_id, gate, decision, before, after, reason, actor) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [
        r.conceptId, r.scriptId, r.gate, r.decision, j(r.before), j(r.after), r.reason ?? null, r.actor,
      ]);
    },
    async listWebtoons(conceptId) {
      const r = await db.query(`SELECT * FROM ${KG_C2W.webtoons} WHERE concept_id = $1 ORDER BY version DESC`, [conceptId]);
      return r.rows.map(toWebtoon);
    },
    // 스키마는 바꾸지 않는다(웹 서비스가 ensureC2wColumns 로 보장, CLI 는 db/c2w-schema.sql). 제목이 없으면 title 열 없이 넣어 열이 없는 DB 에서도 게시된다.
    async publish(p, opts = {}) {
      const client = await db.connect();
      try {
        await client.query("BEGIN");
        const prev = await client.query(`SELECT id, version FROM ${KG_C2W.webtoons} WHERE concept_id = $1 AND is_active FOR UPDATE`, [p.conceptId]);
        const activeVersion = prev.rows[0] ? Number(prev.rows[0].version) : undefined;
        if (opts.expectActiveVersion !== undefined && activeVersion !== opts.expectActiveVersion) throw new GateError(`게시 버전이 v${activeVersion ?? "없음"} 으로 바뀌었습니다(기대 v${opts.expectActiveVersion}).`, 409);
        // 새 행을 넣기 전에 기존 활성 행을 내린다(부분 유니크 인덱스)
        if (prev.rows[0]) await client.query(`UPDATE ${KG_C2W.webtoons} SET is_active = false, superseded_at = now() WHERE id = $1`, [prev.rows[0].id]);
        const withTitle = p.title != null;
        const ins = await client.query(
          `INSERT INTO ${KG_C2W.webtoons} (concept_id, version, script_id, bible_version, manifest_key, thumbnail_key, episode_count, panel_count, alt_texts, text_layer, published_by${withTitle ? ", title" : ""})
           SELECT $1, coalesce(max(version), 0) + 1, $2, $3, $4, $5, $6, $7, $8, $9, $10${withTitle ? ", $11" : ""} FROM ${KG_C2W.webtoons} WHERE concept_id = $1 RETURNING *`,
          [p.conceptId, p.scriptId, p.bibleVersion, p.manifestKey, p.thumbnailKey, p.episodeCount, p.panelCount, j(p.altTexts), j(p.textLayer), p.publishedBy, ...(withTitle ? [p.title] : [])]
        );
        if (prev.rows[0]) await client.query(`UPDATE ${KG_C2W.webtoons} SET superseded_by = $2 WHERE id = $1`, [prev.rows[0].id, ins.rows[0].id]);
        await client.query("COMMIT");
        return toWebtoon(ins.rows[0]);
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    },
  };
}

// §16 단가(USD / 1M 토큰). c2w.config 'pricing' 이 있으면 그 값. 이미지: gemini-nano-banana-3 출력 $30/1M(2K 장당 약 $0.0504)
export type C2wConfig = { pricing: Record<string, Pricing> };
export function defaultConfig(): C2wConfig {
  return {
    pricing: {
      gemini: geminiPricing(),
      claude: DEFAULT_CONFIG.pricing.claude,
      gemini_image: { input: 2, output: 30, cachedInput: 0.2, cacheWrite: 0, batchDiscount: 0.5 },
      // gpt-image-2.5: 이미지 입력 $8, 이미지 출력 $30 /1M(텍스트 입력 $5 는 이미지 입력 단가로 묶어 계산)
      openai_image: { input: 8, output: 30, cachedInput: 2, cacheWrite: 0, batchDiscount: 0.5 },
    },
  };
}
export async function loadConfig(db: pg.Pool): Promise<C2wConfig> {
  const cfg = defaultConfig();
  try {
    const r = await db.query(`SELECT key, value FROM ${C2W.config}`);
    for (const row of r.rows) if (row.key === "pricing") cfg.pricing = { ...cfg.pricing, ...row.value };
  } catch {
    // 스키마가 아직 없으면 기본값
  }
  return cfg;
}

export async function createJobRun(db: pg.Pool, x: { kind: string; env: string; dryRun: boolean; callModels: boolean; scope: unknown; versions: unknown; total: number; createdBy: string }): Promise<string> {
  const r = await db.query(
    `INSERT INTO ${C2W.jobRun} (kind, env, dry_run, call_models, scope, versions, status, total, created_by, started_at) VALUES ($1,$2,$3,$4,$5,$6,'running',$7,$8,now()) RETURNING id`,
    [x.kind, x.env, x.dryRun, x.callModels, j(x.scope), j(x.versions), x.total, x.createdBy]
  );
  return r.rows[0].id;
}
export async function finishJobRun(db: pg.Pool, id: string, x: { status: "done" | "failed" | "paused"; processed: number; failed: number; costUsd: number; cursor?: string | null; error?: string | null }) {
  await db.query(`UPDATE ${C2W.jobRun} SET status=$2, processed=$3, failed=$4, cost_usd=$5, cursor=$6, error=$7, finished_at=now() WHERE id=$1`, [
    id, x.status, x.processed, x.failed, x.costUsd, x.cursor ?? null, x.error ?? null,
  ]);
}
