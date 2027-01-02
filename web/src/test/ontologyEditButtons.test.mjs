import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "Node", "MouseEvent", "KeyboardEvent", "Event"]) {
  Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { QuestionCard } = await import("@/components/math-ontology/QuestionCard");
const { default: L2o } = await import("@/components/l2o/Legacy2OntologyClient");
const { default: P2c } = await import("@/components/p2c/Problem2ConceptsClient");

const json = (b, status = 200) => new Response(JSON.stringify(b), { status });
const q = (id) => document.querySelector(`[data-testid="${id}"]`);
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 5)); });
const click = async (id) => { await act(async () => { q(id).dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await settle(); };
let root;
const mount = async (el) => {
  document.body.innerHTML = "<div id='r'></div>";
  root = createRoot(document.getElementById("r"));
  await act(async () => root.render(el));
  await settle();
};
const unmount = () => act(async () => root.unmount());

let calls = [];
let puts = [];
let putRes;
let postRes;
let posts = [];
const REG_TREE = { tracks: [{ id: "basic", name: "기본", subtitle: "", subjects: [{ id: "s1", name: "수", order: 1, chapters: [
  { id: "c1", unitId: "u1", trackId: "basic", name: "단원1", order: 1, conceptCount: 0, chapterProblemCount: 0 } ] }] }] };
const setSel = (id, v) => act(async () => {
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(q(id), v);
  q(id).dispatchEvent(new Event("change", { bubbles: true }));
});
let getRes;
globalThis.fetch = async (url, init) => {
  calls.push(url);
  if (url === "/api/math-ontology/tree") return json(REG_TREE);
  if (url === "/api/math-ontology/question-unit" && init?.method === "POST") { posts.push(JSON.parse(init.body)); return postRes(); }
  if (url.startsWith("/api/math-ontology/question-unit") || url.startsWith("/api/math-ontology/concept-source")) {
    if (init?.method === "PUT") { puts.push(JSON.parse(init.body)); return putRes(); }
    return getRes(url);
  }
  if (url.startsWith("/api/p2c/problems")) return json({ total: 1, items: [p2cRow], summary: { costUsd: 0, jevCalls: 0, statuses: {} } });
  if (url.startsWith("/api/p2c/concepts")) return json([]);
  return json({}, 404);
};
const reset = () => {
  calls = []; puts = []; posts = []; globalThis.__refreshCalls = 0;
  getRes = (url) => url.includes("concept-source")
    ? json({ conceptId: null, sourceId: 9, rawTitle: "T", rawStatement: "S", htmlStatement: "" })
    : json({ problemId: null, legacyQuestionUnitId: 9, rawStatement: "RS", rawNoteStatement: "", rawChoiceStatement: "", answer: "" });
};
const setVal = (id, v) => act(async () => {
  const el = q(id);
  Object.getOwnPropertyDescriptor(el.constructor.prototype, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
});

const problem = (extra = {}) => ({ id: 5, externalId: "E5", sectionType: "x", sectionLabel: "라벨", problemHtml: "<p>원문</p>", answerHtml: "", solutionHtml: "", legacyQuestionUnitId: 77, ...extra });

test("QuestionCard: 수정 버튼 → 원격 모달, PUT problemId, 본문 교체와 성공 문구", async () => {
  reset();
  putRes = () => json({ ok: true, problemId: 5, kgSync: { updated: true }, cacheRefreshed: true, problem: { problemHtml: "<p>새본문</p>", solutionHtml: "", answerHtml: "" } });
  await mount(React.createElement(QuestionCard, { problem: problem(), index: 0 }));
  assert.equal(q("problem-fix-request-5").textContent, "수정");
  assert.ok(!q("question-card-5").textContent.includes("수정 요청"));
  await click("problem-fix-request-5");
  assert.ok(q("unit-form-modal"));
  assert.ok(calls.includes("/api/math-ontology/question-unit?problemId=5"));
  assert.ok(!calls.includes("/api/graph/problem-fix-request"));
  await click("unit-form-submit");
  assert.equal(puts[0].problemId, 5);
  assert.equal(puts[0].conceptId, undefined);
  assert.equal(q("unit-form-modal"), null);
  assert.match(q("question-card-5").textContent, /새본문/);
  assert.equal(q("problem-edit-msg-5").textContent, "문제를 저장했습니다.");
  await unmount();
});

test("QuestionCard: kgSync.error 문구, legacy 없으면 disabled", async () => {
  reset();
  putRes = () => json({ ok: true, kgSync: { updated: false, error: "E" }, cacheRefreshed: false, problem: { problemHtml: "", solutionHtml: "", answerHtml: "" } });
  await mount(React.createElement(QuestionCard, { problem: problem(), index: 0 }));
  await click("problem-fix-request-5");
  await click("unit-form-submit");
  assert.match(q("problem-edit-msg-5").textContent, /^원본은 저장했지만 KG 반영에 실패했습니다/);
  assert.match(q("question-card-5").textContent, /원문/);
  await unmount();
  await mount(React.createElement(QuestionCard, { problem: problem({ legacyQuestionUnitId: null }), index: 0 }));
  assert.equal(q("problem-fix-request-5").disabled, true);
  await unmount();
});

const registerFlow = async (res) => {
  reset();
  postRes = () => json(res);
  await mount(React.createElement(QuestionCard, { problem: problem(), index: 0 }));
  await click("problem-fix-request-5");
  await click("unit-form-register-toggle");
  await setSel("unit-form-track", "basic");
  await setSel("unit-form-subject", "s1");
  await setSel("unit-form-unit", "u1");
  await click("unit-form-submit");
};

test("QuestionCard: 새로 등록 성공 → emerald 문구", async () => {
  await registerFlow({ ok: true, problemId: 900, legacyQuestionUnitId: 8, unitId: "u1", kgSync: { updated: true }, cacheRefreshed: true, problem: {} });
  assert.equal(posts.length, 1);
  assert.equal(posts[0].unitId, "u1");
  assert.equal(q("problem-edit-msg-5").textContent, "새 문제 #900를 등록했습니다.");
  assert.match(q("problem-edit-msg-5").className, /emerald/);
  await unmount();
});

test("QuestionCard: 새로 등록 kgSync.error → red 문구", async () => {
  await registerFlow({ ok: true, problemId: 901, legacyQuestionUnitId: 8, unitId: "u1", kgSync: { updated: false, error: "E" }, cacheRefreshed: true, problem: {} });
  assert.match(q("problem-edit-msg-5").textContent, /KG 반영에 실패했습니다.*E/);
  assert.match(q("problem-edit-msg-5").className, /red/);
  await unmount();
});

const l2oData = { rows: [{ legacy: { id: 42, title: "개념", statement: "본문", images: [], schoolType: null, mathField: null, isOn: true }, votes: {} }],
  total: 1, excludedCount: 0, stats: { groups: 0, migrated: 0, needsReview: 0, bundleReview: 0 }, page: 1, pageSize: 20 };

test("Legacy2Ontology: 수정 FAB → concept-form-modal(legacyId), PUT legacyId, refresh, 메시지", async () => {
  reset();
  putRes = () => json({ ok: true, conceptId: null, sourceId: 42, kgSync: { updated: false }, cacheRefreshed: false, cache: null, concept: null });
  await mount(React.createElement(L2o, { data: l2oData, sizes: [20], focus: null, activeJob: null }));
  assert.equal(q("l2o-fix-request").getAttribute("aria-label"), "수정");
  await click("l2o-fix-request");
  assert.ok(q("concept-form-modal"));
  assert.equal(calls.filter((c) => c === "/api/math-ontology/concept-source?legacyId=42").length, 1);
  assert.ok(!calls.includes("/api/l2o/fix-request"));
  // 실패 시 모달 유지
  putRes = () => json({ error: "X" }, 404);
  await click("concept-form-submit");
  assert.equal(q("concept-form-error").textContent, "X");
  putRes = () => json({ ok: true, conceptId: null, sourceId: 42, kgSync: { updated: false }, cacheRefreshed: false, cache: null, concept: null });
  await click("concept-form-submit");
  assert.deepEqual(puts[1], { legacyId: 42, rawTitle: "T", rawStatement: "S", htmlStatement: "" });
  assert.equal(q("concept-form-modal"), null);
  assert.equal(q("l2o-fix-request-msg").textContent, "개념 원본을 저장했습니다.");
  assert.equal(globalThis.__refreshCalls, 1);
  await unmount();
});

const p2cRow = {
  id: 9, meta: {}, problemText: "", problemHtml: "<p>문제</p>", solutionImages: [], steps: [], truncated: false,
  result: { status: "needs_review", primaryConceptId: "c1", secondaryConceptIds: [], reviewReasons: [] },
  gemini: null, claude: null, candidateIds: [], concepts: {},
};

test("Problem2Concepts: 수정 FAB → UnitFormModal(legacy), PUT legacyQuestionUnitId, Enter 무시, 목록 reload", async () => {
  reset();
  putRes = () => json({ ok: true, problemId: null, legacyQuestionUnitId: 9, kgSync: { updated: false }, cacheRefreshed: false, problem: { problemHtml: "", solutionHtml: "", answerHtml: "" } });
  await mount(React.createElement(P2c));
  assert.equal(q("p2c-fix-request").getAttribute("aria-label"), "수정");
  await click("p2c-fix-request");
  assert.ok(q("unit-form-modal"));
  assert.ok(calls.includes("/api/math-ontology/question-unit?legacyQuestionUnitId=9"));
  assert.ok(!calls.includes("/api/p2c/fix-request"));
  // 모달 안 Enter 는 override 저장을 일으키지 않는다
  await act(async () => { q("unit-form-answer").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  await settle();
  assert.ok(!calls.includes("/api/p2c/override"));
  const loads = calls.filter((c) => c.startsWith("/api/p2c/problems")).length;
  await click("unit-form-submit");
  assert.equal(puts[0].legacyQuestionUnitId, 9);
  assert.equal("problemId" in puts[0], false);
  assert.equal(q("unit-form-modal"), null);
  assert.equal(q("p2c-fix-request-msg").textContent, "문제 원본을 저장했습니다.");
  assert.ok(calls.filter((c) => c.startsWith("/api/p2c/problems")).length > loads);
  await unmount();
});
