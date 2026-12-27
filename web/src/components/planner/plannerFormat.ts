import { MINUTES_PER_UNIT, weekdayOf, type ItemKind } from "@/lib/planner/plan";

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const KIND_LABEL: Record<ItemKind, string> = {
  concept: "개념",
  example: "예시·유제",
  chapter: "단원문제",
  exam: "기출",
};

export const formatDate = (date: string) =>
  `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일(${WEEKDAYS[weekdayOf(date)]})`;

export const formatUnits = (units: number) => `${units}유닛(${units * MINUTES_PER_UNIT}분)`;

export const sumUnits = (items: { units: number }[]) => items.reduce((s, i) => s + i.units, 0);
