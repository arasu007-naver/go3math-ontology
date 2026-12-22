import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import {
  getInstagramOAuthConfig,
  INSTAGRAM_TOKEN_COOKIE,
  openInstagramToken,
} from "@/lib/server/instagramOAuth";

export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const cookieStore = await cookies();
  const token = openInstagramToken(cookieStore.get(INSTAGRAM_TOKEN_COOKIE)?.value);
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

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(INSTAGRAM_TOKEN_COOKIE);
  return res;
}
