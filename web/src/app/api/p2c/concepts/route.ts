import { requireSession } from "@/lib/server/auth";
import { allConcepts } from "@/lib/server/p2cQueries";

// GET /api/p2c/concepts → 고등 개념 전체(후보 밖 추가용)
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  try {
    return Response.json(await allConcepts());
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
