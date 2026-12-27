import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_NAV,
  chapterConceptsUrl,
  createSeqGuard,
  pickChapter,
  pickSubject,
  pickTrack,
  submitSearch,
  toggleExpanded,
} from "./conceptSearchNav.ts";

test("초기에는 과정이 선택되지 않는다", () => {
  assert.equal(INITIAL_NAV.trackId, null);
  assert.equal(INITIAL_NAV.subjectId, null);
});

test("과정을 바꾸면 과목·단원·펼침이 초기화된다", () => {
  let s = pickTrack(INITIAL_NAV, "basic");
  s = pickSubject(s, "sub1");
  s = pickChapter(s, "ch1").state;
  s = toggleExpanded(s, 5);
  const n = pickTrack(s, "high");
  assert.equal(n.trackId, "high");
  assert.equal(n.subjectId, null);
  assert.equal(n.chapterId, null);
  assert.equal(n.expandedId, null);
  assert.equal(n.view, "search");
  assert.equal(pickTrack(s, "basic"), s);
});

test("과목을 바꾸면 단원·펼침이 초기화되고 과정은 유지된다", () => {
  let s = pickSubject(pickTrack(INITIAL_NAV, "basic"), "a");
  s = toggleExpanded(pickChapter(s, "c").state, 1);
  const n = pickSubject(s, "b");
  assert.equal(n.trackId, "basic");
  assert.equal(n.subjectId, "b");
  assert.equal(n.chapterId, null);
  assert.equal(n.expandedId, null);
});

test("과정 없이 단원을 눌러도 아무 일도 없다", () => {
  const r = pickChapter(INITIAL_NAV, "c");
  assert.equal(r.needsLoad, false);
  assert.equal(r.state, INITIAL_NAV);
});

test("단원 선택은 로드가 필요하고 chapter 뷰가 된다", () => {
  const s = pickSubject(pickTrack(INITIAL_NAV, "high"), "a");
  const r = pickChapter(s, "c1");
  assert.equal(r.needsLoad, true);
  assert.equal(r.state.view, "chapter");
  assert.equal(r.state.chapterId, "c1");
});

test("카드 펼치기는 하나만, 다시 누르면 접힌다", () => {
  let s = toggleExpanded(INITIAL_NAV, 1);
  assert.equal(s.expandedId, 1);
  s = toggleExpanded(s, 2);
  assert.equal(s.expandedId, 2);
  s = toggleExpanded(s, 2);
  assert.equal(s.expandedId, null);
});

test("검색 제출 후에도 칩 선택은 유지되고 단원 칩을 다시 누르면 재로딩 없이 복귀", () => {
  let s = pickSubject(pickTrack(INITIAL_NAV, "basic"), "a");
  s = pickChapter(s, "c1").state;
  s = submitSearch(s);
  assert.equal(s.view, "search");
  assert.equal(s.trackId, "basic");
  assert.equal(s.chapterId, "c1");
  const r = pickChapter(s, "c1");
  assert.equal(r.state.view, "chapter");
  assert.equal(r.needsLoad, false);
});

test("모달 재오픈 시 초기 상태", () => {
  assert.deepEqual({ ...INITIAL_NAV }, { trackId: null, subjectId: null, chapterId: null, expandedId: null, view: "search" });
});

test("chapter-concepts URL에 unitId와 track, refresh가 들어간다", () => {
  assert.equal(chapterConceptsUrl("U 1", "high"), "/api/math-ontology/chapter-concepts?unitId=U%201&track=high");
  assert.ok(chapterConceptsUrl("U1", "basic", true).endsWith("&track=basic&refresh=1"));
});

test("연속 선택 시 마지막 요청만 유효하다", () => {
  const g = createSeqGuard();
  const a = g.next();
  const b = g.next();
  assert.equal(g.isLatest(a), false);
  assert.equal(g.isLatest(b), true);
  g.invalidate();
  assert.equal(g.isLatest(b), false);
});
