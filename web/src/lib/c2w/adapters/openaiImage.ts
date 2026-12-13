import { withRetry } from "../../e2c/retry.ts";
import { errorText, HttpError } from "../../server/selectors/common.ts";
import type { Post } from "../../p2c/adapters/gemini.ts";
import type { ImageModel, ImageOutput, ImageRequest } from "../types.ts";
import { NO_TEXT } from "./image.ts";

// §9.2 비교용 대안(D5): OpenAI GPT Image. 참조가 없으면 /v1/images/generations, 있으면 /v1/images/edits(JSON images[], 최대 16장).
// 응답은 항상 data[].b64_json. 키는 OPENAI_API_KEY(.env)만, Authorization 헤더로만 보낸다.
// 출처(2026-12-13 확인): developers.openai.com/api/reference/resources/images/methods/{generate,edit}, docs/guides/image-generation
export const openaiImageModel = () => process.env.C2W_IMAGE_MODEL || "gpt-image-2.5-sunburst";
const BASE = "https://api.openai.com/v1/images";
const TIMEOUT_MS = 300000;
export const MAX_REFERENCES = 16;
// 사용자 지정 크기 규칙: 두 변 16의 배수, 비율 1:3~3:1, 긴 변 ≤ 3840, 픽셀 655,360~8,294,400
const LIMITS = { multiple: 16, maxRatio: 3, maxEdge: 3840, minPixels: 655360, maxPixels: 8294400 };
const LONG_EDGE: Record<string, number> = { "1K": 1024, "2K": 2048, "4K": 3840 };

// 패널 비율(예 "4:3") → "WxH". 비율은 1:3~3:1 로 자르고, 긴 변은 C2W_IMAGE_SIZE(1K/2K/4K, 기본 2K)에 맞춘다.
export function openaiSize(aspect: string, sizeName = process.env.C2W_IMAGE_SIZE || "2K"): string {
  const [a, b] = aspect.split(":").map(Number);
  let r = a > 0 && b > 0 ? a / b : 1;
  r = Math.min(LIMITS.maxRatio, Math.max(1 / LIMITS.maxRatio, r));
  const long = Math.min(LIMITS.maxEdge, LONG_EDGE[sizeName] ?? 2048);
  const snap = (v: number) => Math.max(LIMITS.multiple, Math.round(v / LIMITS.multiple) * LIMITS.multiple);
  let w = snap(r >= 1 ? long : long * r);
  let h = snap(r >= 1 ? long / r : long);
  // 픽셀 수 범위 안으로(비율 유지, 16 배수)
  const px = w * h;
  if (px < LIMITS.minPixels || px > LIMITS.maxPixels) {
    const k = Math.sqrt((px < LIMITS.minPixels ? LIMITS.minPixels : LIMITS.maxPixels) / px);
    const fit = (v: number) => (px < LIMITS.minPixels ? Math.ceil((v * k) / LIMITS.multiple) : Math.floor((v * k) / LIMITS.multiple)) * LIMITS.multiple;
    w = Math.min(LIMITS.maxEdge, fit(w));
    h = Math.min(LIMITS.maxEdge, fit(h));
  }
  // 16 배수로 맞추며 비율이 3:1 을 넘었으면 짧은 변을 늘린다
  const up = (v: number) => Math.ceil(v / LIMITS.multiple) * LIMITS.multiple;
  if (w > h * LIMITS.maxRatio) h = up(w / LIMITS.maxRatio);
  if (h > w * LIMITS.maxRatio) w = up(h / LIMITS.maxRatio);
  return `${w}x${h}`;
}

export type OpenAIImageBody = Record<string, unknown>;
export function buildOpenAIBody(r: ImageRequest, model: string, style = ""): { endpoint: "generations" | "edits"; body: OpenAIImageBody } {
  const refs = (r.references ?? []).slice(0, MAX_REFERENCES);
  const body: OpenAIImageBody = {
    model,
    prompt: `${style ? style + "\n" : ""}${r.prompt}\n${NO_TEXT}`.slice(0, 32000),
    size: openaiSize(r.aspect),
    quality: process.env.C2W_OPENAI_QUALITY || "auto",
    n: 1,
    output_format: "png",
    background: "opaque",
    moderation: "auto",
  };
  if (!refs.length) return { endpoint: "generations", body };
  body.images = refs.map((ref) => ({ image_url: `data:${ref.mimeType};base64,${Buffer.from(ref.data).toString("base64")}` }));
  return { endpoint: "edits", body };
}

// 오류 본문의 error.code(moderation_blocked 등)를 메시지 앞에 둔다(본문을 200자로 자르면 코드가 잘릴 수 있음)
export async function postOpenAI(url: string, headers: Record<string, string>, body: unknown, timeoutMs: number): Promise<unknown> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) {
    const text = await res.text();
    let code = "";
    try {
      code = String((JSON.parse(text) as { error?: { code?: string; type?: string } }).error?.code ?? "");
    } catch {
      // 본문이 JSON 이 아님
    }
    const ra = Number(res.headers.get("retry-after"));
    throw new HttpError(res.status, Number.isFinite(ra) && ra > 0 ? ra : null, `HTTP ${res.status}${code ? ` ${code}` : ""}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

type Resp = {
  data?: { b64_json?: string }[];
  model?: string;
  usage?: { input_tokens?: number; output_tokens?: number; input_tokens_details?: { image_tokens?: number; text_tokens?: number } };
};

export function createOpenAIImage(opts: { post?: Post; model?: string; apiKey?: string; style?: string; sleep?: (ms: number) => Promise<void> } = {}): ImageModel {
  const model = opts.model ?? openaiImageModel();
  const post = opts.post ?? postOpenAI;
  return {
    provider: "openai",
    model,
    async generate(r): Promise<ImageOutput> {
      const t0 = Date.now();
      const key = opts.apiKey ?? process.env.OPENAI_API_KEY;
      if (!key) return { png: null, model, latencyMs: 0, error: "not_configured" };
      const { endpoint, body } = buildOpenAIBody(r, model, opts.style);
      try {
        const raw = (await withRetry(() => post(`${BASE}/${endpoint}`, { Authorization: `Bearer ${key}` }, body, TIMEOUT_MS), { sleep: opts.sleep })) as Resp;
        // 입력 토큰은 이미지+텍스트 합(단가는 openai_image.input = 이미지 입력 단가로 계산, 텍스트 몫은 약간 높게 잡힘)
        const usage = { inputTokens: raw.usage?.input_tokens ?? 0, outputTokens: raw.usage?.output_tokens ?? 0 };
        const data = raw.data?.[0]?.b64_json;
        return data ? { png: Uint8Array.from(Buffer.from(data, "base64")), model: raw.model ?? model, latencyMs: Date.now() - t0, usage } : { png: null, model, latencyMs: Date.now() - t0, usage, error: "no_image" };
      } catch (e) {
        const msg = errorText(e);
        // 안전 거부(moderation_blocked, HTTP 400)는 러너가 프롬프트를 한 번 완화해 다시 요청한다
        if (/moderation_blocked|content_policy/.test(msg)) return { png: null, model, latencyMs: Date.now() - t0, error: "safety_block" };
        return { png: null, model, latencyMs: Date.now() - t0, error: msg.replace(/sk-[A-Za-z0-9_-]{8,}/g, (k) => `${k.slice(0, 4)}****`) };
      }
    },
  };
}
