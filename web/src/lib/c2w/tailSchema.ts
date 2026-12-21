import { z } from "zod";

// 편집 API 의 말풍선 꼬리 검증(edit-body.ts 의 Bubble 이 쓴다)
export const TailSchema = z.object({ side: z.enum(["top", "bottom"]), at: z.number().finite().min(0).max(1), dx: z.number().finite().min(-400).max(400), dy: z.number().finite().min(8).max(400) });
