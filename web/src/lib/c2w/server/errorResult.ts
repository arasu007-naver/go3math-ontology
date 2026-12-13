import { GateError } from "../runner.ts";
import { isC2wColumnError } from "./ensureColumns.ts";

// c2w 오류 → HTTP 상태/메시지 분류. 별칭(@/) 없이 node test로 검증할 수 있게 respond.ts에서 분리했다.
export function errorResult(e: unknown): { status: number; error: string } {
  if (e instanceof GateError) return { status: e.status, error: e.message };
  const msg = e instanceof Error ? e.message : String(e);
  if (/relation "c2w\.|relation "kg\.concept_webtoons/.test(msg)) return { status: 503, error: "c2w 스키마가 없습니다. npm run db:c2w 를 먼저 실행하세요." };
  if (isC2wColumnError(e)) return { status: 503, error: "c2w 스키마가 최신이 아닙니다. npm run db:c2w 를 실행하세요." };
  return { status: 500, error: msg.slice(0, 300) };
}
