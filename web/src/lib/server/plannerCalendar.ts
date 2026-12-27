import crypto from "node:crypto";
import type { Pool } from "pg";
import { buildCalendar, type CalendarItem } from "../planner/ical.ts";
import type { CalendarFeedDTO } from "../planner/plan.ts";
import { PlannerError } from "./plannerService.ts";

// 사용자별 캘린더 구독 주소. 캘린더 서비스는 로그인할 수 없으므로 주소 안의 긴 임의 값이 열쇠다.

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
type FeedRow = { token: string; start_time: string | null };

const toDTO = (r: FeedRow | undefined): CalendarFeedDTO =>
  r ? { path: `/api/external/planner/${r.token}/calendar.ics`, startTime: r.start_time } : null;

export async function getCalendarFeed(db: Pool, userId: string): Promise<CalendarFeedDTO> {
  return toDTO((await db.query<FeedRow>("SELECT token, start_time FROM planner.calendar_feed WHERE user_id = $1", [userId])).rows[0]);
}

// 새 주소를 만든다. 이미 있으면 바꾸며, 이전 주소는 바로 끊긴다.
export async function issueCalendarFeed(db: Pool, userId: string): Promise<CalendarFeedDTO> {
  const token = crypto.randomBytes(32).toString("base64url");
  return toDTO(
    (
      await db.query<FeedRow>(
        `INSERT INTO planner.calendar_feed (user_id, token) VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET token = EXCLUDED.token, created_at = now()
         RETURNING token, start_time`,
        [userId, token]
      )
    ).rows[0]
  );
}

export async function setCalendarStartTime(db: Pool, userId: string, startTime: string | null): Promise<CalendarFeedDTO> {
  const row = (
    await db.query<FeedRow>(
      "UPDATE planner.calendar_feed SET start_time = $2 WHERE user_id = $1 RETURNING token, start_time",
      [userId, startTime]
    )
  ).rows[0];
  if (!row) throw new PlannerError(404, "캘린더 주소를 먼저 만들어 주세요.");
  return toDTO(row);
}

export async function removeCalendarFeed(db: Pool, userId: string): Promise<CalendarFeedDTO> {
  await db.query("DELETE FROM planner.calendar_feed WHERE user_id = $1", [userId]);
  return null;
}

// 주소가 맞지 않으면 null
export async function renderCalendarFeed(db: Pool, token: string, now = new Date()): Promise<string | null> {
  if (!TOKEN_RE.test(token)) return null;
  const feed = (
    await db.query<{ user_id: string; start_time: string | null }>(
      "SELECT user_id, start_time FROM planner.calendar_feed WHERE token = $1",
      [token]
    )
  ).rows[0];
  if (!feed) return null;
  const items = (
    await db.query<CalendarItem>(
      `SELECT i.study_date::text AS date, i.kind, i.label, i.units, i.result, i.review_of IS NOT NULL AS "isReview",
              p.unit_name AS "unitName"
         FROM planner.plan_item i JOIN planner.plan p ON p.id = i.plan_id
        WHERE p.user_id = $1 AND p.deleted_at IS NULL
        ORDER BY i.study_date, p.start_date, p.id, i.position, i.id`,
      [feed.user_id]
    )
  ).rows;
  const feedKey = crypto.createHash("sha256").update(token).digest("hex").slice(0, 16);
  return buildCalendar(items, { feedKey, startTime: feed.start_time, now });
}
