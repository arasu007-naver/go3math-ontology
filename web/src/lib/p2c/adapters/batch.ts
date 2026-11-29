import Anthropic from "@anthropic-ai/sdk";
import { HttpError, errorText, postJson } from "../../server/selectors/common.ts";
import { withRetry } from "../../e2c/retry.ts";
import { buildClaudeParams, claudeModel, claudeUsage, type ClaudeMessage } from "./claude.ts";
import { buildGeminiBody, geminiModel, geminiUsage, type Post } from "./gemini.ts";
import { parseExtract } from "./parse.ts";
import type { Extractor, ExtractInput, ExtractOutput } from "../types.ts";

// 추출 Batch(D6): Anthropic Message Batches, Gemini batchGenerateContent(inline). 50% 할인.
// Batch 는 1회 재요청을 하지 않는다. 실패·스키마 위반 항목은 결과에 넣지 않고, 러너가 realtime 으로 다시 부른다.
export type BatchItem = { key: string; input: ExtractInput }; // key = problemId
export type BatchPoll = { done: boolean; state: string; results: Map<string, ExtractOutput>; failed: Map<string, string> };

export interface BatchExtractor {
  name: Extractor;
  model: string;
  submit(items: BatchItem[]): Promise<string>;
  poll(batchId: string, items: BatchItem[]): Promise<BatchPoll>;
}

const pending = (state: string): BatchPoll => ({ done: false, state, results: new Map(), failed: new Map() });

function toOutput(text: string, i: ExtractInput, base: Omit<ExtractOutput, "concepts">): ExtractOutput {
  const p = parseExtract(text, i.candidates);
  return "error" in p ? { ...base, concepts: [], error: p.error } : { ...base, concepts: p.concepts };
}

// ---- Claude
export type ClaudeBatchClient = {
  messages: {
    batches: {
      create(p: { requests: { custom_id: string; params: Record<string, unknown> }[] }): Promise<{ id: string }>;
      retrieve(id: string): Promise<{ processing_status: string }>;
      results(id: string): Promise<AsyncIterable<{ custom_id: string; result: { type: string; message?: ClaudeMessage; error?: unknown } }>>;
    };
  };
};

// custom_id 는 [A-Za-z0-9_-]{1,64}
export const customId = (key: string) => `p${key}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64);

export function createClaudeBatch(opts: { client?: ClaudeBatchClient; model?: string; apiKey?: string } = {}): BatchExtractor {
  const model = opts.model ?? claudeModel();
  let client = opts.client ?? null;
  const c = () => {
    if (client) return client;
    const key = opts.apiKey ?? process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("not_configured");
    return (client = new Anthropic({ apiKey: key, maxRetries: 4, timeout: 120000 }) as unknown as ClaudeBatchClient);
  };
  return {
    name: "claude",
    model,
    async submit(items) {
      return (await c().messages.batches.create({ requests: items.map((it) => ({ custom_id: customId(it.key), params: buildClaudeParams(it.input, model) })) })).id;
    },
    async poll(batchId, items) {
      const st = await c().messages.batches.retrieve(batchId);
      if (st.processing_status !== "ended") return pending(st.processing_status);
      const byCustom = new Map(items.map((it) => [customId(it.key), it]));
      const out: BatchPoll = { done: true, state: "ended", results: new Map(), failed: new Map() };
      for await (const r of await c().messages.batches.results(batchId)) {
        const it = byCustom.get(r.custom_id);
        if (!it) continue;
        const m = r.result.message;
        if (r.result.type !== "succeeded" || !m) {
          // errored 는 원인(예: overloaded_error, invalid_request_error)과 메시지를 함께 남긴다
          const e = (r.result.error as { error?: { type?: string; message?: string } } | undefined)?.error;
          out.failed.set(it.key, [r.result.type, e?.type, e?.message?.slice(0, 160)].filter(Boolean).join(":"));
          continue;
        }
        if (m.stop_reason === "refusal" || m.stop_reason === "max_tokens") {
          out.failed.set(it.key, m.stop_reason);
          continue;
        }
        const text = m.content.flatMap((b) => (b.type === "text" ? [b.text ?? ""] : [])).join("");
        const o = toOutput(text, it.input, { raw: m, model: m.model ?? model, latencyMs: 0, usage: claudeUsage(m.usage) });
        if (o.error) out.failed.set(it.key, o.error);
        else out.results.set(it.key, o);
      }
      return out;
    },
  };
}

// ---- Gemini (inline requests, metadata.key 로 짝을 맞춘다)
const BASE = "https://generativelanguage.googleapis.com/v1beta";
type GeminiResp = { candidates?: { content?: { parts?: { text?: string }[] } }[]; modelVersion?: string; usageMetadata?: Parameters<typeof geminiUsage>[0] };
type Inlined = { metadata?: { key?: string }; response?: GeminiResp; error?: { message?: string } };
type Operation = {
  name?: string;
  done?: boolean;
  error?: { message?: string };
  metadata?: { state?: string; output?: { inlinedResponses?: { inlinedResponses?: Inlined[] } } };
  response?: { inlinedResponses?: { inlinedResponses?: Inlined[] } | Inlined[] };
};
export type Get = (url: string, headers: Record<string, string>) => Promise<unknown>;

async function getJson(url: string, headers: Record<string, string>): Promise<unknown> {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(120000) });
  if (!res.ok) {
    const ra = Number(res.headers.get("retry-after"));
    throw new HttpError(res.status, Number.isFinite(ra) && ra > 0 ? ra : null, `HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}

export function createGeminiBatch(opts: { post?: Post; get?: Get; model?: string; apiKey?: string } = {}): BatchExtractor {
  const model = opts.model ?? geminiModel();
  const post = opts.post ?? postJson;
  const get = opts.get ?? getJson;
  const key = () => {
    const k = opts.apiKey ?? process.env.GEMINI_API_KEY;
    if (!k) throw new Error("not_configured");
    return k;
  };
  return {
    name: "gemini",
    model,
    async submit(items) {
      const requests = items.map((it) => ({ request: buildGeminiBody(it.input), metadata: { key: it.key } }));
      const op = (await withRetry(() =>
        post(`${BASE}/models/${model}:batchGenerateContent`, { "x-goog-api-key": key() }, { batch: { display_name: `p2c-${Date.now()}`, input_config: { requests: { requests } } } }, 120000)
      )) as Operation;
      if (!op.name) throw new Error("Gemini batch 이름이 없습니다.");
      return op.name;
    },
    async poll(batchId, items) {
      const op = (await withRetry(() => get(`${BASE}/${batchId}`, { "x-goog-api-key": key() }))) as Operation;
      const state = op.metadata?.state ?? (op.done ? "done" : "running");
      if (!op.done) return pending(state);
      const out: BatchPoll = { done: true, state, results: new Map(), failed: new Map() };
      if (op.error) {
        for (const it of items) out.failed.set(it.key, errorText(op.error.message ?? "batch_failed"));
        return out;
      }
      const inl = op.response?.inlinedResponses ?? op.metadata?.output?.inlinedResponses;
      const list = (Array.isArray(inl) ? inl : inl?.inlinedResponses) ?? [];
      const byKey = new Map(items.map((it) => [it.key, it]));
      for (const r of list) {
        const it = r.metadata?.key ? byKey.get(String(r.metadata.key)) : undefined;
        if (!it) continue;
        if (!r.response) {
          out.failed.set(it.key, r.error?.message ?? "failed");
          continue;
        }
        const text = r.response.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        const o = toOutput(text, it.input, { raw: r.response, model: r.response.modelVersion ?? model, latencyMs: 0, usage: geminiUsage(r.response.usageMetadata) });
        if (o.error) out.failed.set(it.key, o.error);
        else out.results.set(it.key, o);
      }
      for (const it of items) if (!out.results.has(it.key) && !out.failed.has(it.key)) out.failed.set(it.key, "missing");
      return out;
    },
  };
}
