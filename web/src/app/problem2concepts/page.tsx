import AppHeader from "@/components/AppHeader";
import Problem2ConceptsClient from "@/components/p2c/Problem2ConceptsClient";

// 기출문제 → 개념(주 1 + 보조 0~2) 검토 화면 (카드 #207 §14). 데이터는 클라이언트가 /api/p2c 로 읽는다.
export default function Problem2ConceptsPage() {
  return (
    <>
      <AppHeader subtitle="Problem → Concepts" />
      <Problem2ConceptsClient />
    </>
  );
}
