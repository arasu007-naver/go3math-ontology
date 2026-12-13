import Anthropic from "@anthropic-ai/sdk";
import { errorText } from "../../server/selectors/common.ts";
import { claudeUsage, type ClaudeClient } from "../../p2c/adapters/claude.ts";
import { repairNote } from "../prompt.ts";
import type { TextModel, TextOutput, TextRequest } from "../types.ts";
import { failed, parseJsonText, withRepair } from "./parse.ts";

// Claude 검증(D2 기본): Messages API + json_schema 구조화 출력. SDK 재시도(429/5xx/timeout, Retry-After 우선) 최대 5회.
export const claudeModel = () => process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
const maxTokens = () => Number(process.env.C2W_CLAUDE_MAX_TOKENS) || 16000;
const TIMEOUT_MS = 300000;

export function buildClaudeParams(r: TextRequest, model: string, repairError?: string): Record<string, unknown> {
  return {
    model,
    max_tokens: maxTokens(),
    output_config: { effort: process.env.C2W_CLAUDE_EFFORT || "medium", format: { type: "json_schema", schema: r.schema } },
    system: [{ type: "text", text: r.system }],
    messages: [{ role: "user", content: [{ type: "text", text: r.user + (repairError ? repairNote(repairError) : "") }] }],
  };
}

let shared: ClaudeClient | null = null;

export function createClaudeText(opts: { client?: ClaudeClient; model?: string; apiKey?: string } = {}): TextModel {
  const model = opts.model ?? claudeModel();
  return {
    provider: "claude",
    model,
    async generate(r, validate, signal): Promise<TextOutput> {
      const t0 = Date.now();
      let client = opts.client ?? shared;
      if (!client) {
        const key = opts.apiKey ?? process.env.ANTHROPIC_API_KEY;
        if (!key) return failed(model, "not_configured", t0);
        client = shared = new Anthropic({ apiKey: key, maxRetries: 4, timeout: TIMEOUT_MS }) as unknown as ClaudeClient;
      }
      const c = client;
      try {
        return await withRepair(async (repairError) => {
          const raw = await c.messages.create(buildClaudeParams(r, model, repairError), { signal });
          const out = { raw, model: raw.model ?? model, latencyMs: Date.now() - t0, usage: claudeUsage(raw.usage) };
          if (raw.stop_reason === "refusal") return { ...out, json: null, error: "refusal" };
          if (raw.stop_reason === "max_tokens") return { ...out, json: null, error: "invalid_json" };
          const text = raw.content.flatMap((b) => (b.type === "text" ? [b.text ?? ""] : [])).join("");
          const p = parseJsonText(text);
          if ("error" in p) return { ...out, json: null, error: p.error };
          const bad = validate(p.json);
          return bad ? { ...out, json: p.json, error: bad } : { ...out, json: p.json };
        });
      } catch (e) {
        return failed(model, errorText(e), t0);
      }
    },
  };
}
