import { sumUsage } from "../../p2c/adapters/parse.ts";
import type { TextOutput } from "../types.ts";

// 모델 응답 텍스트 → JSON. 코드블록 울타리는 벗긴다.
export function parseJsonText(text: string): { json: unknown } | { error: string } {
  try {
    return { json: JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "")) };
  } catch {
    return { error: "invalid_json" };
  }
}

export const failed = (model: string, error: string, t0: number, raw: unknown = null): TextOutput => ({ json: null, raw, model, latencyMs: Date.now() - t0, error });

const isRepairable = (e?: string) => !!e && (e === "invalid_json" || e.startsWith("schema") || e.startsWith("beat_"));

// §12.3 JSON 스키마 위반이면 오류 내용을 붙여 1회만 다시 요청한다(T5).
export async function withRepair(once: (repairError?: string) => Promise<TextOutput>): Promise<TextOutput> {
  const first = await once();
  if (!isRepairable(first.error)) return first;
  const second = await once(first.error);
  return { ...second, usage: sumUsage(first.usage, second.usage), latencyMs: first.latencyMs + second.latencyMs, attempt: 2 };
}

// JSON Schema → Gemini responseSchema(OpenAPI 부분집합): type 대문자, ["x","null"] → nullable, additionalProperties 제거
export function toGeminiSchema(s: unknown): unknown {
  if (Array.isArray(s)) return s.map(toGeminiSchema);
  if (!s || typeof s !== "object") return s;
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) {
    if (k === "additionalProperties") continue;
    if (k === "type") {
      const types = Array.isArray(v) ? v : [v];
      const nonNull = types.filter((t) => t !== "null");
      o.type = String(nonNull[0] ?? "string").toUpperCase();
      if (types.includes("null")) o.nullable = true;
    } else o[k] = toGeminiSchema(v);
  }
  return o;
}
