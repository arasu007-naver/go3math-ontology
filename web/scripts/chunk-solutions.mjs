#!/usr/bin/env node
// MariaDB mathdb.question_units 전체 풀이(raw_note_statement) 호흡 단위 청킹 파이프라인
// 기본 조합: Index-Only + claude-sonnet-5-5 Message Batches (50% 할인) + Prompt Cache + 코드 검증 + JEV 전수 검수
// 결과 저장: JSONL 체크포인트 + MariaDB mathdb.default_play_script 자동 UPSERT
//
// ⚠️ Windows PowerShell 에서는 `npm run ... -- --limit=50` 의 `--` 가 먹힐 수 있으므로
//    반드시 아래와 같이 `node scripts/chunk-solutions.mjs ...` 로 직접 실행하세요 (web/ 디렉토리 기준):
//
//   1) 드라이런 (API 호출 0, 잔여 건수·토크나이징·코드검증·비용 추정):
//      node scripts/chunk-solutions.mjs --dry-run
//   2) 파일럿 50건 (실시간 모드 + Claude 캐시 + JEV 전수 + DB 저장):
//      node scripts/chunk-solutions.mjs --mode=realtime --limit=50 --jev=all
//   3) 전수 배치 실행 (Index-Only + Claude Message Batches 50% + 캐시 + JEV 전수 + DB 저장):
//      node scripts/chunk-solutions.mjs --mode=batch --all --jev=all --budget-usd=15
//   4) 이미 생성된 JSONL 을 MariaDB default_play_script 에 일괄 적재:
//      node scripts/chunk-solutions.mjs --import-jsonl=../output/solution-chunks/results.jsonl

import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  CHUNKER_RESPONSE_SCHEMA,
  CHUNKER_SYSTEM_PROMPT,
  CLAUDE_RESPONSE_SCHEMA,
  applyStarts,
  buildJevQualityBody,
  buildUserPrompt,
  enforceIntroSplits,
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
const Anthropic = require("@anthropic-ai/sdk").default;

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

const MODEL_PRICING = {
  // Anthropic Claude
  "claude-sonnet-5-5": { input: 2.0, output: 10.0, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 },
  "claude-sonnet-4-5": { input: 3.0, output: 15.0, cachedInput: 0.3, cacheWrite: 3.75, batchDiscount: 0.5 },
  "claude-haiku-4-5": { input: 0.8, output: 4.0, cachedInput: 0.08, cacheWrite: 1.0, batchDiscount: 0.5 },
  // Google Gemini
  "gemini-4-hydrogen": { input: 1.5, output: 7.5, cachedInput: 0.075, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-4-argon": { input: 2.0, output: 10.0, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3-flash": { input: 0.5, output: 3.0, cachedInput: 0.05, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-2.5-flash": { input: 0.3, output: 2.5, cachedInput: 0.03, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-2.5-flash-lite": { input: 0.1, output: 0.4, cachedInput: 0.01, cacheWrite: 0, batchDiscount: 0.5 },
};
const JEV_INPUT_PRICE_PER_1M = 0.042; // 출력 무료

function getModelPricing(provider, model) {
  if (MODEL_PRICING[model]) return MODEL_PRICING[model];
  const hit = Object.entries(MODEL_PRICING).find(([k]) => model.startsWith(k));
  if (hit) return hit[1];
  return provider === "claude"
    ? MODEL_PRICING["claude-sonnet-5-5"]
    : MODEL_PRICING["gemini-4-hydrogen"];
}

// ---------------- CLI 인자 파싱 ----------------

function parseArgs(argv) {
  const opts = {
    envFile: null,
    provider: "claude", // 기본: claude (claude-sonnet-5-5) | gemini
    mode: "batch", // batch | realtime
    model: null, // 기본: claude -> CLAUDE_MODEL||'claude-sonnet-5-5', gemini -> GEMINI_MODEL||'gemini-2.5-flash'
    jev: "all", // all | warnings | off
    jevModel: null,
    onlyActive: false,
    all: false, // 전수 실행 명시 플래그 (PowerShell `--` 누락 사고 방지 가드)
    limit: null,
    offset: 0,
    ids: null,
    batchSize: 1000, // Claude Message Batches 1회당 요청 수 (프롬프트 캐시 적중률 극대화)
    pollMs: 15000,
    realtimeConcurrency: 5,
    jevConcurrency: 5,
    claudeCache: true, // system prompt cache_control: ephemeral
    claudeMaxTokens: 512,
    thinking: null,
    out: path.join(REPO_DIR, "output", "solution-chunks", "results.jsonl"),
    dryRun: false,
    overwrite: false,
    writeDb: true,
    importJsonl: null,
    budgetUsd: null,
  };

  for (const arg of argv) {
    if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--all") opts.all = true;
    else if (arg === "--only-active") opts.onlyActive = true;
    else if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--write-db") opts.writeDb = true;
    else if (arg === "--no-write-db") opts.writeDb = false;
    else if (arg === "--no-cache") opts.claudeCache = false;
    else if (arg.startsWith("--env=")) opts.envFile = arg.slice(6);
    else if (arg.startsWith("--provider=")) opts.provider = arg.slice(11).toLowerCase();
    else if (arg.startsWith("--mode=")) opts.mode = arg.slice(7).toLowerCase();
    else if (arg.startsWith("--model=")) opts.model = arg.slice(8);
    else if (arg.startsWith("--jev=")) opts.jev = arg.slice(6).toLowerCase();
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
    else if (arg.startsWith("--thinking=")) opts.thinking = arg.slice(11);
    else if (arg.startsWith("--out=")) opts.out = path.resolve(process.cwd(), arg.slice(6));
    else if (arg.startsWith("--import-jsonl=")) opts.importJsonl = path.resolve(process.cwd(), arg.slice(15));
    else if (arg.startsWith("--budget-usd=")) opts.budgetUsd = Number(arg.slice(13));
    else if (arg === "--help" || arg === "-h") {
      console.log(`
사용법 (Windows PowerShell 에서는 node 직접 실행 권장):
  node scripts/chunk-solutions.mjs [옵션]

필수 범위 옵션 (유료 실행 시 하나 이상 필수 — 실수 전수 실행 방지):
  --limit=N                최대 N건만 처리 (파일럿용)
  --ids=1,2,3              특정 question_units.id 만 처리
  --all                    전체 미처리 문항 실행

주요 옵션:
  --dry-run                API 호출 없이 DB 조회·토크나이징·코드검증·비용추정만 실행
  --provider=claude|gemini 모델 공급자 (기본: claude)
  --model=<name>           모델명 (기본: claude-sonnet-5-5 / gemini-2.5-flash)
  --mode=batch|realtime    호출 모드 (기본: batch, 50% 할인)
  --jev=all|warnings|off   JEV 2차 품질 검수 범위 (기본: all)
  --only-active            is_on = 1 인 활성 문항만 대상
  --batch-size=1000        Batch 1회당 요청 수 (기본: 1000)
  --poll-ms=15000          Batch 상태 폴링 간격 ms (기본: 15000)
  --no-cache               Claude 프롬프트 캐시 비활성화
  --no-write-db            MariaDB default_play_script 저장 건너뛰기
  --import-jsonl=<path>    기존 JSONL 파일을 MariaDB default_play_script 로 일괄 적재
  --budget-usd=15          추정/누적 비용 상한(USD) 초과 시 중단
  --out=<path>             결과 JSONL 경로 (기본: ../output/solution-chunks/results.jsonl)
  --overwrite              기존 DB/JSONL 기록 무시하고 다시 실행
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

// ---------------- Provider 1: Anthropic Claude (Prompt Cache + Message Batches) ----------------

const claudeCustomId = (id) => `q${id}`;

function buildClaudeParams({ units, model, enableCache, maxTokens }) {
  // claude-sonnet-5-5 는 temperature 를 받지 않으며, output_config.format.json_schema 로 JSON 강제
  // effort: 'low' + thinking_tokens = 0 실측 확인됨
  const sysBlock = {
    type: "text",
    text: CHUNKER_SYSTEM_PROMPT,
    ...(enableCache ? { cache_control: { type: "ephemeral" } } : {}),
  };
  return {
    model,
    max_tokens: maxTokens,
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: CLAUDE_RESPONSE_SCHEMA },
    },
    system: [sysBlock],
    messages: [{ role: "user", content: buildUserPrompt(units) }],
  };
}

function extractClaudeResponse(msg, fallbackModel) {
  const u = msg?.usage ?? {};
  const cacheRead = u.cache_read_input_tokens ?? 0;
  const cacheWrite = u.cache_creation_input_tokens ?? 0;
  const plainInput = u.input_tokens ?? 0;
  const usage = {
    inputTokens: plainInput + cacheRead + cacheWrite,
    cachedInputTokens: cacheRead,
    cacheWriteTokens: cacheWrite,
    outputTokens: u.output_tokens ?? 0,
    thinkingTokens: u.output_tokens_details?.thinking_tokens ?? 0,
  };
  if (msg?.stop_reason === "refusal" || msg?.stop_reason === "max_tokens") {
    return { ok: false, error: `claude_${msg.stop_reason}`, usage, modelVersion: msg?.model ?? fallbackModel };
  }
  const text = (msg?.content ?? [])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  try {
    const parsed = JSON.parse(text);
    return { ok: true, starts: parsed?.starts, usage, modelVersion: msg?.model ?? fallbackModel };
  } catch (e) {
    return { ok: false, error: `json_parse_error:${e.message}`, usage, modelVersion: msg?.model ?? fallbackModel };
  }
}

async function callClaudeRealtime({ client, model, units, enableCache, maxTokens }) {
  const msg = await client.messages.create(buildClaudeParams({ units, model, enableCache, maxTokens }));
  return extractClaudeResponse(msg, model);
}

async function submitClaudeBatch({ client, model, items, enableCache, maxTokens }) {
  const requests = items.map((it) => ({
    custom_id: claudeCustomId(it.id),
    params: buildClaudeParams({ units: it.units, model, enableCache, maxTokens }),
  }));
  const created = await client.messages.batches.create({ requests });
  if (!created?.id) throw new Error("Anthropic Message Batch id 가 없습니다.");
  return created.id;
}

async function pollClaudeBatch({ client, batchId, items, model, pollMs }) {
  while (true) {
    const status = await client.messages.batches.retrieve(batchId);
    const counts = status?.request_counts ?? {};
    if (status?.processing_status === "ended") {
      const byCustom = new Map(items.map((it) => [claudeCustomId(it.id), it]));
      const map = new Map();
      for await (const r of await client.messages.batches.results(batchId)) {
        const it = byCustom.get(r.custom_id);
        if (!it) continue;
        if (r.result?.type === "succeeded" && r.result.message) {
          map.set(String(it.id), extractClaudeResponse(r.result.message, model));
        } else {
          const errDetail = r.result?.error?.error?.message ?? r.result?.type ?? "claude_batch_failed";
          map.set(String(it.id), {
            ok: false,
            error: String(errDetail).slice(0, 200),
            usage: { inputTokens: 0, cachedInputTokens: 0, cacheWriteTokens: 0, outputTokens: 0, thinkingTokens: 0 },
          });
        }
      }
      return { ok: true, state: "ended", responses: map };
    }
    console.log(
      `  [Claude Batch Poll] ${batchId} → ${status?.processing_status} (processing=${counts.processing ?? "?"}, succeeded=${counts.succeeded ?? 0}, errored=${counts.errored ?? 0}) (${pollMs / 1000}s 후 재확인)`
    );
    await sleep(pollMs);
  }
}

// ---------------- Provider 2: Google Gemini (Batch + Realtime, 선택 사용) ----------------

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

function buildGeminiThinkingConfig(model, override) {
  if (override === "off" || override === "0") return { thinkingBudget: 0 };
  if (override) {
    return model.startsWith("gemini-2.5")
      ? { thinkingBudget: Number(override) || 0 }
      : { thinkingLevel: override };
  }
  return model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingBudget: 0 };
}

function buildGeminiRequestBody({ units, model, thinkingOverride }) {
  return {
    systemInstruction: { parts: [{ text: CHUNKER_SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: buildUserPrompt(units) }] }],
    generationConfig: {
      temperature: 0,
      thinkingConfig: buildGeminiThinkingConfig(model, thinkingOverride),
      responseMimeType: "application/json",
      responseSchema: CHUNKER_RESPONSE_SCHEMA,
    },
  };
}

function extractGeminiResponse(resp, fallbackModel) {
  const text = resp?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const u = resp?.usageMetadata ?? {};
  const thinking = u.thoughtsTokenCount ?? 0;
  const usage = {
    inputTokens: u.promptTokenCount ?? 0,
    cachedInputTokens: u.cachedContentTokenCount ?? 0,
    cacheWriteTokens: 0,
    outputTokens: (u.candidatesTokenCount ?? 0) + thinking,
    thinkingTokens: thinking,
  };
  try {
    const parsed = JSON.parse(text);
    return { ok: true, starts: parsed?.starts, usage, modelVersion: resp?.modelVersion ?? fallbackModel };
  } catch (e) {
    return { ok: false, error: `json_parse_error:${e.message}`, usage, modelVersion: resp?.modelVersion ?? fallbackModel };
  }
}

async function callGeminiRealtime({ apiKey, model, units, thinkingOverride }) {
  const resp = await withRetry(() =>
    fetchJson(`${GEMINI_BASE}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey },
      body: buildGeminiRequestBody({ units, model, thinkingOverride }),
      timeoutMs: 60000,
    })
  );
  return extractGeminiResponse(resp, model);
}

async function submitGeminiBatch({ apiKey, model, items, thinkingOverride, batchTag }) {
  const requests = items.map((it) => ({
    request: buildGeminiRequestBody({ units: it.units, model, thinkingOverride }),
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

async function pollGeminiBatch({ apiKey, batchName, model, pollMs }) {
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
          map.set(key, extractGeminiResponse(item.response, model));
        } else {
          map.set(key, {
            ok: false,
            error: item?.error?.message ?? "batch_item_failed",
            usage: { inputTokens: 0, cachedInputTokens: 0, cacheWriteTokens: 0, outputTokens: 0, thinkingTokens: 0 },
          });
        }
      }
      return { ok: true, state, responses: map };
    }
    console.log(`  [Gemini Batch Poll] ${batchName} → ${state} (${pollMs / 1000}s 후 재확인)`);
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
  for (const line of fs.readFileSync(jsonlPath, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj?.id != null) done.add(Number(obj.id));
    } catch {
      // ignore malformed line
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

function createCostTracker(provider, model, isBatch) {
  const p = getModelPricing(provider, model);
  const totals = {
    inputPlain: 0,
    inputCacheRead: 0,
    inputCacheWrite: 0,
    output: 0,
    thinking: 0,
    llmUsd: 0,
    jevInput: 0,
    jevUsd: 0,
  };
  return {
    totals,
    addLlm(usage, batch = isBatch) {
      if (!usage) return;
      const cacheRead = usage.cachedInputTokens ?? 0;
      const cacheWrite = usage.cacheWriteTokens ?? 0;
      const plain = Math.max(0, (usage.inputTokens ?? 0) - cacheRead - cacheWrite);
      const out = usage.outputTokens ?? 0;
      const m = batch ? p.batchDiscount : 1;
      totals.inputPlain += plain;
      totals.inputCacheRead += cacheRead;
      totals.inputCacheWrite += cacheWrite;
      totals.output += out;
      totals.thinking += usage.thinkingTokens ?? 0;
      totals.llmUsd +=
        ((plain * p.input + cacheRead * p.cachedInput + cacheWrite * p.cacheWrite + out * p.output) * m) / 1e6;
    },
    addJev(inputTokens) {
      if (!inputTokens) return;
      totals.jevInput += inputTokens;
      totals.jevUsd += (inputTokens * JEV_INPUT_PRICE_PER_1M) / 1e6;
    },
    totalUsd() {
      return totals.llmUsd + totals.jevUsd;
    },
    cacheHitPct() {
      const denom = totals.inputCacheRead + totals.inputCacheWrite;
      return denom > 0 ? +((totals.inputCacheRead / denom) * 100).toFixed(1) : 0;
    },
    format() {
      return {
        inputPlain: totals.inputPlain,
        inputCacheRead: totals.inputCacheRead,
        inputCacheWrite: totals.inputCacheWrite,
        cacheHitPct: this.cacheHitPct(),
        output: totals.output,
        thinking: totals.thinking,
        llmUsd: +totals.llmUsd.toFixed(4),
        jevInput: totals.jevInput,
        jevUsd: +totals.jevUsd.toFixed(4),
        totalUsd: +this.totalUsd().toFixed(4),
      };
    },
  };
}

// ---------------- 메인 파이프라인 ----------------

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  loadEnvFiles(opts.envFile);

  const dsn = process.env.MARIADB_DSN || process.env.LEGACY_MARIADB_URL;
  if (!dsn) throw new Error("MARIADB_DSN (또는 LEGACY_MARIADB_URL) 이 .env 에 설정되어 있지 않습니다.");

  // JSONL 단독 적재 모드
  if (opts.importJsonl) {
    await importJsonlToDb(dsn, opts.importJsonl);
    return;
  }

  // 안전 가드: PowerShell `--` 누락 등으로 인자 없이 전수 유료 실행되는 사고 원천 차단
  const hasExplicitScope = opts.all || opts.limit != null || (opts.ids && opts.ids.length > 0);
  if (!opts.dryRun && !hasExplicitScope) {
    console.error(
      [
        "[안전 중단] 실행 범위(--limit=N, --ids=..., 또는 --all)가 지정되지 않았습니다.",
        "Windows PowerShell 에서 `npm run chunk:solutions -- ...` 실행 시 `--` 가 누락되어 인자가 전달되지 않을 수 있습니다.",
        "아래처럼 `node` 로 직접 실행해 주세요 (web/ 디렉토리 기준):",
        "  • 파일럿 50건: node scripts/chunk-solutions.mjs --mode=realtime --limit=50 --jev=all",
        "  • 잔여 전수 배치: node scripts/chunk-solutions.mjs --mode=batch --all --jev=all --budget-usd=15",
      ].join("\n")
    );
    process.exit(2);
  }

  const provider = opts.provider;
  if (provider !== "claude" && provider !== "gemini") {
    throw new Error(`지원하지 않는 --provider=${provider} (claude | gemini 중 선택)`);
  }

  const model =
    opts.model ||
    (provider === "claude"
      ? process.env.CLAUDE_MODEL || "claude-sonnet-5-5"
      : process.env.GEMINI_MODEL || "gemini-2.5-flash");

  const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const jevApiKey = process.env.JEV_API_KEY || process.env.JEV_KEY;
  const jevApiUrl = process.env.JEV_API_URL || "https://api.typesafe.ai/v1/systemone";
  const jevModel = opts.jevModel || process.env.JEV_MODEL || "jev-latest";

  if (!opts.dryRun && provider === "claude" && !anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY 가 .env 에 설정되어 있지 않습니다.");
  }
  if (!opts.dryRun && provider === "gemini" && !geminiApiKey) {
    throw new Error("GEMINI_API_KEY 가 .env 에 설정되어 있지 않습니다.");
  }
  if (!opts.dryRun && opts.jev !== "off" && !jevApiKey) {
    throw new Error("JEV_API_KEY (또는 JEV_KEY) 가 .env 에 설정되어 있지 않습니다. (--jev=off 로 비활성화 가능)");
  }

  if (!opts.dryRun && opts.writeDb) {
    await ensureDefaultPlayScriptTable(dsn);
  }

  console.log("=== Solution Chunking Pipeline (Index-Only + Batch + Prompt Cache + JEV) ===");
  console.log({
    provider,
    model,
    mode: opts.dryRun ? "dry-run" : opts.mode,
    jevMode: opts.jev,
    jevModel,
    onlyActive: opts.onlyActive,
    batchSize: opts.batchSize,
    claudeCache: provider === "claude" ? opts.claudeCache : "n/a",
    writeDb: !opts.dryRun && opts.writeDb,
    out: opts.out,
  });

  // 1. MariaDB 조회 + 기완료(DB 동일 해시 / JSONL) 스킵
  const existingDbHashes = opts.overwrite || !opts.writeDb ? new Map() : await fetchExistingDbHashes(dsn);
  const completedIds = opts.overwrite ? new Set() : loadCompletedIds(opts.out);

  // --limit=N 지정 시, 이미 완료된 항목을 제외하고 실제 미처리 대상에서 N건을 자름
  const allRows = await fetchQuestionUnits({
    dsn,
    onlyActive: opts.onlyActive,
    limit: null,
    offset: 0,
    ids: opts.ids,
  });

  let pendingRows = allRows.filter((r) => {
    if (completedIds.has(r.id)) return false;
    const dbHash = existingDbHashes.get(r.id);
    if (dbHash && dbHash === r.rawNoteHash) return false;
    return true;
  });

  const totalPendingBeforeLimit = pendingRows.length;
  if (opts.offset > 0) pendingRows = pendingRows.slice(opts.offset);
  if (opts.limit != null && Number.isFinite(opts.limit)) {
    pendingRows = pendingRows.slice(0, opts.limit);
  }

  console.log(
    `[DB] 전체 풀이 ${allRows.length}건 / 기완료 스킵 ${allRows.length - totalPendingBeforeLimit}건 (DB동일해시=${existingDbHashes.size}, JSONL=${completedIds.size}) / 이번 실행 대상 ${pendingRows.length}건`
  );
  if (pendingRows.length === 0) {
    console.log("처리할 문항이 없습니다. 종료합니다.");
    return;
  }

  // 2. 전수 원자 토크나이징 (100% 무손실 불변식 확인)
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

  // 실측 기반 비용 추정 (claude-sonnet-5-5 실측: cache_read=2011, user≈0.85 tok/자, out≈25 tok, thinking=0)
  const pricing = getModelPricing(provider, model);
  const batchMult = opts.mode === "batch" ? pricing.batchDiscount : 1;
  const estUserTok = totalChars * (provider === "claude" ? 0.85 : 0.72) + llmItems.length * 60;
  const estSysTok = llmItems.length * (provider === "claude" ? 2011 : 1220);
  const estOutTok = llmItems.length * (provider === "claude" ? 25 : model.startsWith("gemini-4") ? 380 : 35);
  const estLlmUsd =
    provider === "claude" && opts.claudeCache
      ? ((estUserTok * pricing.input + estSysTok * pricing.cachedInput + estOutTok * pricing.output) * batchMult) / 1e6
      : (((estUserTok + estSysTok) * pricing.input + estOutTok * pricing.output) * batchMult) / 1e6;
  const estJevUsd =
    opts.jev === "off"
      ? 0
      : ((prepared.length * 250 + totalChars * 0.72 * 1.05) *
          (opts.jev === "warnings" ? 0.2 : 1.0) *
          JEV_INPUT_PRICE_PER_1M) /
        1e6;

  console.log(
    `[Tokenize] LLM 대상 ${llmItems.length}건 (평균 ${avgUnits}조각, 총 ${totalChars.toLocaleString()}자) / 단일 조각 ${singleUnitItems.length}건`
  );
  console.log(
    `[Est. Cost] ${provider}(${model}, ${opts.mode}${provider === "claude" && opts.claudeCache ? "+cache" : ""}): ~$${estLlmUsd.toFixed(2)} | JEV(${opts.jev}): ~$${estJevUsd.toFixed(2)} | 합계: ~$${(estLlmUsd + estJevUsd).toFixed(2)}`
  );

  if (opts.budgetUsd != null && estLlmUsd + estJevUsd > opts.budgetUsd) {
    throw new Error(
      `추정 비용($${(estLlmUsd + estJevUsd).toFixed(2)})이 --budget-usd=$${opts.budgetUsd} 를 초과합니다.`
    );
  }

  if (opts.dryRun) {
    let okCount = 0;
    let errCount = 0;
    let warnCount = 0;
    for (const it of prepared) {
      const applied = applyStarts(it.units, fallbackStarts(it.units));
      const check = validateSolutionChunks(it.rawSolution, applied.chunks);
      if (check.ok) okCount++;
      else errCount++;
      if (check.warnings.length > 0) warnCount++;
    }
    console.log(
      `[Dry-Run 완료] 총 ${prepared.length}건 검증: ok=${okCount}, errors=${errCount}, warnings=${warnCount}`
    );
    return;
  }

  const claudeClient =
    provider === "claude" ? new Anthropic({ apiKey: anthropicApiKey, maxRetries: 4, timeout: 120000 }) : null;

  const cost = createCostTracker(provider, model, opts.mode === "batch");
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
    if (opts.writeDb) await upsertDefaultPlayScripts(dsn, records);
  }

  const batchStatePath = path.join(path.dirname(opts.out), "batches.json");
  const batchState = loadBatchState(batchStatePath);

  async function callSingleRealtime(units) {
    if (provider === "claude") {
      return callClaudeRealtime({
        client: claudeClient,
        model,
        units,
        enableCache: opts.claudeCache,
        maxTokens: opts.claudeMaxTokens,
      });
    }
    return callGeminiRealtime({
      apiKey: geminiApiKey,
      model,
      units,
      thinkingOverride: opts.thinking,
    });
  }

  async function finalizeAndSaveGroup(groupItems, llmResultMap) {
    const finalized = [];
    const primarySource =
      provider === "claude"
        ? opts.mode === "batch"
          ? "claude_batch"
          : "claude_realtime"
        : opts.mode === "batch"
          ? "gemini_batch"
          : "gemini_realtime";

    for (const it of groupItems) {
      let res = llmResultMap.get(String(it.id));
      let source = primarySource;
      let applied = null;
      let validation = null;

      if (res?.ok) {
        const checked = applyStarts(it.units, res.starts);
        if (checked.ok) {
          applied = applyStarts(it.units, enforceIntroSplits(it.units, checked.starts));
          if (applied.ok) validation = validateSolutionChunks(it.rawSolution, applied.chunks);
        }
      }

      // 실패 또는 코드 검증 불통과 시 1회 Realtime 재시도
      if (!applied?.ok || !validation?.ok) {
        try {
          const retryRes = await callSingleRealtime(it.units);
          cost.addLlm(retryRes.usage, false);
          if (retryRes.ok) {
            const retryChecked = applyStarts(it.units, retryRes.starts);
            if (retryChecked.ok) {
              const retryApplied = applyStarts(it.units, enforceIntroSplits(it.units, retryChecked.starts));
              if (retryApplied.ok) {
                const retryVal = validateSolutionChunks(it.rawSolution, retryApplied.chunks);
                if (retryVal.ok) {
                  res = retryRes;
                  applied = retryApplied;
                  validation = retryVal;
                  source = `${provider}_realtime_retry`;
                  stats.realtimeRecovered++;
                }
              }
            }
          }
        } catch {
          // 폴백으로 진행
        }
      }

      // 최종 실패 시 100% 무손실 규칙 기반 폴백
      if (!applied?.ok || !validation?.ok) {
        applied = applyStarts(it.units, fallbackStarts(it.units));
        validation = validateSolutionChunks(it.rawSolution, applied.chunks);
        source = "rule_fallback";
        stats.fallbackUsed++;
      } else if (!source.endsWith("_retry")) {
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
        const introOk = jevRes.introSplit === "pass" || jevRes.introSplit === "not_applicable";
        if (jevRes.ok && introOk && jevRes.breathRhythm === "good") {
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

  if (opts.mode === "realtime") {
    const slices = [];
    for (let i = 0; i < llmItems.length; i += opts.batchSize) {
      slices.push(llmItems.slice(i, i + opts.batchSize));
    }
    for (let sIdx = 0; sIdx < slices.length; sIdx++) {
      const group = slices[sIdx];
      const map = new Map();
      // 첫 1건은 프롬프트 캐시 워밍업을 위해 먼저 호출 (이후 동시 호출 시 100% 캐시 히트)
      if (provider === "claude" && opts.claudeCache && group.length > 1) {
        const first = group[0];
        try {
          const res = await callSingleRealtime(first.units);
          cost.addLlm(res.usage, false);
          map.set(String(first.id), res);
        } catch (err) {
          map.set(String(first.id), { ok: false, error: err.message });
        }
      }
      const rest = map.size > 0 ? group.slice(1) : group;
      await runPool(rest, opts.realtimeConcurrency, async (it) => {
        try {
          const res = await callSingleRealtime(it.units);
          cost.addLlm(res.usage, false);
          map.set(String(it.id), res);
        } catch (err) {
          map.set(String(it.id), { ok: false, error: err.message });
        }
      });
      await finalizeAndSaveGroup(group, map);
      console.log(
        `[Realtime ${sIdx + 1}/${slices.length}] 누적 ${stats.total}건 | LLM성공=${stats.llmOk} | 캐시적중=${cost.cacheHitPct()}% | JEV(pass/fail)=${stats.jevPass}/${stats.jevFail} | 누적비용=$${cost.totalUsd().toFixed(4)}`
      );
      if (opts.budgetUsd != null && cost.totalUsd() >= opts.budgetUsd) {
        console.warn(`[Budget] 상한($${opts.budgetUsd}) 도달로 중단합니다.`);
        break;
      }
    }
  } else {
    const totalBatches = Math.ceil(llmItems.length / opts.batchSize);
    for (let b = 0; b < totalBatches; b++) {
      const group = llmItems.slice(b * opts.batchSize, (b + 1) * opts.batchSize);
      const sig = `${provider}:${model}:${group[0].id}-${group[group.length - 1].id}:${group.length}`;

      let batchId = batchState[sig]?.batchId;
      if (!batchId) {
        console.log(
          `[Batch ${b + 1}/${totalBatches}] 제출 중... (${provider}/${model}, ${group.length}건, id ${group[0].id}~${group[group.length - 1].id})`
        );
        batchId =
          provider === "claude"
            ? await submitClaudeBatch({
                client: claudeClient,
                model,
                items: group,
                enableCache: opts.claudeCache,
                maxTokens: opts.claudeMaxTokens,
              })
            : await submitGeminiBatch({
                apiKey: geminiApiKey,
                model,
                items: group,
                thinkingOverride: opts.thinking,
                batchTag: `${b + 1}of${totalBatches}`,
              });
        batchState[sig] = { batchId, provider, model, submittedAt: new Date().toISOString(), count: group.length };
        await saveBatchState(batchStatePath, batchState);
        console.log(`  → 제출 완료: ${batchId}`);
      } else {
        console.log(`[Batch ${b + 1}/${totalBatches}] 기존 배치 재개: ${batchId}`);
      }

      const polled =
        provider === "claude"
          ? await pollClaudeBatch({ client: claudeClient, batchId, items: group, model, pollMs: opts.pollMs })
          : await pollGeminiBatch({ apiKey: geminiApiKey, batchName: batchId, model, pollMs: opts.pollMs });

      for (const res of polled.responses.values()) {
        cost.addLlm(res.usage, true);
      }

      await finalizeAndSaveGroup(group, polled.responses);
      delete batchState[sig];
      await saveBatchState(batchStatePath, batchState);

      console.log(
        `[Batch ${b + 1}/${totalBatches} 완료] 누적 ${stats.total}건 | LLM성공=${stats.llmOk} | 재시도=${stats.realtimeRecovered} | 폴백=${stats.fallbackUsed} | 캐시적중=${cost.cacheHitPct()}% | JEV(pass/fail)=${stats.jevPass}/${stats.jevFail} | 누적비용=$${cost.totalUsd().toFixed(4)}`
      );

      if (opts.budgetUsd != null && cost.totalUsd() >= opts.budgetUsd) {
        console.warn(`[Budget] 상한($${opts.budgetUsd}) 도달로 중단합니다.`);
        break;
      }
    }
  }

  console.log("\n=== 최종 완료 요약 ===");
  console.log({ stats, cost: cost.format(), outputFile: opts.out });
}

main().catch((err) => {
  console.error("[ERROR]", err);
  process.exit(1);
});
