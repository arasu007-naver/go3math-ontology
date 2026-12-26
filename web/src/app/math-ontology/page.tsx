import AppHeader from "@/components/AppHeader";
import MathOntologyClient from "@/components/math-ontology/MathOntologyClient";

export default function MathOntologyPage() {
  return (
    <>
      <AppHeader subtitle="Go3 Math 계층형 온톨로지 · 기본 과정 & 고등학교 과정 방사형 탐색" />
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0b0f19] text-gray-100">
        <MathOntologyClient />
      </div>
    </>
  );
}
