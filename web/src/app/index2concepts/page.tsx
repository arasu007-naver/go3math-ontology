import AppHeader from "@/components/AppHeader";
import Index2ConceptsClient from "@/components/i2c/Index2ConceptsClient";

// 색인 → 개념(주 0~1 + 관련 0~2) 검토 화면 (카드 #236). 데이터는 클라이언트가 /api/i2c 로 읽는다.
export default function Index2ConceptsPage() {
  return (
    <>
      <AppHeader subtitle="Index → Concepts" />
      <Index2ConceptsClient />
    </>
  );
}
