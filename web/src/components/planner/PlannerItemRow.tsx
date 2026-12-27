"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, X } from "lucide-react";
import MathView from "@/components/MathView";
import QuestionCard from "@/components/math-ontology/QuestionCard";
import { KIND_LABEL } from "@/components/planner/plannerFormat";
import { api } from "@/lib/api";
import type { PlannerItemDTO } from "@/lib/planner/plan";
import type { PlannerItemContent } from "@/lib/server/plannerService";

export default function PlannerItemRow({
  item,
  today,
  context,
  busy,
  onPatch,
}: {
  item: PlannerItemDTO;
  today: string;
  context?: string;
  busy: boolean;
  onPatch: (itemId: number, patch: { result: PlannerItemDTO["result"] } | { date: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState<PlannerItemContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setOpen(!open);
    if (open || content) return;
    setError(null);
    try {
      const res = await api(`/api/planner/items/${item.id}`);
      const data = (await res.json()) as PlannerItemContent & { error?: string };
      if (res.ok) setContent(data);
      else setError(data.error ?? "내용을 불러오지 못했습니다.");
    } catch {
      setError("내용을 불러오는 중 네트워크 오류가 발생했습니다.");
    }
  };

  const resultButton = (value: "done" | "wrong", label: string, on: string) => (
    <button
      type="button"
      aria-pressed={item.result === value}
      disabled={busy}
      data-testid={`planner-${value}-${item.id}`}
      onClick={() => onPatch(item.id, { result: item.result === value ? null : value })}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap disabled:opacity-50 ${
        item.result === value ? on : "border-white/10 text-gray-400 hover:text-white"
      }`}
    >
      {value === "done" ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      {label}
    </button>
  );

  return (
    <li data-testid={`planner-item-${item.id}`} className="py-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className="flex min-w-0 flex-1 basis-60 items-center gap-2 text-left text-xs text-gray-200 hover:text-white"
        >
          {open ? <ChevronUp className="w-3.5 h-3.5 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0" />}
          <span className="shrink-0 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-gray-300">
            {KIND_LABEL[item.kind]}
          </span>
          {item.isReview && (
            <span className="shrink-0 rounded-md border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 text-[10px] text-amber-200">
              오답 복습
            </span>
          )}
          <span className={`min-w-0 truncate ${item.result ? "text-gray-500" : ""}`}>
            <MathView text={item.label} inline />
          </span>
          {context && <span className="shrink-0 text-[10px] text-gray-500">{context}</span>}
        </button>
        <span className="shrink-0 text-[11px] text-gray-400">{item.units}유닛</span>
        {!item.result && (
          <input
            type="date"
            aria-label="다른 날로 옮기기"
            title="다른 날로 옮기기"
            value={item.date}
            min={today}
            disabled={busy}
            data-testid={`planner-move-${item.id}`}
            onChange={(e) => e.target.value && e.target.value !== item.date && onPatch(item.id, { date: e.target.value })}
            className="rounded-lg border border-white/10 bg-[#0b0f19] px-2 py-1 text-[11px] text-gray-300 [color-scheme:dark]"
          />
        )}
        {resultButton("done", "완료", "border-emerald-500/50 bg-emerald-500/20 text-emerald-200")}
        {item.kind !== "concept" && resultButton("wrong", "오답", "border-rose-500/50 bg-rose-500/20 text-rose-200")}
      </div>
      {open && (
        <div className="mt-2">
          {error && <p className="text-xs text-rose-300">{error}</p>}
          {!content && !error && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
          {content?.problem && <QuestionCard problem={content.problem} index={0} />}
          {content?.concept && (
            <div className="rounded-xl border border-white/10 bg-black/25 p-4 text-xs leading-relaxed text-gray-200">
              {content.concept.statementHtml?.trim() ? (
                <MathView
                  text={content.concept.statementHtml}
                  html
                  className="db-item-body break-words [&_img]:max-w-full [&_img]:rounded [&_img]:bg-white [&_img]:p-1"
                />
              ) : (
                content.concept.statementPreview || "개념 설명이 등록되어 있지 않습니다."
              )}
            </div>
          )}
          {content && !content.problem && !content.concept && (
            <p className="text-xs text-gray-400">원본이 지워져 내용을 볼 수 없습니다.</p>
          )}
        </div>
      )}
    </li>
  );
}
