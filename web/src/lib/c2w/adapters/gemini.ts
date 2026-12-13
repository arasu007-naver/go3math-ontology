import { withRetry } from "../../e2c/retry.ts";
import { errorText, postJson } from "../../server/selectors/common.ts";
import { geminiUsage, type Post } from "../../p2c/adapters/gemini.ts";
import { repairNote } from "../prompt.ts";
import type { TextModel, TextOutput, TextRequest } from "../types.ts";
import { failed, parseJsonText, toGeminiSchema, withRepair } from "./parse.ts";

// Gemini 작성(D2 기본): generateContent + responseSchema. 키가 없으면 not_configured(다른 공급자로 바꾸지 않음).
export const geminiModel = () => process.env.GEMINI_MODEL || "gemini-4-argon";
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 180000;

type GeminiResponse = { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[]; modelVersion?: string; usageMetadata?: Parameters<typeof geminiUsage>[0] };

export function buildGeminiBody(r: TextRequest, repairError?: string): Record<string, unknown> {
  return {
    systemInstruction: { parts: [{ text: r.system }] },
    contents: [{ role: "user", parts: [{ text: r.user + (repairError ? repairNote(repairError) : "") }] }],
    generationConfig: {
      temperature: 0.4,
      thinkingConfig: { thinkingLevel: process.env.C2W_GEMINI_THINKING_LEVEL || "medium" },
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(r.schema),
    },
  };
}

export function createGeminiText(opts: { post?: Post; model?: string; apiKey?: string; sleep?: (ms: number) => Promise<void> } = {}): TextModel {
  const model = opts.model ?? geminiModel();
  const post = opts.post ?? postJson;
  return {
    provider: "gemini",
    model,
    async generate(r, validate): Promise<TextOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? process.env.GEMINI_API_KEY;
      if (!key) return failed(model, "not_configured", t0);
      try {
        return await withRepair(async (repairError) => {
          const raw = (await withRetry(() => post(`${BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, buildGeminiBody(r, repairError), TIMEOUT_MS), { sleep: opts.sleep })) as GeminiResponse;
          const out = { raw, model: raw.modelVersion ?? model, latencyMs: Date.now() - t0, usage: geminiUsage(raw.usageMetadata) };
          const text = raw.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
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
