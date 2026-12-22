import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import {
  buildInstagramAuthUrl,
  createOAuthState,
  getInstagramOAuthConfig,
  INSTAGRAM_STATE_COOKIE,
  oauthCookieOptions,
} from "@/lib/server/instagramOAuth";

export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const cfg = getInstagramOAuthConfig(request);
  const { state, cookieValue } = createOAuthState(cfg.redirectUri);
  const authUrl = buildInstagramAuthUrl({
    appId: cfg.appId,
    configId: cfg.configId,
    redirectUri: cfg.redirectUri,
    state,
    graphVersion: cfg.graphVersion,
  });

  const res = NextResponse.redirect(authUrl);
  res.cookies.set(INSTAGRAM_STATE_COOKIE, cookieValue, oauthCookieOptions(10 * 60));
  return res;
}
