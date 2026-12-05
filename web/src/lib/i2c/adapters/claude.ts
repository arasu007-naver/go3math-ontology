import Anthropic from "@anthropic-ai/sdk";
import { errorText } from "../../server/selectors/common.ts";
import { claudeModel, claudeUsage, maxTokens, type ClaudeClient } from "../../p2c/adapters/claude.ts";
import { BIND_SYSTEM, itemBlock, optionsBlock, outputSchema, repairNote } from "../prompt.ts";
import type { BindAdapter, BindInput, BindOutput } from "../types.ts";
import { failed, parseBind, withRepair } from "./parse.ts";

// Claude 바인딩(§8): Messages API + json_schema 구조화 출력. 스키마에 후보 enum 을 넣지 않는다(문법 컴파일 한도). 같은 후보를 받는다.
const TIMEOUT_MS = 60000;

export function buildClaudeParams(i: BindInput, model: string, repairError?: string): Record<string, unknown> {
  return {
    model,
    max_tokens: maxTokens(),
    output_config: { effort: "low", format: { type: "json_schema", schema: outputSchema(false) } },
    system: [{ type: "text", text: BIND_SYSTEM }],
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: optionsBlock(i.candidates) },
          { type: "text", text: itemBlock(i.item) + (repairError ? repairNote(repairError) : "") },
        ],
      },
    ],
  };
}

let shared: ClaudeClient | null = null;

export function createClaudeBinder(opts: { client?: ClaudeClient; model?: string; apiKey?: string } = {}): BindAdapter {
  const model = opts.model ?? claudeModel();
  return {
    name: "claude",
    model,
    async bind(i: BindInput, signal?: AbortSignal): Promise<BindOutput> {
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
          const raw = await c.messages.create(buildClaudeParams(i, model, repairError), { signal });
          const out = { raw, model: raw.model ?? model, latencyMs: Date.now() - t0, usage: claudeUsage(raw.usage) };
          if (raw.stop_reason === "refusal") return { ...out, primary: null, secondary: [], error: "refusal" };
          if (raw.stop_reason === "max_tokens") return { ...out, primary: null, secondary: [], error: "invalid_json" };
          const text = raw.content.flatMap((b) => (b.type === "text" ? [b.text ?? ""] : [])).join("");
          const p = parseBind(text, i.candidates);
          return "error" in p ? { ...out, primary: null, secondary: [], error: p.error } : { ...out, ...p };
        });
      } catch (e) {
        return failed(model, errorText(e), t0);
      }
    },
  };
}
