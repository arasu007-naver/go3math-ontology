import { NextResponse } from "next/server";
import { INSTAGRAM_TOKEN_COOKIE } from "@/lib/server/instagramOAuth";
import { SESSION_COOKIE } from "@/lib/server/session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(INSTAGRAM_TOKEN_COOKIE); // 다음 로그인 사용자가 앞 사람의 인스타그램 계정으로 게시하지 않게
  return res;
}
