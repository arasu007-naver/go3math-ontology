import { errorText, postJson } from "../../server/selectors/common.ts";
import { toGeminiSchema } from "../../e2c/adapters/common.ts";
import { withRetry } from "../../e2c/retry.ts";
import { geminiModel, geminiUsage, type Post } from "../../p2c/adapters/gemini.ts";
import { BIND_SYSTEM, itemBlock, optionsBlock, outputSchema, repairNote } from "../prompt.ts";
import type { BindAdapter, BindInput, BindOutput } from "../types.ts";
import { failed, parseBind, withRepair } from "./parse.ts";

// Gemini 바인딩(§8): p2c 와 같은 generateContent 호출(temperature 0, JSON responseSchema). 프롬프트·스키마만 i2c.
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 60000;
type GeminiResponse = { candidates?: { content?: { parts?: { text?: string }[] } }[]; modelVersion?: string; usageMetadata?: Parameters<typeof geminiUsage>[0] };

export function buildGeminiBody(i: BindInput, repairError?: string): Record<string, unknown> {
  return {
    systemInstruction: { parts: [{ text: BIND_SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: optionsBlock(i.candidates) }, { text: itemBlock(i.item) + (repairError ? repairNote(repairError) : "") }] }],
    generationConfig: {
      temperature: 0,
      thinkingConfig: { thinkingLevel: process.env.GEMINI_THINKING_LEVEL || "low" },
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(outputSchema(true)),
    },
  };
}

export function createGeminiBinder(opts: { post?: Post; model?: string; apiKey?: string; sleep?: (ms: number) => Promise<void> } = {}): BindAdapter {
  const model = opts.model ?? geminiModel();
  const post = opts.post ?? postJson;
  return {
    name: "gemini",
    model,
    async bind(i: BindInput): Promise<BindOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? process.env.GEMINI_API_KEY;
      if (!key) return failed(model, "not_configured", t0);
      try {
        return await withRepair(async (repairError) => {
          const raw = (await withRetry(() => post(`${BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, buildGeminiBody(i, repairError), TIMEOUT_MS), { sleep: opts.sleep })) as GeminiResponse;
          const out = { raw, model: raw.modelVersion ?? model, latencyMs: Date.now() - t0, usage: geminiUsage(raw.usageMetadata) };
          const text = raw.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
          const p = parseBind(text, i.candidates);
          return "error" in p ? { ...out, primary: null, secondary: [], error: p.error } : { ...out, ...p };
        });
      } catch (e) {
        return failed(model, errorText(e), t0);
      }
    },
  };
}
