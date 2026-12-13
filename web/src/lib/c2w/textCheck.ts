import { sha256 } from "../e2c/hash.ts";
import type { Pricing } from "../e2c/config.ts";
import { callCost } from "../p2c/cost.ts";
import type { CallRecord } from "./runner.ts";
import type { TextDetection, TextDetector } from "./types.ts";

// 생성 직후 글자 검출 1회 + 호출 기록(c2w.model_call stage qa_vision). 같은 그림·모델·프롬프트 버전이면 기록된 판정을 다시 쓴다(호출 0).
export type TextCheck = { detection: TextDetection; cached: boolean; costUsd: number };

export const detectHash = (png: Uint8Array, d: TextDetector) => sha256(JSON.stringify(["qa_vision", sha256(Buffer.from(png).toString("base64")), d.provider, d.model, d.promptVersion]));

export async function checkText(
  ctx: {
    detectText?: TextDetector | null;
    jobRunId: string | null;
    pricing: Record<string, Pricing>;
    store: { saveCall(c: CallRecord): Promise<void>; findCall?(hash: string): Promise<{ output: unknown; model: string } | null> };
  },
  where: { conceptId: number | null; panelId: string },
  png: Uint8Array,
  attempt: number
): Promise<TextCheck | null> {
  const d = ctx.detectText;
  if (!d) return null;
  const hash = detectHash(png, d);
  const hit = ctx.store.findCall ? await ctx.store.findCall(hash) : null;
  if (hit?.output && typeof (hit.output as TextDetection).hasText === "boolean") return { detection: hit.output as TextDetection, cached: true, costUsd: 0 };
  const r = await d.detect(png);
  const costUsd = r.usage && d.provider !== "mock" ? callCost("gemini", r.usage, ctx.pricing) : 0;
  const { usage, ...output } = r;
  await ctx.store.saveCall({
    jobRunId: ctx.jobRunId, conceptId: where.conceptId, panelId: where.panelId, stage: "qa_vision", provider: d.provider, model: r.model, promptVersion: d.promptVersion,
    requestSummary: { bytes: png.length }, output: r.error ? null : output, rawResponse: null,
    inputTokens: usage?.inputTokens ?? null, outputTokens: usage?.outputTokens ?? null, imageCount: 0, costUsd, latencyMs: r.latencyMs, attempt,
    error: r.error ?? null, inputHash: r.error ? sha256(`${hash}:${attempt}:${ctx.jobRunId ?? ""}`) : hash,
  });
  return { detection: r, cached: false, costUsd };
}

export const describeText = (d: TextDetection) => `text_in_image: ${d.items.map((i) => `${i.kind}「${i.text}」`).join(", ") || "?"} (확신도 ${d.confidence.toFixed(2)})`;
