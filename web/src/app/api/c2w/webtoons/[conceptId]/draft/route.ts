import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { discardDraft, openDraft, setDraftTitle } from "@/lib/server/c2wEditService";
import { conceptIdParam, errorResponse } from "../../../respond";

type Ctx = RouteContext<"/api/c2w/webtoons/[conceptId]/draft">;
const actorOf = (s: { user: { email?: string | null; name?: string | null } }) => s.user.email || s.user.name || "unknown";

// GET → 편집 초안 열기(없으면 지금 게시 버전에서 만든다)
export async function GET(_req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await openDraft(id, actorOf(s)));
  } catch (e) {
    return errorResponse(e);
  }
}

const Title = z.object({ title: z.string().max(200).nullable() });
// PATCH { title } → 웹툰 제목(개념 제목과 따로)
export async function PATCH(request: Request, ctx: Ctx) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  const body = Title.safeParse(await request.json().catch(() => null));
  if (!id || !body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await setDraftTitle(id, body.data.title, actorOf(s)));
  } catch (e) {
    return errorResponse(e);
  }
}

// DELETE → 초안 버리기
export async function DELETE(_req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).conceptId);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    await discardDraft(id);
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
