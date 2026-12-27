#!/usr/bin/env node
// MariaDB mathdb.question_units 전체 풀이(raw_note_statement) 호흡 단위 청킹 파이프라인
// 조합: Index-Only + Gemini Batch API (50% 할인) + Prompt Caching + 코드 기반 검증 + JEV 품질 검수
//
// 사용 예시 (web/ 디렉토리에서 실행):
//   1) 드라이런 (API 호출 0, DB 조회 + 토크나이저 + 코드검증 + 비용 추정):
//      node scripts/chunk-solutions.mjs --dry-run --limit=100
//   2) 파일럿 100건 (실시간 모드 + JEV 전수 검수):
//      node scripts/chunk-solutions.mjs --mode=realtime --limit=100 --jev=all
//   3) 전수 배치 실행 (Index-Only + Gemini Batch API + 프롬프트 캐시 + JEV 전수):
//      node scripts/chunk-solutions.mjs --mode=batch --jev=all
//   4) 특정 모델 지정 / 활성 문항만:
//      node scripts/chunk-solutions.mjs --model=gemini-3-flash --only-active --batch-size=500

import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  CHUNKER_RESPONSE_SCHEMA,
  CHUNKER_SYSTEM_PROMPT,
  applyStarts,
  buildJevQualityBody,
  buildUserPrompt,
  fallbackStarts,
  tokenizeSolution,
  validateSolutionChunks,
} from "./lib/solutionChunker.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, "..");
const REPO_DIR = path.resolve(WEB_DIR, "..");

const require = createRequire(path.join(WEB_DIR, "package.json"));
const mysql = require("mysql2/promise");

// ---------------- .env 로더 (Node --env-file 없이 실행해도 자동 로드) ----------------

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env) || process.env[key] === "") {
      process.env[key] = val;
    }
  }
}

function loadEnvFiles(explicitEnvPath) {
  const candidates = explicitEnvPath
    ? [path.resolve(process.cwd(), explicitEnvPath)]
    : [
        path.join(WEB_DIR, ".env.local"),
        path.join(WEB_DIR, ".env"),
        path.join(REPO_DIR, ".env.local"),
        path.join(REPO_DIR, ".env"),
      ];
  for (const p of candidates) parseEnvFile(p);
}

// ---------------- 단가표 (web/src/lib/e2c/config.ts 및 p2c/cost.ts 기준, USD / 1M tok) ----------------

const GEMINI_PRICING = {
  "gemini-4-hydrogen": { input: 1.5, output: 7.5, cachedInput: 0.075, batchDiscount: 0.5 },
  "gemini-4-argon": { input: 2.0, output: 10.0, cachedInput: 0.1, batchDiscount: 0.5 },
  "gemini-4-carbon": { input: 2.0, output: 10.0, cachedInput: 0.1, batchDiscount: 0.5 },
  "gemini-4-neon": { input: 3.0, output: 15.0, cachedInput: 0.15, batchDiscount: 0.5 },
  "gemini-3.8-flash": { input: 0.75, output: 3.75, cachedInput: 0.075, batchDiscount: 0.5 },
  "gemini-3-flash": { input: 0.5, output: 3.0, cachedInput: 0.05, batchDiscount: 0.5 },
  "gemini-3.1-pro": { input: 2.0, output: 12.0, cachedInput: 0.2, batchDiscount: 0.5 },
  "gemini-2.5-pro": { input: 1.25, output: 10.0, cachedInput: 0.125, batchDiscount: 0.5 },
  "gemini-2.5-flash": { input: 0.3, output: 2.5, cachedInput: 0.03, batchDiscount: 0.5 },
  "gemini-3.5-flash-lite": { input: 0.3, output: 2.5, cachedInput: 0.03, batchDiscount: 0.5 },
  "gemini-3.1-flash-lite": { input: 0.25, output: 1.5, cachedInput: 0.025, batchDiscount: 0.5 },
  "gemini-2.5-flash-lite": { input: 0.1, output: 0.4, cachedInput: 0.01, batchDiscount: 0.5 },
};
const JEV_INPUT_PRICE_PER_1M = 0.042; // 출력 무료

function getGeminiPricing(model) {
  if (GEMINI_PRICING[model]) return GEMINI_PRICING[model];
  const hit = Object.entries(GEMINI_PRICING).find(([k]) => model.startsWith(k));
  return hit ? hit[1] : GEMINI_PRICING["gemini-4-hydrogen"];
}

// ---------------- CLI 인자 파싱 ----------------

function parseArgs(argv) {
  const opts = {
    envFile: null,
    mode: "batch", // batch | realtime
    model: null, // 기본: process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
    jev: "all", // all | warnings | off
    jevModel: null,
    onlyActive: false,
    limit: null,
    offset: 0,
    ids: null,
    batchSize: 500,
    pollMs: 10000,
    realtimeConcurrency: 5,
    jevConcurrency: 5,
    explicitCache: true, // Explicit Context Cache 우선 시도 → 최소 토큰 미달 시 Implicit Cache 자동 폴백
    cacheTtl: "3600s",
    thinking: null, // 기본: 2.5는 budget 0, 3/4는 low
    out: path.join(REPO_DIR, "output", "solution-chunks", "results.jsonl"),
    dryRun: false,
    overwrite: false,
    writeDb: true, // 기본: MariaDB default_play_script 에 자동 저장 (--no-write-db 로 끌 수 있음)
    importJsonl: null, // 기존 JSONL 파일을 default_play_script 에 일괄 적재
    budgetUsd: null,
  };

  for (const arg of argv) {
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--only-active") opts.onlyActive = true;
    else if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--write-db") opts.writeDb = true;
    else if (arg === "--no-write-db") opts.writeDb = false;
    else if (arg === "--no-explicit-cache") opts.explicitCache = false;
    else if (arg === "--explicit-cache") opts.explicitCache = true;
    else if (arg.startsWith("--import-jsonl=")) opts.importJsonl = path.resolve(process.cwd(), arg.slice(15));
    else if (arg.startsWith("--env=")) opts.envFile = arg.slice(6);
    else if (arg.startsWith("--mode=")) opts.mode = arg.slice(7);
    else if (arg.startsWith("--model=")) opts.model = arg.slice(8);
    else if (arg.startsWith("--jev=")) opts.jev = arg.slice(6);
    else if (arg.startsWith("--jev-model=")) opts.jevModel = arg.slice(12);
    else if (arg.startsWith("--limit=")) opts.limit = Number(arg.slice(8));
    else if (arg.startsWith("--offset=")) opts.offset = Number(arg.slice(9));
    else if (arg.startsWith("--ids=")) {
      opts.ids = arg
        .slice(6)
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
    } else if (arg.startsWith("--batch-size=")) opts.batchSize = Math.max(1, Number(arg.slice(13)));
    else if (arg.startsWith("--poll-ms=")) opts.pollMs = Math.max(2000, Number(arg.slice(10)));
    else if (arg.startsWith("--concurrency=")) opts.realtimeConcurrency = Math.max(1, Number(arg.slice(14)));
    else if (arg.startsWith("--jev-concurrency=")) opts.jevConcurrency = Math.max(1, Number(arg.slice(18)));
    else if (arg.startsWith("--cache-ttl=")) opts.cacheTtl = arg.slice(12);
    else if (arg.startsWith("--thinking=")) opts.thinking = arg.slice(11);
    else if (arg.startsWith("--out=")) opts.out = path.resolve(process.cwd(), arg.slice(6));
    else if (arg.startsWith("--budget-usd=")) opts.budgetUsd = Number(arg.slice(13));
    else if (arg === "--help" || arg === "-h") {
      console.log(`
사용법: node scripts/chunk-solutions.mjs [옵션]

옵션:
  --dry-run                API 호출 없이 DB 조회·토크나이징·코드검증·비용추정만 실행
  --mode=batch|realtime    Gemini 호출 모드 (기본: batch, 50% 할인)
  --model=<name>           Gemini 모델 (기본: env GEMINI_MODEL 또는 gemini-4-hydrogen)
  --jev=all|warnings|off   JEV 2차 품질 검수 범위 (기본: all)
  --only-active            is_on = 1 인 활성 문항만 대상 (기본: 전체 풀이 보유 문항)
  --limit=N                최대 N건만 처리 (파일럿용)
  --offset=N               OFFSET N
  --ids=1,2,3              특정 question_units.id 만 처리
  --batch-size=500         Gemini Batch 1회당 요청 수 (기본: 500)
  --poll-ms=10000          Batch 상태 폴링 간격 ms (기본: 10000)
  --no-explicit-cache      Explicit cachedContents 생성 건너뛰고 Implicit 캐시만 사용
  --budget-usd=20          추정/누적 비용 상한(USD) 초과 시 중단
  --out=<path>             결과 JSONL 경로 (기본: ../output/solution-chunks/results.jsonl)
  --no-write-db            MariaDB default_play_script 저장 건너뛰기 (기본: 자동 저장)
  --import-jsonl=<path>    이미 생성된 JSONL 파일을 MariaDB default_play_script 로 일괄 적재
  --overwrite              기존 결과 무시하고 처음부터 다시 실행
  --env=<path>             특정 .env 파일 경로 지정
`);
      process.exit(0);
    }
  }
  return opts;
}

// ---------------- HTTP / 재시도 유틸 ----------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class HttpError extends Error {
  constructor(status, retryAfterSec, message) {
    super(message);
    this.status = status;
    this.retryAfterSec = retryAfterSec;
  }
}

async function fetchJson(url, { method = "GET", headers = {}, body, timeoutMs = 60000 } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const text = (await res.text().catch(() => "")).slice(0, 400);
    const ra = Number(res.headers.get("retry-after"));
    throw new HttpError(res.status, Number.isFinite(ra) && ra > 0 ? ra : null, `HTTP ${res.status}: ${text}`);
  }
  if (res.status === 204) return {};
  return res.json();
}

async function withRetry(fn, { maxAttempts = 5, baseDelayMs = 1000 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status;
      const retryable =
        status === 429 ||
        status === 529 ||
        (status >= 500 && status < 600) ||
        err?.name === "TimeoutError" ||
        err?.name === "AbortError";
      if (!retryable || attempt === maxAttempts) throw err;
      const delayMs = err?.retryAfterSec
        ? err.retryAfterSec * 1000
        : baseDelayMs * 2 ** (attempt - 1);
      await sleep(delayMs);
    }
  }
  throw lastErr;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function loop() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, loop));
  return results;
}

// ---------------- Gemini API (Prompt Cache + Batch + Realtime) ----------------

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

function buildThinkingConfig(model, override) {
  if (override === "off" || override === "0") {
    return model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: "low" };
  }
  if (override) {
    return model.startsWith("gemini-2.5")
      ? { thinkingBudget: Number(override) || 0 }
      : { thinkingLevel: override };
  }
  // 청킹은 비추론/최소 추론으로 비용 절감
  if (model.startsWith("gemini-2.5")) return { thinkingBudget: 0 };
  return { thinkingLevel: "low" };
}

/**
 * Gemini Explicit Context Cache 생성 시도.
 * 시스템 프롬프트가 모델의 최소 Explicit Cache 토큰(보통 1,024~2,048 tok) 미만이면
 * API가 400을 반환할 수 있으며, 이 경우 자동으로 null을 반환해 Implicit Prefix Caching으로 폴백한다.
 */
async function tryCreateGeminiCache({ apiKey, model, ttl }) {
  try {
    const res = await fetchJson(`${GEMINI_BASE}/cachedContents`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey },
      body: {
        model: `models/${model}`,
        displayName: `solution-chunker-${Date.now()}`,
        systemInstruction: { parts: [{ text: CHUNKER_SYSTEM_PROMPT }] },
        ttl,
      },
      timeoutMs: 30000,
    });
    if (res?.name) {
      console.log(`[Cache] Explicit Context Cache 생성 완료: ${res.name} (TTL=${ttl})`);
      return res.name;
    }
  } catch (err) {
    console.log(
      `[Cache] Explicit Cache 미사용 → Implicit Prefix Caching 자동 폴백 (${err.message.slice(0, 140)})`
    );
  }
  return null;
}

async function deleteGeminiCache(apiKey, cacheName) {
  if (!cacheName) return;
  try {
    await fetchJson(`${GEMINI_BASE}/${cacheName}`, {
      method: "DELETE",
      headers: { "x-goog-api-key": apiKey },
      timeoutMs: 15000,
    });
    console.log(`[Cache] Explicit Cache 정리 완료: ${cacheName}`);
  } catch {
    // TTL 만료로 자동 삭제되므로 무시
  }
}

function buildGeminiRequestBody({ units, model, cachedContentName, thinkingOverride }) {
  const body = {
    contents: [{ role: "user", parts: [{ text: buildUserPrompt(units) }] }],
    generationConfig: {
      temperature: 0,
      thinkingConfig: buildThinkingConfig(model, thinkingOverride),
      responseMimeType: "application/json",
      responseSchema: CHUNKER_RESPONSE_SCHEMA,
    },
  };
  if (cachedContentName) {
    body.cachedContent = cachedContentName;
  } else {
    // Implicit Prompt Caching: 모든 요청에 동일한 systemInstruction 접두사 유지
    body.systemInstruction = { parts: [{ text: CHUNKER_SYSTEM_PROMPT }] };
  }
  return body;
}

function extractGeminiResponse(resp) {
  const text = resp?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const u = resp?.usageMetadata ?? {};
  const usage = {
    inputTokens: u.promptTokenCount ?? 0,
    outputTokens: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
    cachedInputTokens: u.cachedContentTokenCount ?? 0,
  };
  try {
    const parsed = JSON.parse(text);
    return { ok: true, starts: parsed?.starts, usage, modelVersion: resp?.modelVersion ?? null };
  } catch (e) {
    return { ok: false, error: `json_parse_error:${e.message}`, usage, rawText: text.slice(0, 200) };
  }
}

async function callGeminiRealtime({ apiKey, model, units, cachedContentName, thinkingOverride }) {
  const body = buildGeminiRequestBody({ units, model, cachedContentName, thinkingOverride });
  const resp = await withRetry(() =>
    fetchJson(`${GEMINI_BASE}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey },
      body,
      timeoutMs: 60000,
    })
  );
  return extractGeminiResponse(resp);
}

async function submitGeminiBatch({ apiKey, model, items, cachedContentName, thinkingOverride, batchTag }) {
  const requests = items.map((it) => ({
    request: buildGeminiRequestBody({
      units: it.units,
      model,
      cachedContentName,
      thinkingOverride,
    }),
    metadata: { key: String(it.id) },
  }));

  const op = await withRetry(() =>
    fetchJson(`${GEMINI_BASE}/models/${model}:batchGenerateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey },
      body: {
        batch: {
          display_name: `chunk-solutions-${batchTag}-${Date.now()}`,
          input_config: { requests: { requests } },
        },
      },
      timeoutMs: 120000,
    })
  );
  if (!op?.name) throw new Error("Gemini batchGenerateContent 응답에 batch name 이 없습니다.");
  return op.name;
}

async function pollGeminiBatch({ apiKey, batchName, pollMs }) {
  while (true) {
    const op = await withRetry(() =>
      fetchJson(`${GEMINI_BASE}/${batchName}`, {
        headers: { "x-goog-api-key": apiKey },
        timeoutMs: 120000,
      })
    );
    const state = op?.metadata?.state ?? (op?.done ? "DONE" : "RUNNING");
    if (op?.done) {
      if (op.error) {
        return { ok: false, state, error: op.error.message ?? JSON.stringify(op.error), responses: new Map() };
      }
      const inl = op.response?.inlinedResponses ?? op.metadata?.output?.inlinedResponses;
      const list = (Array.isArray(inl) ? inl : inl?.inlinedResponses) ?? [];
      const map = new Map();
      for (const item of list) {
        const key = item?.metadata?.key != null ? String(item.metadata.key) : null;
        if (!key) continue;
        if (item.response) {
          map.set(key, extractGeminiResponse(item.response));
        } else {
          map.set(key, {
            ok: false,
            error: item?.error?.message ?? "batch_item_failed",
            usage: { inputTokens: 0, outputTokens: 0, cachedInputTokens: 0 },
          });
        }
      }
      return { ok: true, state, responses: map };
    }
    console.log(`  [Batch Poll] ${batchName} → ${state} (${pollMs / 1000}s 후 재확인)`);
    await sleep(pollMs);
  }
}

// ---------------- JEV 2차 품질 검수 ----------------

async function verifyWithJev({ apiKey, apiUrl, jevModel, id, rawSolution, chunks }) {
  const body = buildJevQualityBody(jevModel, id, rawSolution, chunks);
  try {
    const raw = await withRetry(() =>
      fetchJson(apiUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body,
        timeoutMs: 30000,
      })
    );
    const intro = raw?.answers?.intro_split ?? {};
    const rhythm = raw?.answers?.breath_rhythm ?? {};
    return {
      ok: true,
      model: raw?.model ?? jevModel,
      introSplit: intro.choice ?? null,
      introSplitConf: intro.confidence ?? 0,
      breathRhythm: rhythm.choice ?? null,
      breathRhythmConf: rhythm.confidence ?? 0,
      inputTokens: raw?.usage?.input_tokens ?? 0,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      model: jevModel,
      introSplit: null,
      introSplitConf: 0,
      breathRhythm: null,
      breathRhythmConf: 0,
      inputTokens: 0,
      error: err.message.slice(0, 200),
    };
  }
}

// ---------------- MariaDB 조회 & default_play_script 저장 ----------------

const sha256 = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

async function fetchQuestionUnits({ dsn, onlyActive, limit, offset, ids }) {
  const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
  await conn.query("SET SESSION TRANSACTION READ ONLY");
  try {
    const where = ["raw_note_statement IS NOT NULL", "TRIM(raw_note_statement) <> ''"];
    const args = [];
    if (onlyActive) where.push("is_on = 1");
    if (ids && ids.length > 0) {
      where.push(`id IN (${ids.map(() => "?").join(",")})`);
      args.push(...ids);
    }

    let sql = `SELECT id, is_on, img_path, raw_note_statement FROM question_units WHERE ${where.join(" AND ")} ORDER BY id ASC`;
    if (limit != null && Number.isFinite(limit)) {
      sql += " LIMIT ? OFFSET ?";
      args.push(limit, offset);
    }
    const [rows] = await conn.query(sql, args);
    return rows.map((r) => {
      const rawSolution = String(r.raw_note_statement);
      return {
        id: Number(r.id),
        isOn: Number(r.is_on) === 1,
        imgPath: r.img_path ?? null,
        rawSolution,
        rawNoteHash: sha256(rawSolution),
      };
    });
  } finally {
    await conn.end();
  }
}

async function ensureDefaultPlayScriptTable(dsn) {
  const sqlPath = path.join(WEB_DIR, "db", "default-play-script-mariadb.sql");
  const ddl = fs.readFileSync(sqlPath, "utf8");
  const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
  try {
    await conn.query(ddl);
  } finally {
    await conn.end();
  }
}

async function fetchExistingDbHashes(dsn) {
  const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
  await conn.query("SET SESSION TRANSACTION READ ONLY");
  try {
    const [rows] = await conn.query(
      "SELECT question_unit_id, raw_note_hash, validation_ok FROM default_play_script"
    );
    const map = new Map();
    for (const r of rows) {
      if (Number(r.validation_ok) === 1) {
        map.set(Number(r.question_unit_id), String(r.raw_note_hash));
      }
    }
    return map;
  } catch {
    return new Map();
  } finally {
    await conn.end();
  }
}

async function upsertDefaultPlayScripts(dsn, records) {
  if (records.length === 0) return 0;
  const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
  try {
    const BATCH = 100;
    let saved = 0;
    for (let i = 0; i < records.length; i += BATCH) {
      const slice = records.slice(i, i + BATCH);
      const placeholders = slice.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)").join(", ");
      const values = [];
      for (const r of slice) {
        const jev = r.jev ?? {};
        values.push(
          Number(r.id),
          String(r.rawNoteHash),
          Number(r.chunkCount ?? r.chunks.length),
          JSON.stringify(r.chunks),
          r.starts ? JSON.stringify(r.starts) : null,
          String(r.source ?? "unknown"),
          r.model ?? null,
          r.validation?.ok === false ? 0 : 1,
          r.validation?.warnings?.length ? JSON.stringify(r.validation.warnings) : null,
          jev.model ?? null,
          jev.introSplit ?? null,
          jev.introSplitConf ?? null,
          jev.breathRhythm ?? null,
          jev.breathRhythmConf ?? null
        );
      }
      await conn.query(
        `INSERT INTO default_play_script (
          question_unit_id, raw_note_hash, chunk_count, chunks_json, starts_json,
          source, model, validation_ok, validation_warnings_json,
          jev_model, jev_intro_split, jev_intro_split_conf, jev_breath_rhythm, jev_breath_rhythm_conf, is_active
        ) VALUES ${placeholders}
        ON DUPLICATE KEY UPDATE
          raw_note_hash = VALUES(raw_note_hash),
          chunk_count = VALUES(chunk_count),
          chunks_json = VALUES(chunks_json),
          starts_json = VALUES(starts_json),
          source = VALUES(source),
          model = VALUES(model),
          validation_ok = VALUES(validation_ok),
          validation_warnings_json = VALUES(validation_warnings_json),
          jev_model = VALUES(jev_model),
          jev_intro_split = VALUES(jev_intro_split),
          jev_intro_split_conf = VALUES(jev_intro_split_conf),
          jev_breath_rhythm = VALUES(jev_breath_rhythm),
          jev_breath_rhythm_conf = VALUES(jev_breath_rhythm_conf),
          is_active = 1`,
        values
      );
      saved += slice.length;
    }
    return saved;
  } finally {
    await conn.end();
  }
}

async function importJsonlToDb(dsn, jsonlPath) {
  if (!fs.existsSync(jsonlPath)) {
    throw new Error(`JSONL 파일을 찾을 수 없습니다: ${jsonlPath}`);
  }
  await ensureDefaultPlayScriptTable(dsn);
  const byId = new Map();
  for (const line of fs.readFileSync(jsonlPath, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const rec = JSON.parse(line);
      if (rec?.id != null && Array.isArray(rec.chunks)) {
        byId.set(Number(rec.id), rec);
      }
    } catch {
      // ignore malformed line
    }
  }
  const records = [...byId.values()];
  // rawNoteHash 누락 시 chunks 원문 합으로 채움 (Index-Only 는 100% 원문 동일)
  for (const r of records) {
    if (!r.rawNoteHash) r.rawNoteHash = sha256(r.chunks.join(""));
  }
  const saved = await upsertDefaultPlayScripts(dsn, records);
  console.log(`[Import] ${jsonlPath} → MariaDB default_play_script: ${saved}건 적재 완료`);
}

// ---------------- JSONL 체크포인트 입출력 ----------------

function loadCompletedIds(jsonlPath) {
  const done = new Set();
  if (!fs.existsSync(jsonlPath)) return done;
  const lines = fs.readFileSync(jsonlPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj?.id != null) done.add(Number(obj.id));
    } catch {
      // 불완전한 마지막 줄 무시
    }
  }
  return done;
}

async function appendJsonl(jsonlPath, records) {
  if (records.length === 0) return;
  await fsp.mkdir(path.dirname(jsonlPath), { recursive: true });
  const payload = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
  await fsp.appendFile(jsonlPath, payload, "utf8");
}

function loadBatchState(statePath) {
  if (!fs.existsSync(statePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(statePath, "utf8"));
  } catch {
    return {};
  }
}

async function saveBatchState(statePath, state) {
  await fsp.mkdir(path.dirname(statePath), { recursive: true });
  await fsp.writeFile(statePath, JSON.stringify(state, null, 2), "utf8");
}

// ---------------- 비용 집계 ----------------

function createCostTracker(model, isBatch) {
  const p = getGeminiPricing(model);
  const mult = isBatch ? p.batchDiscount : 1;
  const totals = {
    geminiInputPlain: 0,
    geminiInputCached: 0,
    geminiOutput: 0,
    geminiUsd: 0,
    jevInput: 0,
    jevUsd: 0,
  };
  return {
    totals,
    addGemini(usage, batch = isBatch) {
      if (!usage) return;
      const cached = usage.cachedInputTokens ?? 0;
      const plain = Math.max(0, (usage.inputTokens ?? 0) - cached);
      const out = usage.outputTokens ?? 0;
      const m = batch ? p.batchDiscount : 1;
      totals.geminiInputPlain += plain;
      totals.geminiInputCached += cached;
      totals.geminiOutput += out;
      totals.geminiUsd += ((plain * p.input + cached * p.cachedInput + out * p.output) * m) / 1e6;
    },
    addJev(inputTokens) {
      if (!inputTokens) return;
      totals.jevInput += inputTokens;
      totals.jevUsd += (inputTokens * JEV_INPUT_PRICE_PER_1M) / 1e6;
    },
    totalUsd() {
      return totals.geminiUsd + totals.jevUsd;
    },
    format() {
      return {
        geminiInputPlain: totals.geminiInputPlain,
        geminiInputCached: totals.geminiInputCached,
        geminiOutput: totals.geminiOutput,
        geminiUsd: +totals.geminiUsd.toFixed(4),
        jevInput: totals.jevInput,
        jevUsd: +totals.jevUsd.toFixed(4),
        totalUsd: +this.totalUsd().toFixed(4),
        batchMultiplier: mult,
      };
    },
  };
}

// ---------------- 메인 파이프라인 ----------------

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  loadEnvFiles(opts.envFile);

  const dsn = process.env.MARIADB_DSN || process.env.LEGACY_MARIADB_URL;
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const jevApiKey = process.env.JEV_API_KEY || process.env.JEV_KEY;
  const jevApiUrl = process.env.JEV_API_URL || "https://api.typesafe.ai/v1/systemone";
  const model = opts.model || process.env.GEMINI_MODEL || "gemini-4-hydrogen";
  const jevModel = opts.jevModel || process.env.JEV_MODEL || "jev-latest";

  if (!dsn) throw new Error("MARIADB_DSN (또는 LEGACY_MARIADB_URL) 이 .env 에 설정되어 있지 않습니다.");

  // JSONL → MariaDB default_play_script 단독 적재 모드
  if (opts.importJsonl) {
    await importJsonlToDb(dsn, opts.importJsonl);
    return;
  }

  if (!opts.dryRun && !geminiApiKey) throw new Error("GEMINI_API_KEY 가 .env 에 설정되어 있지 않습니다.");
  if (!opts.dryRun && opts.jev !== "off" && !jevApiKey) {
    throw new Error("JEV_API_KEY (또는 JEV_KEY) 가 .env 에 설정되어 있지 않습니다. (--jev=off 로 비활성화 가능)");
  }

  if (!opts.dryRun && opts.writeDb) {
    await ensureDefaultPlayScriptTable(dsn);
  }

  console.log("=== Solution Chunking Pipeline (Index-Only + Gemini Batch + Prompt Cache + JEV) ===");
  console.log({
    mode: opts.dryRun ? "dry-run" : opts.mode,
    model,
    jevMode: opts.jev,
    jevModel,
    onlyActive: opts.onlyActive,
    batchSize: opts.batchSize,
    explicitCache: opts.explicitCache,
    writeDb: !opts.dryRun && opts.writeDb,
    out: opts.out,
  });

  // 1. MariaDB 조회
  const allRows = await fetchQuestionUnits({
    dsn,
    onlyActive: opts.onlyActive,
    limit: opts.limit,
    offset: opts.offset,
    ids: opts.ids,
  });

  if (opts.overwrite && fs.existsSync(opts.out)) {
    await fsp.unlink(opts.out);
  }
  const completedIds = opts.overwrite ? new Set() : loadCompletedIds(opts.out);
  const existingDbHashes = opts.overwrite || !opts.writeDb ? new Map() : await fetchExistingDbHashes(dsn);
  const pendingRows = allRows.filter((r) => {
    if (completedIds.has(r.id)) return false;
    const dbHash = existingDbHashes.get(r.id);
    if (dbHash && dbHash === r.rawNoteHash) return false;
    return true;
  });

  console.log(
    `[DB] 조회 ${allRows.length}건 / 기완료 스킵 ${allRows.length - pendingRows.length}건 (JSONL=${completedIds.size}, DB동일해시=${existingDbHashes.size}) / 처리 대상 ${pendingRows.length}건`
  );
  if (pendingRows.length === 0) {
    console.log("처리할 문항이 없습니다. 종료합니다.");
    return;
  }

  // 2. 전수 원자 토크나이징 (100% 무손실 검증 포함)
  const prepared = pendingRows.map((row) => {
    const units = tokenizeSolution(row.rawSolution);
    if (units.join("") !== row.rawSolution) {
      throw new Error(`치명적 내부 오류: question_unit id=${row.id} 토크나이징 무손실 불변식 위반`);
    }
    return { ...row, units };
  });

  const singleUnitItems = prepared.filter((it) => it.units.length <= 1);
  const llmItems = prepared.filter((it) => it.units.length > 1);
  const totalChars = llmItems.reduce((s, it) => s + it.rawSolution.length, 0);
  const avgUnits = llmItems.length
    ? +(llmItems.reduce((s, it) => s + it.units.length, 0) / llmItems.length).toFixed(1)
    : 0;

  // 비용 추정치 출력
  const pricing = getGeminiPricing(model);
  const estInPlain = totalChars * 0.65 + llmItems.length * 60;
  const estInSys = llmItems.length * 650;
  const estOut = llmItems.length * 35;
  const estGeminiBatchUsd =
    ((estInPlain * pricing.input + estInSys * pricing.cachedInput + estOut * pricing.output) *
      pricing.batchDiscount) /
    1e6;
  const estJevUsd =
    opts.jev === "off"
      ? 0
      : ((prepared.length * 250 + totalChars * 0.65 * 1.05) *
          (opts.jev === "warnings" ? 0.2 : 1.0) *
          JEV_INPUT_PRICE_PER_1M) /
        1e6;

  console.log(
    `[Tokenize] LLM 대상 ${llmItems.length}건 (평균 ${avgUnits}조각, 총 ${totalChars.toLocaleString()}자) / 단일 조각 ${singleUnitItems.length}건`
  );
  console.log(
    `[Est. Cost] Gemini(${model}, Batch+Cache): ~$${estGeminiBatchUsd.toFixed(2)} | JEV(${opts.jev}): ~$${estJevUsd.toFixed(2)} | 합계: ~$${(estGeminiBatchUsd + estJevUsd).toFixed(2)}`
  );

  if (opts.budgetUsd != null && estGeminiBatchUsd + estJevUsd > opts.budgetUsd) {
    throw new Error(
      `추정 비용($${(estGeminiBatchUsd + estJevUsd).toFixed(2)})이 --budget-usd=$${opts.budgetUsd} 를 초과합니다.`
    );
  }

  // DRY-RUN: 규칙 기반 폴백 + 코드 검증기로 전수 검증 시뮬레이션
  if (opts.dryRun) {
    let okCount = 0;
    let errCount = 0;
    let warnCount = 0;
    for (const it of prepared) {
      const starts = fallbackStarts(it.units);
      const applied = applyStarts(it.units, starts);
      const check = validateSolutionChunks(it.rawSolution, applied.chunks);
      if (check.ok) okCount++;
      else errCount++;
      if (check.warnings.length > 0) warnCount++;
    }
    console.log(
      `[Dry-Run 완료] 총 ${prepared.length}건 검증: ok=${okCount}, errors=${errCount}, warnings=${warnCount}`
    );
    const sample = llmItems[0];
    if (sample) {
      const s = fallbackStarts(sample.units);
      const a = applyStarts(sample.units, s);
      console.log(`\n[Dry-Run 샘플 id=${sample.id} (${sample.units.length}조각 → ${a.chunks.length}호흡)]`);
      a.chunks.slice(0, 6).forEach((c, idx) => console.log(`  (${idx + 1}) ${c.replace(/\s+/g, " ").trim().slice(0, 120)}`));
    }
    return;
  }

  const cost = createCostTracker(model, opts.mode === "batch");
  const stats = {
    total: 0,
    llmOk: 0,
    realtimeRecovered: 0,
    fallbackUsed: 0,
    singleUnit: 0,
    codeWarnings: 0,
    jevChecked: 0,
    jevPass: 0,
    jevFail: 0,
  };

  // 단일 조각 문항 먼저 저장
  if (singleUnitItems.length > 0) {
    const records = singleUnitItems.map((it) => {
      const chunks = [it.rawSolution];
      const validation = validateSolutionChunks(it.rawSolution, chunks);
      stats.total++;
      stats.singleUnit++;
      return {
        id: it.id,
        rawNoteHash: it.rawNoteHash,
        source: "single_unit",
        model: null,
        starts: [0],
        chunkCount: 1,
        chunks,
        validation,
        jev: null,
        processedAt: new Date().toISOString(),
      };
    });
    await appendJsonl(opts.out, records);
    if (opts.writeDb) {
      await upsertDefaultPlayScripts(dsn, records);
    }
  }

  // 3. Explicit Context Cache 생성 (실패 시 Implicit Prefix Cache 자동 폴백)
  let cachedContentName = null;
  if (opts.explicitCache && llmItems.length > 0) {
    cachedContentName = await tryCreateGeminiCache({
      apiKey: geminiApiKey,
      model,
      ttl: opts.cacheTtl,
    });
  }

  const batchStatePath = path.join(path.dirname(opts.out), "batches.json");
  const batchState = loadBatchState(batchStatePath);

  async function finalizeAndSaveGroup(groupItems, geminiResultMap) {
    const finalized = [];

    for (const it of groupItems) {
      let res = geminiResultMap.get(String(it.id));
      let source = opts.mode === "batch" ? "gemini_batch" : "gemini_realtime";
      let applied = null;
      let validation = null;

      if (res?.ok) {
        applied = applyStarts(it.units, res.starts);
        if (applied.ok) {
          validation = validateSolutionChunks(it.rawSolution, applied.chunks);
        }
      }

      // 실패 또는 코드 검증 불통과 시 1회 Realtime 재시도
      if (!applied?.ok || !validation?.ok) {
        try {
          const retryRes = await callGeminiRealtime({
            apiKey: geminiApiKey,
            model,
            units: it.units,
            cachedContentName,
            thinkingOverride: opts.thinking,
          });
          cost.addGemini(retryRes.usage, false);
          if (retryRes.ok) {
            const retryApplied = applyStarts(it.units, retryRes.starts);
            if (retryApplied.ok) {
              const retryVal = validateSolutionChunks(it.rawSolution, retryApplied.chunks);
              if (retryVal.ok) {
                res = retryRes;
                applied = retryApplied;
                validation = retryVal;
                source = "gemini_realtime_retry";
                stats.realtimeRecovered++;
              }
            }
          }
        } catch {
          // 폴백으로 진행
        }
      }

      // 최종 실패 시 100% 무손실 규칙 기반 폴백
      if (!applied?.ok || !validation?.ok) {
        const fbStarts = fallbackStarts(it.units);
        applied = applyStarts(it.units, fbStarts);
        validation = validateSolutionChunks(it.rawSolution, applied.chunks);
        source = "rule_fallback";
        stats.fallbackUsed++;
      } else if (source !== "gemini_realtime_retry") {
        stats.llmOk++;
      }

      if (validation.warnings.length > 0) stats.codeWarnings++;
      stats.total++;

      finalized.push({
        id: it.id,
        rawSolution: it.rawSolution,
        record: {
          id: it.id,
          rawNoteHash: it.rawNoteHash,
          source,
          model: res?.modelVersion ?? model,
          starts: applied.starts,
          chunkCount: applied.chunks.length,
          chunks: applied.chunks,
          validation,
          jev: null,
          processedAt: new Date().toISOString(),
        },
      });
    }

    // 4. JEV 2차 품질 검수
    const jevTargets =
      opts.jev === "all"
        ? finalized
        : opts.jev === "warnings"
          ? finalized.filter((f) => f.record.validation.warnings.length > 0 || f.record.source === "rule_fallback")
          : [];

    if (jevTargets.length > 0) {
      await runPool(jevTargets, opts.jevConcurrency, async (f) => {
        const jevRes = await verifyWithJev({
          apiKey: jevApiKey,
          apiUrl: jevApiUrl,
          jevModel,
          id: f.id,
          rawSolution: f.rawSolution,
          chunks: f.record.chunks,
        });
        f.record.jev = jevRes;
        cost.addJev(jevRes.inputTokens);
        stats.jevChecked++;
        if (jevRes.ok && jevRes.introSplit === "pass" && jevRes.breathRhythm === "good") {
          stats.jevPass++;
        } else {
          stats.jevFail++;
        }
      });
    }

    const recordsToSave = finalized.map((f) => f.record);
    await appendJsonl(opts.out, recordsToSave);
    if (opts.writeDb) {
      await upsertDefaultPlayScripts(dsn, recordsToSave);
    }
  }

  try {
    if (opts.mode === "realtime") {
      // Realtime 모드 (파일럿용)
      const slices = [];
      for (let i = 0; i < llmItems.length; i += opts.batchSize) {
        slices.push(llmItems.slice(i, i + opts.batchSize));
      }
      for (let sIdx = 0; sIdx < slices.length; sIdx++) {
        const group = slices[sIdx];
        const map = new Map();
        await runPool(group, opts.realtimeConcurrency, async (it) => {
          try {
            const res = await callGeminiRealtime({
              apiKey: geminiApiKey,
              model,
              units: it.units,
              cachedContentName,
              thinkingOverride: opts.thinking,
            });
            cost.addGemini(res.usage, false);
            map.set(String(it.id), res);
          } catch (err) {
            map.set(String(it.id), { ok: false, error: err.message });
          }
        });
        await finalizeAndSaveGroup(group, map);
        console.log(
          `[Realtime ${sIdx + 1}/${slices.length}] 누적 ${stats.total}건 | 비용 $${cost.totalUsd().toFixed(4)}`
        );
        if (opts.budgetUsd != null && cost.totalUsd() >= opts.budgetUsd) {
          console.warn(`[Budget] 상한($${opts.budgetUsd}) 도달로 중단합니다.`);
          break;
        }
      }
    } else {
      // Batch API 모드 (50% 할인 + Prompt Caching)
      const totalBatches = Math.ceil(llmItems.length / opts.batchSize);
      for (let b = 0; b < totalBatches; b++) {
        const group = llmItems.slice(b * opts.batchSize, (b + 1) * opts.batchSize);
        const sig = `${model}:${group[0].id}-${group[group.length - 1].id}:${group.length}`;

        let batchName = batchState[sig]?.batchName;
        if (!batchName) {
          console.log(
            `[Batch ${b + 1}/${totalBatches}] 제출 중... (${group.length}건, id ${group[0].id}~${group[group.length - 1].id})`
          );
          batchName = await submitGeminiBatch({
            apiKey: geminiApiKey,
            model,
            items: group,
            cachedContentName,
            thinkingOverride: opts.thinking,
            batchTag: `${b + 1}of${totalBatches}`,
          });
          batchState[sig] = { batchName, submittedAt: new Date().toISOString(), count: group.length };
          await saveBatchState(batchStatePath, batchState);
          console.log(`  → 제출 완료: ${batchName}`);
        } else {
          console.log(`[Batch ${b + 1}/${totalBatches}] 기존 배치 재개: ${batchName}`);
        }

        const polled = await pollGeminiBatch({
          apiKey: geminiApiKey,
          batchName,
          pollMs: opts.pollMs,
        });

        for (const res of polled.responses.values()) {
          cost.addGemini(res.usage, true);
        }

        await finalizeAndSaveGroup(group, polled.responses);
        delete batchState[sig];
        await saveBatchState(batchStatePath, batchState);

        console.log(
          `[Batch ${b + 1}/${totalBatches} 완료] 누적 ${stats.total}건 | LLM성공=${stats.llmOk} | 재시도복구=${stats.realtimeRecovered} | 폴백=${stats.fallbackUsed} | JEV(pass/fail)=${stats.jevPass}/${stats.jevFail} | 누적비용=$${cost.totalUsd().toFixed(4)}`
        );

        if (opts.budgetUsd != null && cost.totalUsd() >= opts.budgetUsd) {
          console.warn(`[Budget] 상한($${opts.budgetUsd}) 도달로 중단합니다.`);
          break;
        }
      }
    }
  } finally {
    await deleteGeminiCache(geminiApiKey, cachedContentName);
  }

  console.log("\n=== 최종 완료 요약 ===");
  console.log({ stats, cost: cost.format(), outputFile: opts.out });
}

main().catch((err) => {
  console.error("[ERROR]", err);
  process.exit(1);
});
