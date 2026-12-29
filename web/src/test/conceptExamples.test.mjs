import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "Node", "MouseEvent", "KeyboardEvent", "Event"]) {
  Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { default: Client } = await import("@/components/concept-examples/ConceptExamplesClient");

const TREE = {
  tracks: [{ id: "basic", name: "기본 과정", subtitle: "", subjects: [
    { id: "s1", name: "수와 연산", order: 1, chapters: [{ id: "c1", unitId: "u1", name: "단원1", order: 1, conceptCount: 3 }] },
  ] }],
};
const concept = (id, extra = {}) => ({
  id, sourceId: id, title: `개념${id}`, statementHtml: `<b>설명${id}</b>`, statementPreview: "", conceptType: "x",
  schoolType: "x", exampleCount: id - 1, unitId: "u1", ...extra,
});
const prob = (id) => ({ id, externalId: `E${id}`, sectionType: "x", sectionLabel: "라벨", problemHtml: `<p>문제${id}</p>`, answerHtml: "", solutionHtml: "" });

let calls = [];
let posts = [];
let fixStatus = 200;
let concepts = [concept(1), concept(2), concept(3, { sourceId: 0 })];
let exHandler = async (id) => ({ problems: id === 2 ? [prob(100)] : [] });
globalThis.fetch = async (url, init) => {
  calls.push(url);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status });
  if (url.startsWith("/api/math-ontology/tree")) return json(TREE);
  if (url.startsWith("/api/math-ontology/chapter-concepts")) return json({ concepts });
  if (url.startsWith("/api/graph/concept-problems")) {
    const id = Number(new URL(url, "http://x").searchParams.get("conceptId"));
    return json(await exHandler(id));
  }
  if (url.startsWith("/api/math-ontology/chapter-questions")) return json({ problems: [prob(100), prob(101), prob(102)] });
  if (url === "/api/l2o/fix-request") {
    posts.push(JSON.parse(init.body));
    return json(fixStatus === 200 ? {} : { error: "boom" }, fixStatus);
  }
  return json({}, 404);
};

const q = (id) => document.querySelector(`[data-testid="${id}"]`);
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 5)); });
const click = async (id) => { await act(async () => { q(id).dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await settle(); };
const clickEl = async (el) => { await act(async () => { el.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await settle(); };

let root;
async function mount() {
  calls = []; posts = []; fixStatus = 200;
  document.body.innerHTML = "<div id='r'></div>";
  root = createRoot(document.getElementById("r"));
  await act(async () => root.render(React.createElement(Client)));
  await settle();
}
async function open() {
  await mount();
  const tr = [...document.querySelectorAll("button")].find((b) => b.textContent === "기본 과정");
  await clickEl(tr);
  await clickEl([...document.querySelectorAll("button")].find((b) => b.textContent === "수와 연산"));
  await click("chapter-node-u1");
}
const unmount = () => act(async () => root.unmount());
const n = (prefix) => calls.filter((c) => c.startsWith(prefix)).length;

test("3열 testid와 필터 기본값, NAV 링크", async () => {
  await mount();
  for (const id of ["left", "center", "right"]) assert.ok(q(`concept-examples-${id}`));
  assert.equal(q("example-owner-filter-all").getAttribute("aria-checked"), "true");
  assert.equal(q("concept-examples-center").textContent, "왼쪽에서 개념을 선택하세요");
  assert.match(q("concept-examples-right").textContent, /개념을 선택하면 후보 문제가 표시됩니다/);
  assert.match(readFileSync(new URL("../components/AppHeader.tsx", import.meta.url), "utf8"), /href: "\/concept-examples", label: "개념 예제"/);
  await unmount();
});

test("단원은 한 번만 호출하고 필터가 카드를 숨긴다", async () => {
  await open();
  assert.equal(n("/api/math-ontology/chapter-concepts"), 1);
  assert.ok(q("concept-card-1") && q("concept-card-2"));
  await click("chapter-node-u1");
  await click("chapter-node-u1");
  assert.equal(n("/api/math-ontology/chapter-concepts"), 1);
  await click("example-owner-filter-with");
  assert.equal(q("concept-card-1"), null);
  assert.ok(q("concept-card-2"));
  await click("example-owner-filter-without");
  assert.ok(q("concept-card-1"));
  assert.equal(q("concept-card-2"), null);
  await click("example-owner-filter-all");
  assert.ok(q("concept-card-1") && q("concept-card-2"));
  await unmount();
});

test("수정 요청: 성공/실패/잘못된 sourceId", async () => {
  await open();
  await click("concept-fix-1");
  assert.deepEqual(posts, [{ legacyId: 1 }]);
  assert.match(q("concept-examples-toast").textContent, /"개념1" \(#1\) 수정 요청을 보냈습니다\./);
  fixStatus = 500;
  await click("concept-fix-2");
  assert.deepEqual(posts[1], { legacyId: 2 });
  assert.equal(q("concept-examples-toast").textContent, "boom");
  await click("concept-fix-3");
  assert.equal(posts.length, 2);
  assert.equal(q("concept-examples-toast").textContent, "원본 개념 ID가 없어 수정 요청을 보낼 수 없습니다.");
  await unmount();
});

test("선택 강조, 예제/후보 표시, 이미 예제·골라냄, 개념별 유지", async () => {
  await open();
  await click("concept-select-1");
  assert.equal(q("concept-select-1").getAttribute("aria-pressed"), "true");
  assert.equal(q("concept-select-1").textContent, "선택됨");
  assert.match(q("concept-examples-center").textContent, /연결된 예제 문제가 없습니다\./);
  await click("concept-select-2");
  assert.equal(q("concept-select-1").getAttribute("aria-pressed"), "false");
  assert.ok(q("center-problem-card-100"));
  assert.equal(q("pick-problem-100").disabled, true);
  assert.equal(q("pick-problem-100").textContent, "이미 예제");
  await click("pick-problem-101");
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");
  assert.equal(q("pick-problem-101").textContent, "골라냄");
  assert.equal(q("pick-problem-101").disabled, true);
  assert.ok(q("picked-problem-card-101"));
  await click("concept-select-1");
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");
  await click("concept-select-2");
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");
  await click("unpick-problem-101");
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");
  assert.equal(q("pick-problem-101").disabled, false);
  await click("pick-problem-102");
  await clickEl([...document.querySelectorAll("button")].find((b) => b.textContent === "모두 비우기"));
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");
  await unmount();
});

test("A→B 빠르게 선택하면 B의 예제만 남는다", async () => {
  await open();
  let releaseA;
  exHandler = (id) => id === 1
    ? new Promise((r) => { releaseA = () => r({ problems: [prob(900)] }); })
    : Promise.resolve({ problems: [prob(901)] });
  await click("concept-select-1");
  await click("concept-select-2");
  releaseA();
  await settle();
  assert.ok(q("center-problem-card-901"));
  assert.equal(q("center-problem-card-900"), null);
  await unmount();
});
