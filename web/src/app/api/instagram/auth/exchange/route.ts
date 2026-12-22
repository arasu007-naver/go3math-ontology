import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import {
  exchangeInstagramCode,
  getInstagramOAuthConfig,
  INSTAGRAM_STATE_COOKIE,
  INSTAGRAM_TOKEN_COOKIE,
  verifyOAuthState,
} from "@/lib/server/instagramOAuth";
import { saveUserInstagramToken } from "@/lib/server/instagramTokenStore";

export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const body = (await request.json().catch(() => ({}))) as { code?: string; state?: string };
  const code = body.code?.trim();
  const state = body.state?.trim();
  if (!code) {
    return NextResponse.json({ error: "인가 코드(code)가 전달되지 않았습니다." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const stateCookie = cookieStore.get(INSTAGRAM_STATE_COOKIE)?.value;
  const verified = verifyOAuthState(stateCookie, state);
  if (!verified) {
    const res = NextResponse.json(
      { error: "OAuth 상태(state) 검증에 실패했거나 만료되었습니다. 다시 시도하세요." },
      { status: 400 },
    );
    res.cookies.delete(INSTAGRAM_STATE_COOKIE);
    return res;
  }

  const cfg = getInstagramOAuthConfig(request);
  try {
    const token = await exchangeInstagramCode({
      code,
      redirectUri: verified.redirectUri,
      appId: cfg.appId,
      appSecret: cfg.appSecret,
      graphVersion: cfg.graphVersion,
    });

    try {
      await saveUserInstagramToken(s.user.id, token);
    } catch (saveErr) {
      console.error("instagram token save failed:", saveErr instanceof Error ? saveErr.name : "error");
      const res = NextResponse.json({ error: "Instagram 토큰을 저장하지 못했습니다." }, { status: 502 });
      res.cookies.delete(INSTAGRAM_STATE_COOKIE);
      return res;
    }

    const res = NextResponse.json({
      ok: true,
      token,
      redirectUri: verified.redirectUri,
    });
    res.cookies.delete(INSTAGRAM_STATE_COOKIE);
    res.cookies.delete(INSTAGRAM_TOKEN_COOKIE);
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const res = NextResponse.json({ error: message }, { status: 502 });
    res.cookies.delete(INSTAGRAM_STATE_COOKIE);
    return res;
  }
}
