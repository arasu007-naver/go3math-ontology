import { requireSession } from "@/lib/server/auth";
import { listUnits } from "@/lib/server/l2oUnits";

// GET /api/l2o/units → 전체 2022 단원 {unitId, path} (ChapterDecisionDialog 용)
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    return Response.json({ units: (await listUnits()).map((u) => ({ unitId: u.unitId, path: u.path })) });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
