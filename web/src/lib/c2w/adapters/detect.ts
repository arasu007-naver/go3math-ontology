import { withRetry } from "../../e2c/retry.ts";
import { errorText, postJson } from "../../server/selectors/common.ts";
import { geminiUsage, type Post } from "../../p2c/adapters/gemini.ts";
import { TEXT_KINDS, type TextDetection, type TextDetector } from "../types.ts";
import { geminiModel } from "./gemini.ts";
import { parseJsonText, toGeminiSchema } from "./parse.ts";

// §9·§13 이미지 안 글자 검출: Gemini 비전으로 그림을 보고 글자·숫자·수식·말풍선·워터마크 글자가 있는지 JSON 으로 받는다.
// 대사·수식은 합성 단계가 넣으므로 그림 안에는 아무 글자도 없어야 한다. 키가 없으면 not_configured(통과시키지 않고 사람 확인).
export const DETECT_PROMPT_VERSION = "c2w-detect-v1";
export const detectModel = () => process.env.C2W_TEXT_DETECT_MODEL || geminiModel();
export const detectMinConfidence = () => Number(process.env.C2W_TEXT_DETECT_MIN) || 0.5;
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 60000;

export const DETECT_PROMPT = `이 그림은 학습 웹툰의 한 컷(또는 캐릭터 참조 시트)이다. 그림 안에 읽을 수 있는 글자가 그려져 있는지 판정하라.
글자로 보는 것: 한글·영문 등 문자, 숫자, 수식 기호(=, +, √, 분수 등), 말풍선·자막 상자, 워터마크·서명 글자, 간판·칠판·종이·옷·명찰의 글자,
글자처럼 보이는 낙서(가짜 문자)도 포함한다. 글자가 아닌 것: 빈 칠판·빈 노트, 무늬, 그림자, 사람·사물의 윤곽.
보이는 것을 items 에 하나씩 적어라(읽을 수 없으면 text 는 "?"). 확신도 confidence 는 0~1.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["has_text", "confidence", "items"],
  properties: {
    has_text: { type: "boolean" },
    confidence: { type: "number" },
    items: { type: "array", items: { type: "object", additionalProperties: false, required: ["text", "kind"], properties: { text: { type: "string" }, kind: { type: "string", enum: [...TEXT_KINDS] } } } },
  },
};

type Resp = { candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[]; modelVersion?: string; usageMetadata?: Parameters<typeof geminiUsage>[0] };
export type Prepared = { mimeType: string; data: Uint8Array };

export function buildDetectBody(img: Prepared): Record<string, unknown> {
  return {
    contents: [{ role: "user", parts: [{ inlineData: { mimeType: img.mimeType, data: Buffer.from(img.data).toString("base64") } }, { text: DETECT_PROMPT }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: toGeminiSchema(SCHEMA) },
  };
}

// 모델 응답 → 판정. 확신도가 기준 미만이면 글자 없음으로 본다. 형식이 틀리면 error.
export function toDetection(json: unknown, base: Omit<TextDetection, "hasText" | "confidence" | "items">, min = detectMinConfidence()): TextDetection {
  const j = json as { has_text?: unknown; confidence?: unknown; items?: unknown };
  if (!j || typeof j.has_text !== "boolean" || typeof j.confidence !== "number" || !Array.isArray(j.items)) return { ...base, hasText: false, confidence: 0, items: [], error: "schema" };
  const items = (j.items as { text?: unknown; kind?: unknown }[])
    .filter((i) => i && typeof i.text === "string")
    .map((i) => ({ text: String(i.text).slice(0, 80), kind: (TEXT_KINDS as readonly string[]).includes(String(i.kind)) ? (i.kind as TextDetection["items"][number]["kind"]) : "other" }))
    .slice(0, 20);
  const confidence = Math.max(0, Math.min(1, j.confidence));
  return { ...base, hasText: (j.has_text || items.length > 0) && confidence >= min, confidence, items };
}

export function createGeminiDetector(opts: { post?: Post; model?: string; apiKey?: string; prepare?: (png: Uint8Array) => Promise<Prepared>; sleep?: (ms: number) => Promise<void>; min?: number } = {}): TextDetector {
  const model = opts.model ?? detectModel();
  const post = opts.post ?? postJson;
  return {
    provider: "gemini",
    model,
    promptVersion: DETECT_PROMPT_VERSION,
    async detect(png) {
      const t0 = Date.now();
      const base = { provider: "gemini", model, latencyMs: 0 };
      const key = opts.apiKey ?? process.env.GEMINI_API_KEY;
      if (!key) return { ...base, hasText: false, confidence: 0, items: [], error: "not_configured" };
      try {
        const img = opts.prepare ? await opts.prepare(png) : { mimeType: "image/png", data: png };
        const raw = (await withRetry(() => post(`${BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, buildDetectBody(img), TIMEOUT_MS), { sleep: opts.sleep })) as Resp;
        const meta = { ...base, model: raw.modelVersion ?? model, latencyMs: Date.now() - t0, usage: geminiUsage(raw.usageMetadata) };
        const text = raw.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        const parsed = parseJsonText(text);
        if ("error" in parsed) return { ...meta, hasText: false, confidence: 0, items: [], error: parsed.error };
        return toDetection(parsed.json, meta, opts.min);
      } catch (e) {
        return { ...base, latencyMs: Date.now() - t0, hasText: false, confidence: 0, items: [], error: errorText(e) };
      }
    },
  };
}

// 모킹·테스트: 항상 글자 없음(유료 호출 0)
export function createMockDetector(): TextDetector {
  return { provider: "mock", model: "mock-detector", promptVersion: DETECT_PROMPT_VERSION, async detect() { return { hasText: false, confidence: 1, items: [], provider: "mock", model: "mock-detector", latencyMs: 0 }; } };
}
