import { z } from "zod";
import { isStartTime } from "@/lib/planner/ical";
import { pool } from "@/lib/server/l2oPool";
import { plannerRoute, readBody } from "@/lib/server/plannerApi";
import {
  getCalendarFeed,
  issueCalendarFeed,
  removeCalendarFeed,
  setCalendarStartTime,
} from "@/lib/server/plannerCalendar";

const Patch = z.object({
  startTime: z.string().refine(isStartTime, "시작 시각은 HH:MM 형식이어야 합니다.").nullable(),
});

const feedRoute = (fn: (userId: string) => ReturnType<typeof getCalendarFeed>) =>
  plannerRoute(async (userId) => ({ feed: await fn(userId) }));

// GET /api/planner/calendar — 내 캘린더 구독 주소
export async function GET() {
  return feedRoute((userId) => getCalendarFeed(pool, userId));
}

// POST /api/planner/calendar — 주소를 새로 만들거나 바꾼다(이전 주소는 끊긴다)
export async function POST() {
  return feedRoute((userId) => issueCalendarFeed(pool, userId));
}

// PATCH /api/planner/calendar {startTime} — 일정 시작 시각. null 이면 종일
export async function PATCH(request: Request) {
  return feedRoute(async (userId) =>
    setCalendarStartTime(pool, userId, Patch.parse(await readBody(request)).startTime)
  );
}

// DELETE /api/planner/calendar — 연결 끊기
export async function DELETE() {
  return feedRoute((userId) => removeCalendarFeed(pool, userId));
}
