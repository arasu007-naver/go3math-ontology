import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeCartoonScript } from "@/lib/server/md2cartoonService";

const Body = z.object({
  kind: z.enum(["story", "concept"]),
  fileName: z.string().min(1).max(200),
  md: z.string().min(1).max(200000),
  range: z.object({ from: z.number().int().min(1), to: z.number().int().min(1) }).refine((r) => r.to >= r.from).optional(),
  rangeTitle: z.string().min(1).max(300).optional(),
  title: z.string().trim().min(1).max(300).optional(),
});

// POST /api/md2cartoon/script { kind, fileName, md, range?, rangeTitle? } → 카툰 스크립트(콘티) 텍스트
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "kind, fileName(1~200자), md(1~200000자)가 필요합니다." }, { status: 400 });
  const r = await writeCartoonScript({ ...body.data, actor: s.user.email || s.user.name });
  return NextResponse.json(r.body, { status: r.status });
}
