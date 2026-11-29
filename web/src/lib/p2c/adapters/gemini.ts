import { errorText, postJson } from "../../server/selectors/common.ts";
import { toGeminiSchema } from "../../e2c/adapters/common.ts";
import { withRetry } from "../../e2c/retry.ts";
import { EXTRACT_SYSTEM, optionsBlock, outputSchema, problemBlock, repairNote } from "../prompt.ts";
import type { ExtractInput, ExtractOutput, ExtractorAdapter, Usage } from "../types.ts";
import { failed, parseExtract, withRepair } from "./parse.ts";

// Gemini 추출(§8): generateContent, temperature 0, responseMimeType JSON + responseSchema(후보 enum, 1~3개).
export const geminiModel = () => process.env.GEMINI_MODEL || "gemini-4-argon";
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 60000;

export type Post = (url: string, headers: Record<string, string>, body: unknown, timeoutMs: number) => Promise<unknown>;
type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  modelVersion?: string;
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number; cachedContentTokenCount?: number };
};

export function buildGeminiBody(i: ExtractInput, repairError?: string): Record<string, unknown> {
  return {
    systemInstruction: { parts: [{ text: EXTRACT_SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: optionsBlock(i.candidates) }, { text: problemBlock(i.problem) + (repairError ? repairNote(repairError) : "") }] }],
    generationConfig: {
      temperature: 0,
      thinkingConfig: { thinkingLevel: process.env.GEMINI_THINKING_LEVEL || "low" },
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(outputSchema(i.candidates, true)),
    },
  };
}

export const geminiUsage = (u: GeminiResponse["usageMetadata"]): Usage => ({
  inputTokens: u?.promptTokenCount ?? 0,
  outputTokens: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0),
  cachedInputTokens: u?.cachedContentTokenCount ?? 0,
});

export function createGeminiExtractor(opts: { post?: Post; model?: string; apiKey?: string; sleep?: (ms: number) => Promise<void> } = {}): ExtractorAdapter {
  const model = opts.model ?? geminiModel();
  const post = opts.post ?? postJson;
  return {
    name: "gemini",
    model,
    async extract(i: ExtractInput): Promise<ExtractOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? process.env.GEMINI_API_KEY;
      if (!key) return failed(model, "not_configured", t0);
      try {
        return await withRepair(async (repairError) => {
          const raw = (await withRetry(() => post(`${BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, buildGeminiBody(i, repairError), TIMEOUT_MS), {
            sleep: opts.sleep,
          })) as GeminiResponse;
          const out = { raw, model: raw.modelVersion ?? model, latencyMs: Date.now() - t0, usage: geminiUsage(raw.usageMetadata) };
          const text = raw.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
          const p = parseExtract(text, i.candidates);
          return "error" in p ? { ...out, concepts: [], error: p.error } : { ...out, concepts: p.concepts };
        });
      } catch (e) {
        return failed(model, errorText(e), t0);
      }
    },
  };
}
