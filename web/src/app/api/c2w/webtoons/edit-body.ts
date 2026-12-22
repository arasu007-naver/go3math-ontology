import { z } from "zod";
import { TailSchema } from "@/lib/c2w/tailSchema";
import { EDITOR_FONT_VALUES } from "@/lib/c2w/editorFonts";
import { EDIT_LIMITS } from "@/lib/c2w/editLimits";
import { GateError } from "@/lib/c2w/runner";
import { BUBBLE_KINDS } from "@/lib/c2w/types";

// 뷰어 편집 API 공통: 편집기에서 내보낸 PNG(data URL, 최대 ≈7MB 문자열 = 5MB 그림)
const PNG_URL = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/;
export const PngDataUrl = z.string().max(7_200_000).regex(PNG_URL, "PNG data URL 이 아닙니다.");
export const pngBytes = (s: string) => new Uint8Array(Buffer.from(PNG_URL.exec(s)![1], "base64"));
export const Rect = z.object({ x: z.number().finite(), y: z.number().finite(), w: z.number().finite().positive(), h: z.number().finite().positive() });
// 본문 읽기: 앱 proxy 는 10MB 넘는 본문을 잘라 넘기므로 JSON 이 깨지면 크기 안내로 400
export async function readBody(request: Request): Promise<unknown> {
  const text = await request.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new GateError(text.length >= EDIT_LIMITS.maxRequestChars ? "요청이 너무 큽니다(10MB 넘음). 덧그림·수식 그림을 줄여 주세요." : "요청 본문을 읽지 못했습니다.", 400);
  }
}

// lines·fontSize·latex: 이미 놓인 말풍선(편집기 객체 그림과 같은 줄바꿈)
export const Bubble = z.object({
  speaker: z.string().max(40).nullable(), kind: z.enum(BUBBLE_KINDS), text: z.string().max(500), rect: Rect,
  lines: z.array(z.string().max(500)).max(20).optional(), fontSize: z.number().min(8).max(80).optional(), latex: z.array(z.string().max(500)).max(20).optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  tail: TailSchema.optional(),
  fontFamily: z.enum(EDITOR_FONT_VALUES).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});
