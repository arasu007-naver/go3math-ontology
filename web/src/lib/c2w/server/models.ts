import { createClaudeText } from "../adapters/claude.ts";
import { createGeminiText } from "../adapters/gemini.ts";
import { createGeminiImage } from "../adapters/image.ts";
import { createMockImage, createMockText } from "../adapters/mock.ts";
import { createGeminiDetector, createMockDetector } from "../adapters/detect.ts";
import { visionImage } from "../raster.ts";
import type { ImageModel, TextDetector, TextModel } from "../types.ts";

// 어댑터 선택. C2W_MOCK_MODELS=1 이면 모킹(유료 호출 0). 기본 D2: Gemini 작성 · Claude 검증, C2W_WRITER=claude 로 반대.
export const mockModels = (env: Record<string, string | undefined> = process.env) => env.C2W_MOCK_MODELS === "1";

export function textModels(env: Record<string, string | undefined> = process.env): { writer: TextModel; verifier: TextModel } {
  if (mockModels(env)) return { writer: createMockText("mock", "mock-writer"), verifier: createMockText("mock", "mock-verifier") };
  const gemini = createGeminiText();
  const claude = createClaudeText();
  return env.C2W_WRITER === "claude" ? { writer: claude, verifier: gemini } : { writer: gemini, verifier: claude };
}

export function imageModel(env: Record<string, string | undefined> = process.env): ImageModel {
  if (mockModels(env)) return createMockImage();
  const provider = env.C2W_IMAGE_PROVIDER || "gemini";
  if (provider !== "gemini") {
    // OpenAI GPT Image 는 비교용 대안(D5). 어댑터가 없으면 not_configured 로 멈춘다(몰래 바꾸지 않음).
    return { provider: "openai", model: env.C2W_IMAGE_MODEL || "gpt-image", async generate() { return { png: null, model: "gpt-image", latencyMs: 0, error: "not_configured" }; } };
  }
  return createGeminiImage();
}

// 이미지 안 글자 검출(§9·§13). 모킹이면 항상 글자 없음. C2W_TEXT_DETECT=off 면 끈다(그때는 사람이 검토 화면에서 본다).
export function textDetector(env: Record<string, string | undefined> = process.env): TextDetector | null {
  if (mockModels(env)) return createMockDetector();
  if (env.C2W_TEXT_DETECT === "off") return null;
  return createGeminiDetector({ prepare: visionImage });
}
