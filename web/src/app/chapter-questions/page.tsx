import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";
import ChapterQuestionsClient from "@/components/math-ontology/ChapterQuestionsClient";

export default function ChapterQuestionsPage() {
  return (
    <>
      <AppHeader subtitle="단원 문제 · 해답 펼치기 및 수정 요청" />
      <Suspense
        fallback={
          <main className="flex-1 min-h-0 overflow-y-auto bg-[#0b0f19] flex items-center justify-center">
            <div className="text-xs text-gray-400">
              단원 문제 페이지를 준비하는 중입니다…
            </div>
          </main>
        }
      >
        <ChapterQuestionsClient />
      </Suspense>
    </>
  );
}
