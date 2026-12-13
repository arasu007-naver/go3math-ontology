import { isC2wColumnError } from "@/lib/c2w/server/ensureColumns";
import { GateError } from "@/lib/server/c2wService";

// c2w 라우트 공통 오류 응답. 게이트 위반은 그 상태 코드, 그 외는 500(메시지는 마스킹된 로그로만 자세히 남긴다)
export function errorResponse(e: unknown): Response {
  if (e instanceof GateError) return Response.json({ error: e.message }, { status: e.status });
  const msg = e instanceof Error ? e.message : String(e);
  if (/relation "c2w\.|relation "kg\.concept_webtoons/.test(msg)) return Response.json({ error: "c2w 스키마가 없습니다. npm run db:c2w 를 먼저 실행하세요." }, { status: 503 });
  if (isC2wColumnError(e)) return Response.json({ error: "c2w 스키마가 최신이 아닙니다. npm run db:c2w 를 실행하세요." }, { status: 503 });
  return Response.json({ error: msg.slice(0, 300) }, { status: 500 });
}
export const conceptIdParam = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
