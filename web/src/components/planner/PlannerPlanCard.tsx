"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import PlannerItemRow from "@/components/planner/PlannerItemRow";
import { describeOptions, formatDate, formatUnits, sumUnits } from "@/components/planner/plannerFormat";
import type { PlannerItemDTO, PlannerPlanDTO } from "@/lib/planner/plan";

export default function PlannerPlanCard({
  plan,
  today,
  busy,
  onPatch,
  onReflow,
  onDelete,
}: {
  plan: PlannerPlanDTO;
  today: string;
  busy: boolean;
  onPatch: React.ComponentProps<typeof PlannerItemRow>["onPatch"];
  onReflow: (planId: number) => void;
  onDelete: (planId: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const total = sumUnits(plan.items);
  const finished = sumUnits(plan.items.filter((i) => i.result));
  const percent = total ? Math.round((finished / total) * 100) : 0;
  const overdue = plan.items.filter((i) => !i.result && i.date < today);
  const days = new Map<string, PlannerItemDTO[]>();
  for (const i of plan.items) days.set(i.date, [...(days.get(i.date) ?? []), i]);
  const dates = [...days.keys()].sort();

  return (
    <article
      data-testid={`planner-plan-${plan.id}`}
      className="glass rounded-2xl border border-white/10 bg-[#121824]/70 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          <span className="min-w-0">
            <span className="block text-[11px] text-gray-400">{plan.subjectName}, {describeOptions(plan.unitId, plan.options)}</span>
            <span className="block truncate text-sm font-bold text-white">{plan.unitName}</span>
          </span>
        </button>
        <span className="text-[11px] text-gray-400">
          {dates.length > 0 && `${formatDate(dates[0])}부터 ${formatDate(dates[dates.length - 1])}까지`}
        </span>
        {confirming ? (
          <span className="flex items-center gap-1.5 text-[11px] text-gray-300">
            이 플래너를 지울까요?
            <button
              type="button"
              disabled={busy}
              onClick={() => onDelete(plan.id)}
              className="rounded-lg border border-rose-500/50 bg-rose-500/20 px-2 py-1 font-semibold text-rose-200"
            >
              지우기
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="rounded-lg border border-white/10 px-2 py-1">
              취소
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-[11px] text-gray-500 hover:text-rose-300">
            삭제
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={`${plan.unitName} 진행률`}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full bg-orange-500" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-[11px] text-gray-300">
          {total}유닛 중 {finished}유닛 끝냄
        </span>
      </div>

      {overdue.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
          <span>
            밀린 항목이 {overdue.length}개, {formatUnits(sumUnits(overdue))} 있습니다.
          </span>
          <button
            type="button"
            disabled={busy}
            data-testid={`planner-reflow-${plan.id}`}
            onClick={() => onReflow(plan.id)}
            className="rounded-lg border border-amber-400/50 px-2.5 py-1 font-semibold hover:bg-amber-400/20 disabled:opacity-50"
          >
            오늘부터 다시 배정
          </button>
        </div>
      )}

      {open &&
        dates.map((date) => {
          const list = days.get(date)!;
          return (
            <section key={date}>
              <h4 className="flex justify-between border-b border-white/10 pb-1 text-[11px] font-semibold text-gray-300">
                <span>
                  {formatDate(date)}
                  {date === today && <span className="ml-1.5 text-orange-300">오늘</span>}
                </span>
                <span className="text-gray-400">{formatUnits(sumUnits(list))}</span>
              </h4>
              <ul className="divide-y divide-white/5">
                {list.map((i) => (
                  <PlannerItemRow key={i.id} item={i} today={today} busy={busy} onPatch={onPatch} />
                ))}
              </ul>
            </section>
          );
        })}
    </article>
  );
}
