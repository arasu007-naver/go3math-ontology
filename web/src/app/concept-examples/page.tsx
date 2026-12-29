import AppHeader from "@/components/AppHeader";
import ConceptExamplesClient from "@/components/concept-examples/ConceptExamplesClient";

export default function ConceptExamplesPage() {
  return (
    <>
      <AppHeader subtitle="개념 습득 문제(예제) 고르기" />
      <ConceptExamplesClient />
    </>
  );
}
