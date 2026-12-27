import assert from "node:assert/strict";
import test from "node:test";
import { buildCalendar, foldLine, isStartTime, type CalendarItem } from "./ical.ts";

const item = (over: Partial<CalendarItem> = {}): CalendarItem => ({
  date: "2027-01-04", kind: "concept", label: "지수", units: 1, result: null, isReview: false, unitName: "지수함수와 로그함수", ...over,
});
const opts = { feedKey: "k", startTime: null, now: new Date("2026-12-27T00:00:00Z") };
const unfold = (s: string) => s.replace(/\r\n /g, "").split("\r\n");

test("하루에 종일 일정 하나, 유닛과 분을 합친다", () => {
  const lines = unfold(buildCalendar([item(), item({ kind: "exam", units: 3, label: "수능; 22번, $x^2\\times y$" }), item({ date: "2027-01-31" })], opts));
  assert.equal(lines.filter((l) => l === "BEGIN:VEVENT").length, 2);
  assert.ok(lines.includes("DTSTART;VALUE=DATE:20270104"));
  assert.ok(lines.includes("DTEND;VALUE=DATE:20270105"));
  assert.ok(lines.includes("DTEND;VALUE=DATE:20270201"), "월말을 넘긴다");
  assert.ok(lines.includes("SUMMARY:수학 4유닛(12분): 지수함수와 로그함수"));
  assert.ok(lines.includes("DESCRIPTION:□ [개념] 지수\\n□ [기출] 수능\\; 22번\\, x^2\\\\times y"));
  assert.equal(lines.at(-1), "");
});

test("시작 시각이 있으면 서울 시각을 UTC 로 바꿔 공부 시간만큼 잡는다", () => {
  const lines = unfold(buildCalendar([item({ units: 3 })], { ...opts, startTime: "08:30" }));
  assert.ok(lines.includes("DTSTART:20270103T233000Z"));
  assert.ok(lines.includes("DTEND:20270103T233900Z"));
});

test("끝낸 항목 표시와 고정된 UID", () => {
  const lines = unfold(buildCalendar([item({ result: "done" })], opts));
  assert.ok(lines.some((l) => l.startsWith("SUMMARY:✓ ")));
  assert.ok(lines.includes("UID:k-2027-01-04@planner.go3math"));
});

test("75바이트를 넘지 않게 접고, 펴면 원래 줄이다", () => {
  const line = `DESCRIPTION:${"가나다abc😀".repeat(40)}`;
  const folded = foldLine(line);
  assert.ok(folded.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
  assert.equal(folded.replace(/\r\n /g, ""), line);
});

test("시작 시각 형식", () => {
  assert.ok(isStartTime("00:00") && isStartTime("23:59"));
  assert.ok(!isStartTime("24:00") && !isStartTime("9:00"));
});
