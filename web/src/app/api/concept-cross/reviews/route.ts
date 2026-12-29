import { requireSession } from "@/lib/server/auth";
import { handleDecide, handleReviews, handleUndo } from "@/lib/server/conceptCrossHandlers";

// 단원 간 개념 연결 승인: GET = 승인 대기 목록, POST {src, dst, approve} = 승인·거절, DELETE {src, dst} = 결정 되돌리기
export async function GET() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  return handleReviews();
}

export async function POST(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  return handleDecide(await req.json().catch(() => null), s.user.id);
}

export async function DELETE(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  return handleUndo(await req.json().catch(() => null));
}
