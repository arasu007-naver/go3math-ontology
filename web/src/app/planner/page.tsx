import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";
import PlannerClient from "@/components/planner/PlannerClient";

export default function PlannerPage() {
  return (
    <>
      <AppHeader subtitle="단원별 학습 플래너" />
      <Suspense
        fallback={
          <main className="flex-1 min-h-0 overflow-y-auto bg-[#0b0f19] flex items-center justify-center">
            <div className="text-xs text-gray-400">플래너를 준비하는 중입니다…</div>
          </main>
        }
      >
        <PlannerClient />
      </Suspense>
    </>
  );
}
