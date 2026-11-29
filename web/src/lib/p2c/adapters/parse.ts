import { validatePicks } from "../decide.ts";
import type { CallMeta, ExtractOutput, Option, Pick } from "../types.ts";

const STEP = /^S\d+$/;

export type ParsedExtract = { concepts: Pick[] } | { error: string };

// 모델 응답 텍스트 → Pick[]. 후보 밖 id·중복·개수는 validatePicks 로 한 번 더 검증한다(§9).
export function parseExtract(text: string, candidates: Option[]): ParsedExtract {
  let j: unknown;
  try {
    j = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    return { error: "invalid_json" };
  }
  const arr = (j as { concepts?: unknown })?.concepts;
  if (!Array.isArray(arr)) return { error: "schema:concepts" };
  const concepts: Pick[] = [];
  for (const x of arr) {
    const o = x as Record<string, unknown>;
    if (!o || typeof o.id !== "string") return { error: "schema:id" };
    const prob = typeof o.prob === "number" && Number.isFinite(o.prob) ? Math.min(1, Math.max(0, o.prob)) : 0;
    const evidenceSteps = Array.isArray(o.evidenceSteps) ? o.evidenceSteps.filter((s): s is string => typeof s === "string" && STEP.test(s)) : [];
    const reason = typeof o.reason === "string" ? o.reason.slice(0, 300) : undefined;
    concepts.push({ id: o.id, prob, evidenceSteps, ...(reason ? { reason } : {}) });
  }
  const bad = validatePicks(concepts.map((c) => c.id), candidates);
  return bad ? { error: `invalid_output:${bad}` } : { concepts };
}

export const failed = (model: string, error: string, t0: number, raw: unknown = null, usage?: CallMeta["usage"], attempt = 1): ExtractOutput => ({
  concepts: [],
  raw,
  model,
  latencyMs: Date.now() - t0,
  error,
  usage,
  attempt,
});

const isRepairable = (e?: string) => !!e && (e === "invalid_json" || e.startsWith("schema") || e.startsWith("invalid_output"));

export const sumUsage = (a: CallMeta["usage"], b: CallMeta["usage"]): CallMeta["usage"] =>
  !a ? b : !b ? a : {
    inputTokens: (a.inputTokens ?? 0) + (b.inputTokens ?? 0),
    outputTokens: (a.outputTokens ?? 0) + (b.outputTokens ?? 0),
    cachedInputTokens: (a.cachedInputTokens ?? 0) + (b.cachedInputTokens ?? 0),
    cacheWriteTokens: (a.cacheWriteTokens ?? 0) + (b.cacheWriteTokens ?? 0),
  };

// §5.1 스키마 위반이면 오류 내용을 붙여 1회만 다시 요청한다.
export async function withRepair(once: (repairError?: string) => Promise<ExtractOutput>): Promise<ExtractOutput> {
  const first = await once();
  if (!isRepairable(first.error)) return first;
  const second = await once(first.error);
  return { ...second, usage: sumUsage(first.usage, second.usage), latencyMs: first.latencyMs + second.latencyMs, attempt: 2 };
}
