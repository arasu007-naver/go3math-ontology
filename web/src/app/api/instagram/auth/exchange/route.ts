import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { INSTAGRAM_STATE_COOKIE } from "@/lib/server/instagramOAuth";
import { handleInstagramExchange } from "@/lib/server/instagramAuthHandlers";

export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const body = (await request.json().catch(() => ({}))) as { code?: string; state?: string };
  const stateCookie = (await cookies()).get(INSTAGRAM_STATE_COOKIE)?.value;
  const r = await handleInstagramExchange({ userId: s.user.id, request, body, stateCookie });
  const res = NextResponse.json(r.body, { status: r.status });
  for (const name of r.deleteCookies) res.cookies.delete(name);
  return res;
}
