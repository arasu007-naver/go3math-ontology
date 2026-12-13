import { kgPool } from "@/lib/p2c/server/db";
import { DEFAULT_BIBLE, sheetSpecs } from "@/lib/c2w/bible";
import { BIBLE_PROMPT_VERSION, bibleContentHash } from "@/lib/c2w/bible";
import { approveBible, bibleGeneratePlan, runBible, type BiblePlan } from "@/lib/c2w/bibleRunner";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { GateError } from "@/lib/c2w/runner";
import { imageModel, textDetector } from "@/lib/c2w/server/models";
import { createJobRun, finishJobRun, loadConfig } from "@/lib/c2w/server/store";
import { createLogger } from "@/lib/c2w/mask";
import { C2W } from "@/lib/c2w/schema-names";
import { pgBibleStore } from "@/lib/c2w/server/bibleStore";
import { loadProvidedImages } from "@/lib/c2w/server/bibleImages";
import { s3Storage } from "@/lib/c2w/server/s3";
import { imageMode, mockStorage, perImageEstimate } from "@/lib/server/c2wImageService";

// /concept2webtoon/bible 캐릭터 바이블 검토(dev DB). 시트 생성은 웹(models 모드) 또는 CLI(npm run c2w -- bible), 승인은 웹.
const db = () => kgPool("dev");
const log = createLogger();
type Env = Record<string, string | undefined>;

export type BibleLast = { jobRunId: string; version: number | null; generated: number; reused: number; failed: { key: string; error: string }[]; needsReview: { key: string; error: string }[]; costUsd: number; refused: string | null; error: string | null; finishedAt: string };
const g = globalThis as unknown as { __c2wBibleRunning?: { jobRunId: string; startedAt: string } | null; __c2wBibleLast?: BibleLast | null };

// 시트 수·예상 비용은 모델로 그릴 시트만 센다(referenceImage 로 준 전신은 호출 없음)
export async function planBibleGenerate(env: Env = process.env): Promise<BiblePlan> {
  const mode = imageMode(env);
  return bibleGeneratePlan({
    mode, running: !!g.__c2wBibleRunning, latest: await pgBibleStore(db()).latest(), contentHash: bibleContentHash(DEFAULT_BIBLE),
    sheets: sheetSpecs(DEFAULT_BIBLE).filter((s) => !s.provided).length, perImage: perImageEstimate(env), imageProvider: mode === "models" ? env.C2W_IMAGE_PROVIDER || "gemini" : mode === "mock" ? "mock" : null,
  });
}

export async function startBibleGenerate(opts: { confirmedUsd?: number }, actor: string, env: Env = process.env): Promise<{ plan: BiblePlan; jobRunId: string; message: string }> {
  const plan = await planBibleGenerate(env);
  if (!plan.allowed) throw new GateError(plan.reason ?? "실행할 수 없습니다.");
  if (!(opts.confirmedUsd != null && opts.confirmedUsd >= plan.estimateUsd)) throw new GateError(`예상 비용 $${plan.estimateUsd.toFixed(2)} 을 확인해야 시작합니다.`, 400);
  const pool = db();
  const cfg = await loadConfig(pool);
  const jobRunId = await createJobRun(pool, {
    kind: "render", env: "dev", dryRun: false, callModels: true, scope: { bible: true, source: "web", confirmedUsd: opts.confirmedUsd },
    versions: { bible: BIBLE_PROMPT_VERSION }, total: plan.sheets, createdBy: actor,
  });
  g.__c2wBibleRunning = { jobRunId, startedAt: new Date().toISOString() };
  void (async () => {
    const last: BibleLast = { jobRunId, version: null, generated: 0, reused: 0, failed: [], needsReview: [], costUsd: 0, refused: null, error: null, finishedAt: "" };
    try {
      const r = await runBible({ jobRunId, env: "dev", store: pgBibleStore(pool), image: imageModel(env), storage: s3Storage(env), rasterizer: sharpRasterizer(), detectText: textDetector(env), pricing: cfg.pricing }, DEFAULT_BIBLE, { provided: loadProvidedImages(DEFAULT_BIBLE) });
      Object.assign(last, { version: r.version, generated: r.generated.length, reused: r.reused.length, failed: r.failed, needsReview: r.needsReview, costUsd: r.costUsd, refused: r.refused ?? null });
      await finishJobRun(pool, jobRunId, { status: r.refused ? "failed" : "done", processed: r.generated.length + r.reused.length + r.provided.length, failed: r.failed.length, costUsd: r.costUsd, error: r.refused ?? null });
    } catch (e) {
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      log.error(`c2w bible: ${msg}`);
      last.error = msg;
      await finishJobRun(pool, jobRunId, { status: "failed", processed: 0, failed: 0, costUsd: 0, error: msg }).catch(() => undefined);
    } finally {
      last.finishedAt = new Date().toISOString();
      g.__c2wBibleLast = last;
      g.__c2wBibleRunning = null;
    }
  })();
  return { plan, jobRunId, message: `바이블 시트 ${plan.sheets}장 생성을 시작했습니다(예상 최대 $${plan.estimateUsd.toFixed(2)}).` };
}

export async function listBibles() {
  const rows = await pgBibleStore(db()).list();
  return {
    expectedKeys: sheetSpecs(DEFAULT_BIBLE).map((s) => s.key),
    generate: { running: !!g.__c2wBibleRunning, jobRunId: g.__c2wBibleRunning?.jobRunId ?? null, last: g.__c2wBibleLast ?? null },
    versions: rows.map((r) => ({
      version: r.version, approvedBy: r.approvedBy, approvedAt: r.approvedAt, bible: r.bible,
      expected: sheetSpecs(r.bible).map((s) => ({ key: s.key, kind: s.kind, aspect: s.aspect })),
      sheets: r.sheets.map((s) => ({ assetId: s.assetId, key: s.key, kind: s.kind, characterId: s.characterId, view: s.view, width: s.width, height: s.height, bytes: s.bytes })),
    })),
  };
}

export async function approveBibleVersion(version: number, actor: string) {
  const r = await approveBible(pgBibleStore(db()), version, actor);
  return { version: r.version, approvedBy: r.approvedBy, approvedAt: r.approvedAt };
}

// c2w 이미지 자산 읽기(검토 화면 미리보기). c2w.asset 에 등록된 키만 읽는다.
export async function assetImage(id: number): Promise<{ body: Uint8Array; contentType: string } | null> {
  const r = await db().query(`SELECT storage_key FROM ${C2W.asset} WHERE id = $1 AND kind <> 'manifest'`, [id]);
  const key: string | undefined = r.rows[0]?.storage_key;
  if (!key) return null;
  const body = (await mockStorage().get!(key)) ?? (imageMode() === "mock" ? null : await s3Storage().get!(key)); // 모킹 그림은 서버 메모리
  if (!body) return null;
  return { body, contentType: key.endsWith(".webp") ? "image/webp" : "image/png" };
}
