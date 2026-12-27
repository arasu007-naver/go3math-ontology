// 플래너 일정을 iCalendar(RFC 5545) 문서로 만든다. 구글·애플·Microsoft 캘린더가 주소로 구독해 읽는다.
import { MINUTES_PER_UNIT, addDays, type ItemKind, type ItemResult } from "./plan.ts";

export type CalendarItem = {
  date: string; // YYYY-MM-DD (Asia/Seoul)
  kind: ItemKind;
  label: string;
  units: number;
  result: ItemResult | null;
  isReview: boolean;
  unitName: string;
};

const KIND_TEXT: Record<ItemKind, string> = { concept: "개념", example: "예시·유제", chapter: "단원문제", exam: "기출" };

export const isStartTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");

// 한 줄은 75바이트까지. 한글이 바이트 중간에서 끊기지 않게 글자 단위로 접는다.
export function foldLine(line: string): string {
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (bytes + n > 75) {
      out.push(cur);
      cur = " ";
      bytes = 1;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join("\r\n");
}

const compact = (iso: string) => iso.replace(/[-:]/g, "");
const utcStamp = (d: Date) => `${compact(d.toISOString().slice(0, 19))}Z`;

// 하루에 일정 하나. startTime(서울 시각 HH:MM)이 있으면 그 시각부터 공부 시간만큼, 없으면 종일 일정이다.
export function buildCalendar(
  items: CalendarItem[],
  opts: { feedKey: string; startTime: string | null; now: Date }
): string {
  const days = new Map<string, CalendarItem[]>();
  for (const i of items) days.set(i.date, [...(days.get(i.date) ?? []), i]);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Go3 Math Ontology//Planner//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:수학 플래너",
    "X-WR-TIMEZONE:Asia/Seoul",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const date of [...days.keys()].sort()) {
    const list = days.get(date)!;
    const units = list.reduce((s, i) => s + i.units, 0);
    const minutes = units * MINUTES_PER_UNIT;
    const names = [...new Set(list.map((i) => i.unitName))].join(", ");
    const allDone = list.every((i) => i.result);
    const detail = list.map(
      (i) => `${i.result ? "✓" : "□"} [${KIND_TEXT[i.kind]}${i.isReview ? ", 오답 복습" : ""}] ${i.label.replace(/\$/g, "")}`
    );
    lines.push("BEGIN:VEVENT", `UID:${opts.feedKey}-${date}@planner.go3math`, `DTSTAMP:${utcStamp(opts.now)}`);
    if (opts.startTime) {
      const start = new Date(`${date}T${opts.startTime}:00+09:00`);
      lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(new Date(start.getTime() + minutes * 60_000))}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${compact(date)}`, `DTEND;VALUE=DATE:${compact(addDays(date, 1))}`, "TRANSP:TRANSPARENT");
    }
    lines.push(
      `SUMMARY:${escapeText(`${allDone ? "✓ " : ""}수학 ${units}유닛(${minutes}분): ${names}`)}`,
      `DESCRIPTION:${escapeText(detail.join("\n"))}`,
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
