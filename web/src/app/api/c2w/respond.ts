import { errorResult } from "@/lib/c2w/server/errorResult";

// c2w 라우트 공통 오류 응답. 게이트 위반은 그 상태 코드, 그 외는 500(메시지는 마스킹된 로그로만 자세히 남긴다)
export function errorResponse(e: unknown): Response {
  const { status, error } = errorResult(e);
  return Response.json({ error }, { status });
}
export const conceptIdParam = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
