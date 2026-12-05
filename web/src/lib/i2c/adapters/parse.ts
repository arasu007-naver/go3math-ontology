import { sumUsage } from "../../p2c/adapters/parse.ts";
import { isEvidence } from "../prompt.ts";
import { validateBind } from "../decide.ts";
import type { BindOutput, CallMeta, Option, Pick } from "../types.ts";

export type ParsedBind = { primary: Pick | null; secondary: Pick[] } | { error: string };

function pickOf(x: unknown): Pick | { error: string } {
  const o = x as Record<string, unknown>;
  if (!o || typeof o !== "object" || Array.isArray(o) || typeof o.id !== "string" || !o.id) return { error: "schema:id" };
  const prob = typeof o.prob === "number" && Number.isFinite(o.prob) ? Math.min(1, Math.max(0, o.prob)) : 0;
  const ev = Array.isArray(o.evidence) ? o.evidence : [];
  const bad = ev.find((e) => typeof e !== "string" || !isEvidence(e));
  if (bad !== undefined) return { error: `invalid_output:evidence:${String(bad).slice(0, 20)}` };
  const reason = typeof o.reason === "string" ? o.reason.slice(0, 300) : undefined;
  return { id: o.id, prob, evidence: ev as string[], ...(reason ? { reason } : {}) };
}

// 모델 응답 텍스트 → primary/secondary. 후보 밖 id·중복·관련 3개 이상·primary 배열·허용 밖 evidence 는 오류(§5.1).
export function parseBind(text: string, candidates: Option[]): ParsedBind {
  let j: unknown;
  try {
    j = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    return { error: "invalid_json" };
  }
  const o = j as { primary?: unknown; secondary?: unknown } | null;
  if (!o || typeof o !== "object" || !("primary" in o)) return { error: "schema:primary" };
  if (Array.isArray(o.primary)) return { error: "invalid_output:primary_array" };
  if (o.secondary != null && !Array.isArray(o.secondary)) return { error: "schema:secondary" };
  let primary: Pick | null = null;
  if (o.primary != null) {
    const p = pickOf(o.primary);
    if ("error" in p) return p;
    primary = p;
  }
  const secondary: Pick[] = [];
  for (const x of (o.secondary as unknown[]) ?? []) {
    const p = pickOf(x);
    if ("error" in p) return p;
    secondary.push(p);
  }
  const bad = validateBind(primary?.id ?? null, secondary.map((s) => s.id), candidates);
  return bad ? { error: `invalid_output:${bad}` } : { primary, secondary };
}

export const failed = (model: string, error: string, t0: number, raw: unknown = null, usage?: CallMeta["usage"], attempt = 1): BindOutput => ({
  primary: null, secondary: [], raw, model, latencyMs: Date.now() - t0, error, usage, attempt,
});

const isRepairable = (e?: string) => !!e && (e === "invalid_json" || e.startsWith("schema") || e.startsWith("invalid_output"));

// §5.1 스키마 위반이면 오류 내용을 붙여 1회만 다시 요청한다.
export async function withRepair(once: (repairError?: string) => Promise<BindOutput>): Promise<BindOutput> {
  const first = await once();
  if (!isRepairable(first.error)) return first;
  const second = await once(first.error);
  return { ...second, usage: sumUsage(first.usage, second.usage), latencyMs: first.latencyMs + second.latencyMs, attempt: 2 };
}
