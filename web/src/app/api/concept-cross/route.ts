import { requireSession } from "@/lib/server/auth";
import { handleRun, handleUnits } from "@/lib/server/conceptCrossHandlers";

// 단원 간 개념 연결: GET = 실행할 수 있는 단원 목록, POST {unitId} = 단원 1개를 판정해 승인 대기에 넣음
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  return handleUnits();
}

export async function POST(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  return handleRun(await req.json().catch(() => null));
}
