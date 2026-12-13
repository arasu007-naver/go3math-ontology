import AppHeader from "@/components/AppHeader";
import Concept2WebtoonClient from "@/components/c2w/Concept2WebtoonClient";

// 개념 웹툰(c2w) 검토 화면 (concept2webtoon.md §19). ?concept=<kg concept id> 이면 그 개념을 연다. 데이터는 /api/c2w 로 읽는다.
export default async function Concept2WebtoonPage({ searchParams }: PageProps<"/concept2webtoon">) {
  const sp = await searchParams;
  const concept = Number.parseInt(String(sp.concept ?? ""), 10) || null;
  return (
    <>
      <AppHeader subtitle="Concept → Webtoon" />
      <Concept2WebtoonClient initialConcept={concept} />
    </>
  );
}
