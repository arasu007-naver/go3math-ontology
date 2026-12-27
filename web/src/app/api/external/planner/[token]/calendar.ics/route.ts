import { pool } from "@/lib/server/l2oPool";
import { renderCalendarFeed } from "@/lib/server/plannerCalendar";

type Ctx = { params: Promise<{ token: string }> };

// GET /api/external/planner/:token/calendar.ics — 캘린더 서비스가 로그인 없이 읽는 구독 주소(주소의 token 이 열쇠)
export async function GET(_request: Request, { params }: Ctx) {
  try {
    const body = await renderCalendarFeed(pool, (await params).token);
    if (body === null) return new Response("Not Found", { status: 404 });
    return new Response(body, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="math-planner.ics"',
        "Cache-Control": "private, no-cache",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    console.error("planner calendar", e);
    return new Response("Service Unavailable", { status: 503 });
  }
}
