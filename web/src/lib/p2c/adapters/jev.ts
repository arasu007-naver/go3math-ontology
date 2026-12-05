import { errorText, postJson } from "../../server/selectors/common.ts";
import { withRetry } from "../../e2c/retry.ts";
import { jevBody } from "../prompt.ts";
import type { JevAdapter, JevInput, JevOutput } from "../types.ts";
import type { Post } from "./gemini.ts";

// JEV 판정(§6, docs/jev-api.md): POST /v1/systemone, choice 질문 primary_concept, 옵션 A/B.
export const jevUrl = () => process.env.JEV_API_URL || "https://api.typesafe.ai/v1/systemone";
export const jevModel = () => process.env.JEV_MODEL || "jev-latest";
const TIMEOUT_MS = 30000;

type ChoiceResponse = {
  model?: string;
  answers?: { primary_concept?: { choice?: string; confidence?: number; probabilities?: Record<string, number> } };
  usage?: { input_tokens?: number; output_tokens?: number };
};

const fail = (model: string, error: string, t0: number, raw: unknown = null, attempt = 1): JevOutput => ({
  choice: null, confidence: 0, probabilities: {}, raw, model, latencyMs: Date.now() - t0, error, attempt,
});

export type JevOpts = { post?: Post; model?: string; apiKey?: string; sleep?: (ms: number) => Promise<void> };

// 요청 본문 빌더를 주입할 수 있는 JEV 호출기(i2c 가 색인용 본문으로 재사용). 기본 동작은 createJevAdapter 와 같다.
export function createJevChooser<I>(opts: JevOpts & { body: (model: string, i: I) => unknown }): { model: string; choose(i: I, signal?: AbortSignal): Promise<JevOutput> } {
  const model = opts.model ?? jevModel();
  const post = opts.post ?? postJson;
  return {
    model,
    async choose(i: I): Promise<JevOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? (process.env.JEV_API_KEY || process.env.JEV_KEY);
      if (!key) return fail(model, "not_configured", t0);
      const once = async (): Promise<JevOutput> => {
        const raw = (await withRetry(() => post(jevUrl(), { Authorization: `Bearer ${key}` }, opts.body(model, i), TIMEOUT_MS), {
          sleep: opts.sleep,
        })) as ChoiceResponse;
        const a = raw.answers?.primary_concept;
        const usage = { inputTokens: raw.usage?.input_tokens ?? 0, outputTokens: raw.usage?.output_tokens ?? 0 };
        const base = { raw, model: raw.model ?? model, latencyMs: Date.now() - t0, usage };
        if (!a || (a.choice !== "A" && a.choice !== "B")) return { ...base, choice: null, confidence: 0, probabilities: a?.probabilities ?? {}, error: "jev_invalid" };
        return { ...base, choice: a.choice, confidence: a.confidence ?? 0, probabilities: a.probabilities ?? {} };
      };
      try {
        const first = await once();
        if (first.error !== "jev_invalid") return first;
        const second = await once(); // §6.3 옵션 밖이면 1회 재요청
        return { ...second, attempt: 2 };
      } catch (e) {
        return fail(model, errorText(e), t0);
      }
    },
  };
}

export function createJevAdapter(opts: JevOpts = {}): JevAdapter {
  return createJevChooser<JevInput>({ ...opts, body: (model, i) => jevBody(model, i.problem, i.proposals) });
}
