import Anthropic from "@anthropic-ai/sdk";
import { errorText } from "../../server/selectors/common.ts";
import { EXTRACT_SYSTEM, optionsBlock, outputSchema, problemBlock, repairNote } from "../prompt.ts";
import type { ExtractInput, ExtractOutput, ExtractorAdapter, Usage } from "../types.ts";
import { failed, parseExtract, withRepair } from "./parse.ts";

// Claude 추출(§8): Messages API + json_schema 구조화 출력(후보 enum).
// 스펙은 temperature 0 + tool 스키마였지만 현재 모델(Sonnet 5.5)은 temperature 를 받지 않아(400) 보내지 않고, JSON 강제는 구조화 출력으로 한다.
// 캐시: 후보 목록이 문제마다 달라(임베딩 상위 40) 캐시가 거의 맞지 않고 쓰기 할증(1.25배)만 붙어 기본은 끈다.
// 같은 후보 목록을 여러 문제가 쓰는 실행(예: 과목 범위 ≤ 후보 상한)에서는 P2C_CLAUDE_CACHE=1 로 켠다.
export const claudeModel = () => process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
export const maxTokens = () => Number(process.env.P2C_CLAUDE_MAX_TOKENS) || 800;
const TIMEOUT_MS = 60000;

export type ClaudeMessage = {
  stop_reason?: string | null;
  model?: string;
  content: { type: string; text?: string }[];
  usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null };
};
export type ClaudeClient = { messages: { create(params: Record<string, unknown>, opts?: { signal?: AbortSignal }): Promise<ClaudeMessage> } };

export function buildClaudeParams(i: ExtractInput, model: string, repairError?: string): Record<string, unknown> {
  return {
    model,
    max_tokens: maxTokens(),
    output_config: { effort: "low", format: { type: "json_schema", schema: outputSchema(null, false) } }, // 모든 요청이 같은 스키마(문법 캐시)
    system: [{ type: "text", text: EXTRACT_SYSTEM }],
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: optionsBlock(i.candidates), ...(process.env.P2C_CLAUDE_CACHE === "1" ? { cache_control: { type: "ephemeral" } } : {}) },
          { type: "text", text: problemBlock(i.problem) + (repairError ? repairNote(repairError) : "") },
        ],
      },
    ],
  };
}

export function claudeUsage(u: ClaudeMessage["usage"]): Usage {
  const read = u?.cache_read_input_tokens ?? 0;
  const write = u?.cache_creation_input_tokens ?? 0;
  return { inputTokens: (u?.input_tokens ?? 0) + read + write, outputTokens: u?.output_tokens ?? 0, cachedInputTokens: read, cacheWriteTokens: write };
}

let shared: ClaudeClient | null = null;

export function createClaudeExtractor(opts: { client?: ClaudeClient; model?: string; apiKey?: string } = {}): ExtractorAdapter {
  const model = opts.model ?? claudeModel();
  return {
    name: "claude",
    model,
    async extract(i: ExtractInput, signal?: AbortSignal): Promise<ExtractOutput> {
      const t0 = Date.now();
      let client = opts.client ?? shared;
      if (!client) {
        const key = opts.apiKey ?? process.env.ANTHROPIC_API_KEY;
        if (!key) return failed(model, "not_configured", t0);
        // SDK 재시도: 429/5xx/timeout 지수 백오프, Retry-After 우선. maxRetries 4 = 최대 5회 시도
        client = shared = new Anthropic({ apiKey: key, maxRetries: 4, timeout: TIMEOUT_MS }) as unknown as ClaudeClient;
      }
      const c = client;
      try {
        return await withRepair(async (repairError) => {
          const raw = await c.messages.create(buildClaudeParams(i, model, repairError), { signal });
          const usage = claudeUsage(raw.usage);
          const out = { raw, model: raw.model ?? model, latencyMs: Date.now() - t0, usage };
          if (raw.stop_reason === "refusal") return { ...out, concepts: [], error: "refusal" };
          if (raw.stop_reason === "max_tokens") return { ...out, concepts: [], error: "invalid_json" };
          const text = raw.content.flatMap((b) => (b.type === "text" ? [b.text ?? ""] : [])).join("");
          const p = parseExtract(text, i.candidates);
          return "error" in p ? { ...out, concepts: [], error: p.error } : { ...out, concepts: p.concepts };
        });
      } catch (e) {
        return failed(model, errorText(e), t0);
      }
    },
  };
}
