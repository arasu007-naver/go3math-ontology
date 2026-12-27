import { MINUTES_PER_UNIT, presetOf, weekdayOf, type ContentPreset, type ItemKind, type PlanOptions } from "@/lib/planner/plan";

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const KIND_LABEL: Record<ItemKind, string> = {
  concept: "개념",
  example: "예시·유제",
  chapter: "단원문제",
  exam: "기출",
};

export const PRESET_LABEL: Record<ContentPreset, string> = {
  all: "개념과 문제",
  concepts: "개념만",
  problems: "문제만",
};

// 예: "개념 2개, 문제만"
export function describeOptions(unitId: string, options: PlanOptions): string {
  const preset = presetOf(unitId, options);
  return `${options.conceptIds ? `개념 ${options.conceptIds.length}개` : "단원 전체"}, ${
    preset === "custom" ? "직접 고른 구성" : PRESET_LABEL[preset]
  }`;
}

export const formatDate = (date: string) =>
  `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일(${WEEKDAYS[weekdayOf(date)]})`;

export const formatUnits = (units: number) => `${units}유닛(${units * MINUTES_PER_UNIT}분)`;

export const sumUnits = (items: { units: number }[]) => items.reduce((s, i) => s + i.units, 0);
