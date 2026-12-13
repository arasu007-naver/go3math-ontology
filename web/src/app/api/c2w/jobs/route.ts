import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { conceptIdOf, listJobs, startConceptJob } from "@/lib/server/c2wService";
import { errorResponse } from "../respond";

const Body = z.union([z.object({ conceptId: z.number().int().positive(), manuscript: z.string() }), z.object({ conceptId: z.number().int().positive() }), z.object({ legacyId: z.number().int().positive() })]);

// POST /api/c2w/jobs { conceptId } | { legacyId } → c2w 시작(묶음 → 개요 → 스크립트 → 검증, script_review 에서 멈춤)
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const raw = await request.json().catch(() => null);
  if (raw && typeof raw === "object" && "manuscript" in raw) {
    const m = (raw as { manuscript: unknown }).manuscript;
    if (typeof m !== "string" || !m.trim() || m.length > 20000) return Response.json({ error: "manuscript 는 1~20000자여야 합니다." }, { status: 400 });
  }
  const body = Body.safeParse(raw);
  if (!body.success) return Response.json({ error: "conceptId 또는 legacyId(양의 정수)가 필요합니다." }, { status: 400 });
  try {
    const conceptId = await conceptIdOf(body.data);
    if (!conceptId) return Response.json({ error: "이 개념은 아직 KG(kg.math_concepts)로 이전되지 않았습니다." }, { status: 404 });
    const r = await startConceptJob(conceptId, s.user.email || s.user.name, process.env, "manuscript" in body.data ? { manuscript: body.data.manuscript } : {});
    return Response.json(r, { status: r.started ? 202 : 200 });
  } catch (e) {
    return errorResponse(e);
  }
}

// GET /api/c2w/jobs?status=&reason= → 검토 목록
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const u = new URL(request.url);
  try {
    return Response.json({ items: await listJobs({ status: u.searchParams.get("status") || undefined, reason: u.searchParams.get("reason") || undefined }) });
  } catch (e) {
    return errorResponse(e);
  }
}
