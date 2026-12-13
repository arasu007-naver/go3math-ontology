import { withRetry } from "../../e2c/retry.ts";
import { errorText, postJson } from "../../server/selectors/common.ts";
import type { Post } from "../../p2c/adapters/gemini.ts";
import type { ImageModel, ImageOutput, ImageRequest } from "../types.ts";

// §9 패널 이미지(기본 Gemini, D5). 글자·숫자·수식·말풍선을 그리지 않게 지시한다. 승인 전에는 러너가 부르지 않는다.
export const imageModel = () => process.env.C2W_IMAGE_MODEL || "gemini-nano-banana-3";
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 180000;
export const NO_TEXT = "글자, 숫자, 수식, 말풍선, 워터마크 텍스트를 그리지 말 것. 말풍선 자리는 비워 둘 것.";

type Resp = { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] }; finishReason?: string }[]; promptFeedback?: { blockReason?: string }; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } };

export function buildImageBody(r: ImageRequest, style: string): Record<string, unknown> {
  return {
    contents: [{
      role: "user",
      parts: [
        ...(r.references ?? []).slice(0, 4).map((ref) => ({ inlineData: { mimeType: ref.mimeType, data: Buffer.from(ref.data).toString("base64") } })),
        { text: `${style}\n${r.prompt}\n${NO_TEXT}` },
      ],
    }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: r.aspect, imageSize: process.env.C2W_IMAGE_SIZE || "2K" } },
  };
}

export function createGeminiImage(opts: { post?: Post; model?: string; apiKey?: string; style?: string; sleep?: (ms: number) => Promise<void> } = {}): ImageModel {
  const model = opts.model ?? imageModel();
  const post = opts.post ?? postJson;
  return {
    provider: "gemini",
    model,
    async generate(r): Promise<ImageOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? process.env.GEMINI_API_KEY;
      if (!key) return { png: null, model, latencyMs: 0, error: "not_configured" };
      try {
        const raw = (await withRetry(() => post(`${BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, buildImageBody(r, opts.style ?? ""), TIMEOUT_MS), { sleep: opts.sleep })) as Resp;
        const usage = { inputTokens: raw.usageMetadata?.promptTokenCount ?? 0, outputTokens: raw.usageMetadata?.candidatesTokenCount ?? 0 };
        if (raw.promptFeedback?.blockReason || raw.candidates?.[0]?.finishReason === "SAFETY") return { png: null, model, latencyMs: Date.now() - t0, usage, error: "safety_block" };
        const data = raw.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
        return data ? { png: Uint8Array.from(Buffer.from(data, "base64")), model, latencyMs: Date.now() - t0, usage } : { png: null, model, latencyMs: Date.now() - t0, usage, error: "no_image" };
      } catch (e) {
        return { png: null, model, latencyMs: Date.now() - t0, error: errorText(e) };
      }
    },
  };
}
