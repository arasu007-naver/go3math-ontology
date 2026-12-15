import { z } from "zod";
import { BUBBLE_KINDS } from "@/lib/c2w/types";

// 뷰어 편집 API 공통: 편집기에서 내보낸 PNG(data URL, 최대 ≈7MB 문자열 = 5MB 그림)
const PNG_URL = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/;
export const PngDataUrl = z.string().max(7_200_000).regex(PNG_URL, "PNG data URL 이 아닙니다.");
export const pngBytes = (s: string) => new Uint8Array(Buffer.from(PNG_URL.exec(s)![1], "base64"));
export const Rect = z.object({ x: z.number().finite(), y: z.number().finite(), w: z.number().finite().positive(), h: z.number().finite().positive() });
export const Bubble = z.object({ speaker: z.string().max(40).nullable(), kind: z.enum(BUBBLE_KINDS), text: z.string().max(500), rect: Rect });
