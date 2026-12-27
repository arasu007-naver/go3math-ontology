// 개념 검색 모달의 칩 탐색(과정 → 과목 → 단원 → 카드 펼치기) 상태 전이. UI와 분리해 node --test로 검증한다.

export type NavState = {
  trackId: "basic" | "high" | null;
  subjectId: string | null;
  chapterId: string | null;
  expandedId: number | null;
  view: "search" | "chapter";
};

export const INITIAL_NAV: NavState = {
  trackId: null,
  subjectId: null,
  chapterId: null,
  expandedId: null,
  view: "search",
};

const clearChapter = (s: NavState): NavState => ({ ...s, chapterId: null, expandedId: null, view: "search" });

export function pickTrack(s: NavState, id: "basic" | "high"): NavState {
  if (s.trackId === id) return s;
  return { ...clearChapter(s), subjectId: null, trackId: id };
}

export function pickSubject(s: NavState, id: string): NavState {
  if (s.subjectId === id) return s;
  return { ...clearChapter(s), subjectId: id };
}

/** 단원 칩 선택. needsLoad가 true면 개념 목록을 새로 불러와야 한다. */
export function pickChapter(s: NavState, chapterId: string): { state: NavState; needsLoad: boolean } {
  if (!s.trackId) return { state: s, needsLoad: false };
  if (s.chapterId === chapterId && s.view === "search") {
    return { state: { ...s, view: "chapter" }, needsLoad: false };
  }
  return { state: { ...s, chapterId, expandedId: null, view: "chapter" }, needsLoad: true };
}

export function toggleExpanded(s: NavState, conceptId: number): NavState {
  return { ...s, expandedId: s.expandedId === conceptId ? null : conceptId };
}

export function submitSearch(s: NavState): NavState {
  return { ...s, view: "search" };
}

export function chapterConceptsUrl(unitId: string, track: string, refresh = false): string {
  return `/api/math-ontology/chapter-concepts?unitId=${encodeURIComponent(unitId)}&track=${track}${refresh ? "&refresh=1" : ""}`;
}

/** 마지막 요청만 유효하게 하는 요청 번호 가드. */
export function createSeqGuard() {
  let seq = 0;
  return {
    next: () => ++seq,
    invalidate: () => {
      seq++;
    },
    isLatest: (n: number) => n === seq,
  };
}
