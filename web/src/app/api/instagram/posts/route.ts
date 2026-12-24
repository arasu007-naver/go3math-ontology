import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { IgHttpError, instagramState, startInstagramPost, type IgSource } from "@/lib/server/instagramService";
import { getInstagramOAuthConfig } from "@/lib/server/instagramOAuth";
import { instagramLoginOf } from "@/lib/server/instagramAuthHandlers";
import { withHasToken } from "@/lib/instagram/publishButtonState";
import type { IgLogin } from "@/lib/instagram/credentials";

const sourceOf = (v: unknown): IgSource | null => (v === "c2w" || v === "md2cartoon" ? v : null);
const fail = (e: unknown) => (e instanceof IgHttpError ? NextResponse.json(e.body, { status: e.status }) : errorResponse(e));
const bad = (m = "잘못된 요청입니다.") => NextResponse.json({ error: m }, { status: 400 });

// Chat Agent 의 Instagram 로그인이 현재 사용자 몫으로 DB 에 남긴 토큰
async function loginOf(req: Request, userId: string): Promise<IgLogin | null> {
  return instagramLoginOf(userId, getInstagramOAuthConfig(req).graphVersion);
}

// GET /api/instagram/posts?source=c2w|md2cartoon&id=N → 게시 상태·기본 캡션·슬라이드 계획
export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const u = new URL(req.url);
  const source = sourceOf(u.searchParams.get("source"));
  const id = conceptIdParam(u.searchParams.get("id") ?? "");
  if (!source || !id) return bad();
  try {
    const login = await loginOf(req, s.user.id);
    return NextResponse.json(withHasToken(await instagramState(source, id, login), login));
  } catch (e) {
    return fail(e);
  }
}

// POST /api/instagram/posts → 202, 게시는 서버에서 백그라운드로 돈다
export async function POST(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const source = sourceOf(b?.source);
  const id = typeof b?.id === "number" ? conceptIdParam(String(b.id)) : null;
  if (!b || !source || !id || typeof b.caption !== "string") return bad();
  if (b.accountId !== undefined && typeof b.accountId !== "string") return bad();
  if (b.licenseConfirmed !== true) return bad("라이선스 확인이 필요합니다.");
  try {
    const post = await startInstagramPost({ source, itemId: id, caption: b.caption, allowRepost: b.allowRepost === true, actor: s.user.email || s.user.name || s.user.id, login: await loginOf(req, s.user.id), accountId: b.accountId });
    return NextResponse.json({ post }, { status: 202 });
  } catch (e) {
    return fail(e);
  }
}
