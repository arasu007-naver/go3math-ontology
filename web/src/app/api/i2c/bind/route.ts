import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { bindAll } from "@/lib/server/i2cQueries";

const Body = z.object({ write: z.boolean() });

// POST /api/i2c/bind → 확정된 i2c 결과를 KG(dev) 엣지에 반영(CLI `i2c apply`). write=false 는 dry-run.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  try {
    return Response.json(await bindAll(body.data.write, s.user.email || s.user.name));
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
