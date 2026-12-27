import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "Node", "MouseEvent", "KeyboardEvent", "Event"]) {
  Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { default: Modal } = await import("@/components/agent/ConceptSearchFormModal");

const ch = (id, order, n = 2) => ({ id: `ch-${id}`, unitId: `u-${id}`, name: `단원${id}`, order, conceptCount: n });
const TREE = {
  tracks: [
    {
      id: "basic",
      name: "기본",
      subtitle: "",
      subjects: [
        { id: "s-b2", name: "식과 계산", order: 2, chapters: [ch("b2a", 1)] },
        { id: "s-b1", name: "수와 연산", order: 1, chapters: [ch("b1b", 2), ch("b1a", 1)] },
      ],
    },
    { id: "high", name: "고등", subtitle: "", subjects: [{ id: "s-h1", name: "공통수학1", order: 1, chapters: [ch("h1a", 1)] }] },
  ],
};
const concept = (id, extra = {}) => ({
  id, sourceId: id, title: `개념${id}`, statementHtml: `<b>설명${id}</b>`, statementPreview: "", conceptType: "x",
  schoolType: "x", exampleCount: id, unitId: "u", ...extra,
});

let calls = [];
let chapterHandler = () => ({ concepts: [] });
let searchItems = [];
globalThis.fetch = async (url) => {
  calls.push(url);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status });
  if (url.startsWith("/api/math-ontology/tree")) return json(TREE);
  if (url.startsWith("/api/math-ontology/chapter-concepts")) {
    const r = await chapterHandler(new URL(url, "http://x"));
    return r instanceof Response ? r : json({ concepts: r.concepts });
  }
  if (url.startsWith("/api/graph/search")) return json({ items: searchItems });
  return json({}, 404);
};

const q = (id) => document.querySelector(`[data-testid="${id}"]`);
const all = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)];
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const click = async (id) => { await act(async () => { q(id).dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await settle(); };

let root;
async function mount() {
  document.body.innerHTML = "<div id='r'></div>";
  root = createRoot(document.getElementById("r"));
  await act(async () => root.render(React.createElement(Modal, { open: true, onClose() {} })));
  await settle();
}
async function unmount() { await act(async () => root.unmount()); }
async function reopen(open) { await act(async () => root.render(React.createElement(Modal, { open, onClose() {} }))); await settle(); }

test("처음에는 과정 칩 두 개가 radiogroup 안에 있고 아무것도 선택되지 않으며 과목·단원 줄이 없다", async () => {
  await mount();
  const group = q("concept-search-track-group");
  assert.equal(group.getAttribute("role"), "radiogroup");
  assert.deepEqual(all("concept-search-track-basic").concat(all("concept-search-track-high")).map((e) => e.textContent), ["기본 과정", "고등학교 과정"]);
  for (const id of ["basic", "high"]) assert.equal(q(`concept-search-track-${id}`).getAttribute("aria-checked"), "false");
  assert.equal(document.querySelectorAll('[data-testid^="concept-search-subject-"]').length, 0);
  assert.equal(document.querySelectorAll('[data-testid^="concept-search-chapter-"]').length, 0);
  await unmount();
});

test("과정·과목 선택은 order 순 칩을 보이고 바꾸면 아래 단계가 초기화된다", async () => {
  await mount();
  await click("concept-search-track-basic");
  assert.equal(q("concept-search-track-basic").getAttribute("aria-checked"), "true");
  assert.equal(q("concept-search-track-high").getAttribute("aria-checked"), "false");
  const subjects = () => [...document.querySelectorAll('[data-testid^="concept-search-subject-"]')].map((e) => e.textContent);
  assert.deepEqual(subjects(), ["수와 연산", "식과 계산"]);
  await click("concept-search-subject-s-b1");
  const chapters = () => [...document.querySelectorAll('[data-testid^="concept-search-chapter-u-"]')].map((e) => e.textContent);
  assert.deepEqual(chapters(), ["단원b1a2", "단원b1b2"]);
  await click("concept-search-subject-s-b2");
  assert.deepEqual(chapters(), ["단원b2a2"]);
  await click("concept-search-track-high");
  assert.deepEqual(subjects(), ["공통수학1"]);
  assert.equal(chapters().length, 0);
  await unmount();
});

test("단원 칩은 unitId·track으로 호출하고 카드를 한 장씩 펼치고 접는다", async () => {
  calls = [];
  chapterHandler = () => ({ concepts: [concept(1), concept(2, { statementHtml: "", statementPreview: "미리보기" }), concept(3, { statementHtml: "" })] });
  await mount();
  await click("concept-search-track-basic");
  await click("concept-search-subject-s-b1");
  await click("concept-search-chapter-u-b1a");
  assert.ok(calls.includes("/api/math-ontology/chapter-concepts?unitId=u-b1a&track=basic"), calls.join("\n"));
  assert.equal(all("concept-search-chapter-concept").length, 3);
  assert.match(all("concept-search-chapter-concept")[0].textContent, /개념1.*예제 1개/);
  assert.equal(document.querySelectorAll('[data-testid^="concept-search-chapter-concept-detail-"]').length, 0);

  await click("concept-search-chapter-concept-toggle-1");
  assert.equal(q("concept-search-chapter-concept-toggle-1").getAttribute("aria-expanded"), "true");
  assert.equal(q("concept-search-chapter-concept-detail-1").querySelector("b").textContent, "설명1");
  assert.equal(q("concept-search-chapter-concept-detail-1").querySelector('[data-testid="unit-changer"]').dataset.concept, "1");
  // 상세는 카드 바로 아래(같은 카드 안)
  assert.ok(all("concept-search-chapter-concept")[0].contains(q("concept-search-chapter-concept-detail-1")));

  await click("concept-search-chapter-concept-toggle-2");
  assert.equal(q("concept-search-chapter-concept-detail-1"), null);
  assert.equal(q("concept-search-chapter-concept-toggle-1").getAttribute("aria-expanded"), "false");
  assert.match(q("concept-search-chapter-concept-detail-2").textContent, /미리보기/);

  await click("concept-search-chapter-concept-toggle-3");
  assert.match(q("concept-search-chapter-concept-detail-3").textContent, /개념 설명이 등록되어 있지 않습니다\./);
  await click("concept-search-chapter-concept-toggle-3");
  assert.equal(q("concept-search-chapter-concept-detail-3"), null);

  // UnitChanger 변경 → refresh=1 재조회
  await click("concept-search-chapter-concept-toggle-1");
  calls = [];
  await click("unit-changer");
  assert.ok(calls.some((u) => u.includes("refresh=1")), calls.join("\n"));
  await unmount();
});

test("빈 단원과 오류 문구", async () => {
  await mount();
  await click("concept-search-track-basic");
  await click("concept-search-subject-s-b1");
  chapterHandler = () => ({ concepts: [] });
  await click("concept-search-chapter-u-b1a");
  assert.match(document.body.textContent, /이 단원에 개념이 없습니다/);
  chapterHandler = () => new Response(JSON.stringify({ error: "서버 오류" }), { status: 500 });
  await click("concept-search-chapter-u-b1b");
  assert.match(document.body.textContent, /서버 오류/);
  assert.equal(all("concept-search-chapter-concept").length, 0);
  await unmount();
});

test("단원 칩을 연달아 바꾸면 마지막 선택의 개념만 보인다", async () => {
  const pending = {};
  chapterHandler = (url) => new Promise((resolve) => { pending[url.searchParams.get("unitId")] = resolve; });
  await mount();
  await click("concept-search-track-basic");
  await click("concept-search-subject-s-b1");
  await click("concept-search-chapter-u-b1a");
  await click("concept-search-chapter-u-b1b");
  await act(async () => { pending["u-b1b"]({ concepts: [concept(20)] }); });
  await settle();
  await act(async () => { pending["u-b1a"]({ concepts: [concept(10), concept(11)] }); });
  await settle();
  assert.deepEqual(all("concept-search-chapter-concept").map((e) => e.textContent.slice(0, 4)), ["개념20"]);
  await unmount();
});

test("검색 제출 후 결과가 보이고 단원 칩을 다시 누르면 단원 카드로 돌아온다. 재오픈하면 초기화된다", async () => {
  chapterHandler = () => ({ concepts: [concept(1)] });
  searchItems = [{ id: "concept:7", nodeType: "concept", title: "검색개념", subtitle: "a", unitId: "u1", unitName: "단원X" }];
  await mount();
  await click("concept-search-track-basic");
  await click("concept-search-subject-s-b1");
  await click("concept-search-chapter-u-b1a");
  await act(async () => {
    const input = q("concept-search-input");
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, "검색");
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
  await act(async () => { q("concept-search-submit").closest("form").dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true })); });
  await settle();
  assert.equal(all("concept-search-item").length, 1);
  assert.equal(all("concept-search-chapter-concept").length, 0);
  assert.equal(q("concept-search-track-basic").getAttribute("aria-checked"), "true");
  await click("concept-search-chapter-u-b1a");
  assert.equal(all("concept-search-chapter-concept").length, 1);
  assert.equal(all("concept-search-item").length, 0);

  await reopen(false);
  assert.equal(q("concept-search-modal"), null);
  await reopen(true);
  assert.equal(q("concept-search-track-basic").getAttribute("aria-checked"), "false");
  assert.equal(document.querySelectorAll('[data-testid^="concept-search-subject-"]').length, 0);
  await unmount();
});
