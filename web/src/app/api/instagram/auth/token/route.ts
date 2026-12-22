import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import {
  getInstagramOAuthConfig,
  INSTAGRAM_TOKEN_COOKIE,
} from "@/lib/server/instagramOAuth";
import { deleteUserInstagramToken, loadUserInstagramToken } from "@/lib/server/instagramTokenStore";

export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const token = await loadUserInstagramToken(s.user.id);
  const cfg = getInstagramOAuthConfig(request);

  return NextResponse.json({
    connected: Boolean(token),
    token,
    config: {
      appId: cfg.appId,
      configId: cfg.configId,
      redirectUri: cfg.redirectUri,
      hasAppSecret: Boolean(cfg.appSecret),
    },
  });
}

export async function DELETE() {
  const s = await requireSession();
  if (s instanceof Response) return s;

  try {
    await deleteUserInstagramToken(s.user.id);
  } catch {
    return NextResponse.json({ error: "Instagram 토큰을 삭제하지 못했습니다." }, { status: 502 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(INSTAGRAM_TOKEN_COOKIE);
  return res;
}
