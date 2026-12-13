import AppHeader from "@/components/AppHeader";
import BibleReviewClient from "@/components/c2w/BibleReviewClient";

// 캐릭터 바이블·참조 시트 검토(concept2webtoon.md §8). 시트 생성은 이 화면 또는 CLI, 승인은 여기서만.
export default function BiblePage() {
  return (
    <>
      <AppHeader subtitle="Concept → Webtoon · 캐릭터 바이블" />
      <BibleReviewClient />
    </>
  );
}
