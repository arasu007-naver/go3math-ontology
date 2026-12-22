import { z } from "zod";
import { BoardTextsSchema } from "@/lib/c2w/boardText";
import { requireSession } from "@/lib/server/auth";
import { addDraftPanel, deleteDraftPanel, editDraftPanel, replaceDraftPanel } from "@/lib/server/mdCartoonEditService";
import { conceptIdParam, errorResponse } from "@/app/api/c2w/respond";
import { Bubble, PngDataUrl, pngBytes, readBody } from "@/app/api/c2w/webtoons/edit-body";

type Ctx = RouteContext<"/api/md2cartoon/cartoons/[id]/draft/panels">;
const actorOf = (s: { user: { email?: string | null; name?: string | null } }) => s.user.email || s.user.name || "unknown";
const PanelId = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/);

async function run(request: Request, ctx: Ctx, fn: (id: number, actor: string) => Promise<unknown>) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const id = conceptIdParam((await ctx.params).id);
  if (!id) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await fn(id, actorOf(s)));
  } catch (e) {
    if (e instanceof z.ZodError) return Response.json({ error: `잘못된 요청입니다: ${e.issues[0]?.path.join(".") || "본문"} — ${e.issues[0]?.message ?? ""}` }, { status: 400 });
    return errorResponse(e);
  }
}

const Add = z.object({ kind: z.enum(["board", "note"]), afterId: PanelId.nullable(), png: PngDataUrl, canvas: z.unknown(), altText: z.string().max(2000) });
// POST { kind, afterId, png, canvas, altText } → 판서·노트 패널 넣기(afterId null = 맨 앞)
export async function POST(request: Request, ctx: Ctx) {
  return run(request, ctx, async (id, actor) => {
    const b = Add.parse(await readBody(request));
    return addDraftPanel(id, { kind: b.kind, afterId: b.afterId, png: pngBytes(b.png), canvas: b.canvas, altText: b.altText }, actor);
  });
}

const Edit = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("edit"), id: PanelId, withBubbles: z.boolean(), bubbles: z.array(Bubble).max(30), formulas: z.array(z.object({ latex: z.string().max(500), x: z.number().finite(), y: z.number().finite() })).max(20), snapshot: PngDataUrl, overlayJson: z.unknown(), crop: z.object({ top: z.number().int().min(0), bottom: z.number().int().min(0) }), boardItems: BoardTextsSchema.optional() }),
  z.object({ mode: z.literal("redraw"), id: PanelId, png: PngDataUrl, canvas: z.unknown(), altText: z.string().max(2000) }),
]);
// PUT { mode: "edit", snapshot, … } 패널 편집(캔버스 스냅숏으로 패널 그림 바꾸기) / { mode: "redraw", … } 판서·노트 다시 그리기
export async function PUT(request: Request, ctx: Ctx) {
  return run(request, ctx, async (id, actor) => {
    const b = Edit.parse(await readBody(request));
    if (b.mode === "redraw") return replaceDraftPanel(id, { id: b.id, png: pngBytes(b.png), canvas: b.canvas, altText: b.altText }, actor);
    return editDraftPanel(id, { id: b.id, withBubbles: b.withBubbles, bubbles: b.bubbles, formulas: b.formulas, snapshot: pngBytes(b.snapshot), overlayJson: b.overlayJson, crop: b.crop, boardItems: b.boardItems }, actor);
  });
}

// DELETE ?id=패널 → 초안에서 패널 지우기
export async function DELETE(request: Request, ctx: Ctx) {
  return run(request, ctx, async (id, actor) => deleteDraftPanel(id, PanelId.parse(new URL(request.url).searchParams.get("id")), actor));
}
