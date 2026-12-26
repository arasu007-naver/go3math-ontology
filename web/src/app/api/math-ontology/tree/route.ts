import { requireSession } from "@/lib/server/auth";
import { getMathOntologyTree } from "@/lib/server/mathOntologyQueries";

// GET /api/math-ontology/tree — 학생용 Go3 Math 온톨로지 계층 트리 (기본 과정 6과목 / 고등학교 과정 7과목)
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;

  try {
    const tree = await getMathOntologyTree();
    return Response.json(tree);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
