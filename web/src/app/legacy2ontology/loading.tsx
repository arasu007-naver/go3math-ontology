import AppHeader from "@/components/AppHeader";

// 페이지가 DB(원격 MariaDB + KG Postgres)를 읽는 동안 이전 화면에 머물지 않고 바로 넘어와 이걸 보여 준다
export default function Legacy2OntologyLoading() {
  return (
    <>
      <AppHeader subtitle="Legacy → Ontology" />
      <div className="flex items-center justify-center gap-3 py-24 text-sm text-gray-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
        legacy 개념을 불러오는 중…
      </div>
    </>
  );
}
