import { NextResponse } from "next/server";
import { INSTAGRAM_TOKEN_COOKIE } from "@/lib/server/instagramOAuth";
import { SESSION_COOKIE } from "@/lib/server/session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(INSTAGRAM_TOKEN_COOKIE); // 예전 쿠키만 정리. 토큰은 사용자에 묶여 있어 다음 사용자가 쓸 수 없음
  return res;
}
