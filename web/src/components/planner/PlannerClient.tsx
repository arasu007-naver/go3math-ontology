"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import PlannerCalendarPanel from "@/components/planner/PlannerCalendarPanel";
import PlannerCreateForm from "@/components/planner/PlannerCreateForm";
import PlannerItemRow from "@/components/planner/PlannerItemRow";
import PlannerPlanCard from "@/components/planner/PlannerPlanCard";
import { formatDate, sumUnits } from "@/components/planner/plannerFormat";
import { api } from "@/lib/api";
import { MAX_DAILY_UNITS, MINUTES_PER_UNIT, isPlannerUnitId, type PlannerState } from "@/lib/planner/plan";

async function requestState(url: string, init?: RequestInit): Promise<PlannerState> {
  const res = await api(url, init);
  const data = (await res.json().catch(() => ({}))) as PlannerState & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `요청을 처리하지 못했습니다. (HTTP ${res.status})`);
  return data;
}

const messageOf = (e: unknown) =>
  e instanceof Error && !(e instanceof TypeError) ? e.message : "네트워크 오류가 발생했습니다.";

export default function PlannerClient() {
  const requested = useSearchParams().get("unitId")?.trim() ?? "";
  const requestedUnitId = isPlannerUnitId(requested) ? requested : null;
  const [state, setState] = useState<PlannerState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(requestedUnitId !== null);

  useEffect(() => {
    let cancelled = false;
    requestState("/api/planner/plans")
      .then((s) => !cancelled && setState(s))
      .catch((e) => !cancelled && setError(messageOf(e)));
    return () => {
      cancelled = true;
    };
  }, []);

  const mutate = async (url: string, method: string, body?: unknown) => {
    setBusy(true);
    setError(null);
    try {
      setState(
        await requestState(url, {
          method,
          ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
        })
      );
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const patchItem = (itemId: number, patch: object) => mutate(`/api/planner/items/${itemId}`, "PATCH", patch);

  const todays = state
    ? state.plans.flatMap((p) => p.items.filter((i) => i.date === state.today).map((item) => ({ item, plan: p })))
    : [];
  const units = sumUnits(todays.map((t) => t.item));
  const finished = sumUnits(todays.filter((t) => t.item.result).map((t) => t.item));

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-[#0b0f19]">
      <div className="mx-auto max-w-5xl space-y-5 p-4 pb-24 sm:p-6 sm:pb-24">
        {error && (
          <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </p>
        )}
        {!state && !error && (
          <p className="flex items-center justify-center gap-2 py-16 text-xs text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            플래너를 불러오는 중입니다…
          </p>
        )}
        {state && (
          <>
            <section data-testid="planner-today" className="glass rounded-2xl border border-white/10 bg-[#121824]/70 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] text-gray-400">{formatDate(state.today)}</p>
                  <h2 className="text-base font-bold text-white">오늘 할 일</h2>
                </div>
                <p className="text-xs text-gray-300">
                  <span className="text-lg font-bold text-orange-300">{units}</span> / {MAX_DAILY_UNITS}유닛,{" "}
                  {units * MINUTES_PER_UNIT}분 중 {finished * MINUTES_PER_UNIT}분 끝냄
                </p>
              </div>
              {todays.length === 0 ? (
                <p className="py-4 text-xs text-gray-400">
                  {state.plans.length === 0
                    ? "아직 만든 플래너가 없습니다. 아래에서 단원을 골라 만들어 보세요."
                    : "오늘 배정된 항목이 없습니다."}
                </p>
              ) : (
                <ul className="divide-y divide-white/5">
                  {todays.map(({ item, plan }) => (
                    <PlannerItemRow
                      key={item.id}
                      item={item}
                      today={state.today}
                      context={state.plans.length > 1 ? plan.unitName : undefined}
                      busy={busy}
                      onPatch={patchItem}
                    />
                  ))}
                </ul>
              )}
            </section>

            {creating || state.plans.length === 0 ? (
              <PlannerCreateForm
                today={state.today}
                initialUnitId={requestedUnitId}
                onCreated={(next) => {
                  setState(next);
                  setCreating(false);
                }}
                onCancel={state.plans.length > 0 ? () => setCreating(false) : null}
              />
            ) : (
              <button
                type="button"
                data-testid="planner-new"
                onClick={() => setCreating(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-400"
              >
                <Plus className="w-3.5 h-3.5" />
                단원 플래너 만들기
              </button>
            )}

            {state.plans.length > 0 && <PlannerCalendarPanel />}

            {state.plans.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-bold text-white">단원 일정</h2>
                {state.plans.map((p) => (
                  <PlannerPlanCard
                    key={p.id}
                    plan={p}
                    today={state.today}
                    busy={busy}
                    onPatch={patchItem}
                    onReflow={(id) => mutate(`/api/planner/plans/${id}/reflow`, "POST")}
                    onDelete={(id) => mutate(`/api/planner/plans/${id}`, "DELETE")}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
