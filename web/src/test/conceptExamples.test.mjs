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
let registerPosts = [];
let registerHandler = async () => json({ ok: true, added: 2, skipped: 0 });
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
  if (url === "/api/math-ontology/concept-examples") {
    registerPosts.push(JSON.parse(init.body));
    return registerHandler();
  }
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
  calls = []; posts = []; fixStatus = 200; registerPosts = [];
  registerHandler = async () => new Response(JSON.stringify({ ok: true, added: 2, skipped: 0 }), { status: 200 });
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

test("개념 이전: 버튼 순서, 패널 토글, 기타 단원 제외, 제출/성공/실패", async () => {
  const savedFetch = globalThis.fetch;
  const tree2 = { tracks: [{ id: "basic", name: "기본 과정", subtitle: "", subjects: [
    { id: "s1", name: "수와 연산", order: 1, chapters: [
      { id: "c1", unitId: "u1", name: "단원1", order: 1, conceptCount: 3 },
      { id: "c2", unitId: "u2", name: "단원2", order: 2, conceptCount: 1 },
      { id: "c3", unitId: "u1:extra", name: "기타", order: 3, conceptCount: 0, isExtra: true },
    ] },
  ] }] };
  const tposts = [];
  let tStatus = 200;
  let tBody = { edge: "replaced" };
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) { calls.push(url); return new Response(JSON.stringify(tree2)); }
    if (url === "/api/graph/concept-unit") {
      tposts.push(JSON.parse(init.body));
      return new Response(JSON.stringify(tStatus === 200 ? tBody : { error: "없는 단원입니다: u2" }), { status: tStatus });
    }
    return savedFetch(url, init);
  };
  await open();
  const btns = [...q("concept-card-1").querySelectorAll("button")].map((b) => b.getAttribute("data-testid"));
  assert.deepEqual(btns, ["concept-id-copy-1", "concept-transfer-1", "concept-fix-1", "concept-select-1"]);
  await click("concept-transfer-1");
  assert.ok(q("concept-transfer-panel-1"));
  assert.equal(q("concept-transfer-1").getAttribute("aria-expanded"), "true");
  await click("concept-transfer-2");
  assert.equal(q("concept-transfer-panel-1"), null);
  assert.ok(q("concept-transfer-panel-2"));
  await click("concept-transfer-2");
  assert.equal(q("concept-transfer-panel-2"), null);
  await click("concept-transfer-1");
  assert.equal(q("concept-transfer-target-u1:extra"), null);
  assert.equal(q("concept-transfer-target-u1").disabled, true);
  assert.match(q("concept-transfer-target-u1").textContent, /\(현재 단원\)/);
  assert.equal(q("concept-transfer-submit-1").disabled, true);
  await click("concept-transfer-target-u2");
  assert.match(q("concept-transfer-selected-1").textContent, /이전 대상:\s*\[기본 과정 › 수와 연산\]\s*단원2/);
  tStatus = 400;
  await click("concept-transfer-submit-1");
  assert.deepEqual(tposts[0], { conceptId: 1, unitId: "u2" });
  assert.match(q("concept-transfer-error-1").textContent, /없는 단원입니다/);
  assert.ok(q("concept-transfer-panel-1"));
  tStatus = 200;
  const before = n("/api/math-ontology/tree");
  concepts = [concept(2), concept(3, { sourceId: 0 })];
  await act(async () => {
    const el = q("concept-transfer-reason-1");
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(el, " x ");
    el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
  await click("concept-transfer-submit-1");
  assert.deepEqual(tposts[1], { conceptId: 1, unitId: "u2", reason: "x" });
  assert.equal(q("concept-transfer-panel-1"), null);
  assert.equal(q("concept-card-1"), null);
  assert.equal(n("/api/math-ontology/tree"), before + 1);
  assert.equal(q("concept-examples-toast").textContent, '"개념1"을(를) 단원2(으)로 이전했습니다.');
  await unmount();
  globalThis.fetch = savedFetch;
  concepts = [concept(1), concept(2), concept(3, { sourceId: 0 })];
});

// ---- 개념 이전 추가 검증 ----
const TREE3 = { tracks: [
  { id: "basic", name: "기본 과정", subtitle: "", subjects: [
    { id: "s1", name: "수와 연산", order: 1, chapters: [
      { id: "c1", unitId: "u1", name: "단원1", order: 1, conceptCount: 3 },
      { id: "c2", unitId: "u2", name: "소수", order: 2, conceptCount: 1, grade: 1 },
    ] },
    { id: "s2", name: "도형", order: 2, chapters: [
      { id: "c3", unitId: "u3", name: "삼각형", order: 1, conceptCount: 0 },
    ] },
  ] },
  { id: "high", name: "고등학교 과정", subtitle: "", subjects: [
    { id: "s3", name: "대수", order: 1, chapters: [
      { id: "c4", unitId: "h1", name: "이차방정식", order: 1, conceptCount: 0 },
    ] },
  ] },
] };

async function openT3() {
  const savedFetch = globalThis.fetch;
  const store = { u1: [concept(1), concept(2)], u2: [], u3: [] };
  const tposts = [];
  const state = { status: 200, body: { edge: "replaced" }, throwNet: false, errBody: null };
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) { calls.push(url); return new Response(JSON.stringify(TREE3)); }
    if (url.startsWith("/api/math-ontology/chapter-concepts")) {
      calls.push(url);
      const u = new URL(url, "http://x").searchParams.get("unitId");
      return new Response(JSON.stringify({ concepts: store[u] ?? [] }));
    }
    if (url === "/api/graph/concept-unit") {
      tposts.push(JSON.parse(init.body));
      if (state.throwNet) throw new Error("net");
      return new Response(JSON.stringify(state.status === 200 ? state.body : (state.errBody ?? {})), { status: state.status });
    }
    return savedFetch(url, init);
  };
  await open();
  const restore = () => { globalThis.fetch = savedFetch; };
  return { store, tposts, state, restore };
}
const setVal = async (el, value, proto, ev) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
    el.dispatchEvent(new dom.window.Event(ev, { bubbles: true }));
  });
};

test("개념 이전: 검색 토큰/과정 칩, 탐색 탭 초기값", async () => {
  const t = await openT3();
  await click("concept-transfer-1");
  for (const u of ["u1", "u2", "u3", "h1"]) assert.ok(q(`concept-transfer-target-${u}`));
  await setVal(q("concept-transfer-search-input-1"), "중1 수와", dom.window.HTMLInputElement.prototype, "input");
  assert.ok(q("concept-transfer-target-u2"));
  assert.equal(q("concept-transfer-target-u1"), null);
  assert.equal(q("concept-transfer-target-h1"), null);
  await setVal(q("concept-transfer-search-input-1"), "", dom.window.HTMLInputElement.prototype, "input");
  await click("concept-transfer-track-high-1");
  assert.ok(q("concept-transfer-target-h1"));
  assert.equal(q("concept-transfer-target-u1"), null);
  await click("concept-transfer-tab-browse-1");
  assert.equal(q("concept-transfer-browse-track-1").value, "basic");
  assert.equal(q("concept-transfer-browse-subject-1").value, "s1");
  assert.ok(q("concept-transfer-browse-target-u1") && q("concept-transfer-browse-target-u2"));
  assert.equal(q("concept-transfer-browse-target-u3"), null);
  assert.equal(q("concept-transfer-browse-target-u1").disabled, true);
  await unmount(); t.restore();
});

test("개념 이전: kept 응답은 토스트만 띄우고 재요청 없음", async () => {
  const t = await openT3();
  t.state.body = { edge: "kept" };
  await click("concept-transfer-1");
  await click("concept-transfer-target-u2");
  const trees = n("/api/math-ontology/tree"), cons = n("/api/math-ontology/chapter-concepts");
  await click("concept-transfer-submit-1");
  assert.equal(q("concept-transfer-panel-1"), null);
  assert.equal(q("concept-examples-toast").textContent, "이미 해당 단원이 주단원입니다.");
  assert.equal(n("/api/math-ontology/tree"), trees);
  assert.equal(n("/api/math-ontology/chapter-concepts"), cons);
  await unmount(); t.restore();
});

test("개념 이전: 선택된 개념이면 헤더/후보 문제가 대상 단원 기준, 펼친 대상 목록 갱신", async () => {
  const t = await openT3();
  // 대상 단원 u2 펼치기
  await click("chapter-node-u2");
  await click("concept-select-1");
  await click("concept-transfer-1");
  await click("concept-transfer-target-u2");
  t.store.u1 = [concept(2)];
  t.store.u2 = [concept(1, { unitId: "u2" })];
  await click("concept-transfer-submit-1");
  assert.equal(t.tposts.length, 1);
  assert.match(q("concept-examples-center").textContent, /소수/);
  assert.ok(calls.some((c) => c.startsWith("/api/math-ontology/chapter-questions") && c.includes("unitId=u2")));
  assert.ok(q("concept-card-1"));
  assert.equal(n("/api/math-ontology/chapter-concepts"), 4);
  await unmount(); t.restore();
});

test("개념 이전: 접힌 대상 단원은 캐시를 비워 나중에 새로 불러온다", async () => {
  const t = await openT3();
  await click("chapter-node-u2");
  await click("chapter-node-u2"); // 접기 (캐시 존재)
  const before = n("/api/math-ontology/chapter-concepts");
  await click("concept-transfer-1");
  await click("concept-transfer-target-u2");
  t.store.u1 = [concept(2)];
  t.store.u2 = [concept(1, { unitId: "u2" })];
  await click("concept-transfer-submit-1");
  assert.equal(n("/api/math-ontology/chapter-concepts"), before + 1); // u1만 재요청
  await click("chapter-node-u2");
  assert.equal(n("/api/math-ontology/chapter-concepts"), before + 2);
  assert.ok(q("concept-card-1"));
  await unmount(); t.restore();
});

test("개념 이전: 네트워크 오류와 error 필드 없는 오류", async () => {
  const t = await openT3();
  await click("concept-transfer-1");
  await click("concept-transfer-target-u2");
  t.state.throwNet = true;
  await click("concept-transfer-submit-1");
  assert.equal(q("concept-transfer-error-1").textContent, "개념 이전 실패 (네트워크 오류)");
  t.state.throwNet = false; t.state.status = 500;
  await click("concept-transfer-submit-1");
  assert.equal(q("concept-transfer-error-1").textContent, "개념 이전 실패 (HTTP 500)");
  assert.ok(q("concept-transfer-panel-1"));
  await unmount(); t.restore();
});

test("ID 복사 버튼: 프롬프트 복사, 토스트, 실패, 선택/패널 불변", async () => {
  await open();
  const written = [];
  const setClip = (v) => Object.defineProperty(globalThis.navigator, "clipboard", { value: v, configurable: true });
  setClip({ writeText: async (t) => { written.push(t); } });
  assert.equal(q("concept-id-copy-1").textContent, "#1");
  await click("concept-id-copy-1");
  assert.equal(written.length, 1);
  assert.match(written[0], /^개념 #1 .*1\.json file로 작성하시오\.$/);
  assert.equal(q("concept-examples-toast").textContent, "개념 #1 프롬프트를 복사했습니다.");
  assert.equal(q("concept-select-1").getAttribute("aria-pressed"), "false");
  assert.equal(q("concept-transfer-1").getAttribute("aria-expanded"), "false");
  setClip({ writeText: async () => { throw new Error("denied"); } });
  await click("concept-id-copy-1");
  assert.equal(q("concept-examples-toast").textContent, "클립보드 복사에 실패했습니다.");
  setClip(undefined);
  await click("concept-id-copy-1");
  assert.equal(q("concept-examples-toast").textContent, "클립보드 복사에 실패했습니다.");
  await unmount();
});

const btns = () => [...document.querySelectorAll("button")];

test("예제 등록: 버튼 순서/비활성, 성공 시 토스트·비우기·재조회", async () => {
  await open();
  const reg = q("register-picked-examples");
  assert.equal(reg.textContent, "예제 등록");
  assert.equal(reg.disabled, true);
  assert.equal(reg.previousElementSibling.textContent, "모두 비우기");
  await click("concept-select-2");
  assert.equal(q("register-picked-examples").disabled, true);
  await click("pick-problem-101");
  await click("pick-problem-102");
  assert.equal(q("register-picked-examples").disabled, false);
  const before = n("/api/graph/concept-problems");
  const chBefore = n("/api/math-ontology/chapter-concepts");
  await click("register-picked-examples");
  assert.deepEqual(registerPosts, [{ conceptId: 2, problemIds: [101, 102] }]);
  assert.equal(q("concept-examples-toast").textContent, "예제 2개를 등록했습니다.");
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");
  assert.equal(n("/api/graph/concept-problems"), before + 1);
  assert.equal(n("/api/math-ontology/chapter-concepts"), chBefore + 1);
  await unmount();
});

test("예제 등록: 진행 중 상태", async () => {
  await open();
  await click("concept-select-2");
  await click("pick-problem-101");
  let release;
  registerHandler = () => new Promise((r) => { release = () => r(new Response(JSON.stringify({ added: 1, skipped: 1 }), { status: 200 })); });
  await click("register-picked-examples");
  assert.equal(q("register-picked-examples").textContent, "등록 중…");
  assert.equal(q("register-picked-examples").disabled, true);
  assert.equal(btns().find((b) => b.textContent === "모두 비우기").disabled, true);
  assert.equal(q("unpick-problem-101").disabled, true);
  await act(async () => release());
  await settle();
  assert.equal(q("concept-examples-toast").textContent, "예제 1개를 등록했습니다. (이미 예제 1개 제외)");
  await unmount();
});

test("예제 등록: added 0, 오류, 네트워크 예외", async () => {
  await open();
  await click("concept-select-2");
  await click("pick-problem-101");
  registerHandler = async () => new Response(JSON.stringify({ added: 0, skipped: 2 }), { status: 200 });
  await click("register-picked-examples");
  assert.equal(q("concept-examples-toast").textContent, "새로 등록할 예제가 없습니다. (이미 예제 2개)");
  await click("pick-problem-101");
  registerHandler = async () => new Response(JSON.stringify({ error: "문제를 찾을 수 없습니다: 9" }), { status: 404 });
  await click("register-picked-examples");
  assert.equal(q("concept-examples-toast").textContent, "문제를 찾을 수 없습니다: 9");
  assert.match(q("concept-examples-toast").className, /red/);
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");
  registerHandler = async () => new Response("x", { status: 500 });
  await click("register-picked-examples");
  assert.equal(q("concept-examples-toast").textContent, "예제 등록 실패 (HTTP 500)");
  registerHandler = async () => { throw new Error("net"); };
  await click("register-picked-examples");
  assert.equal(q("concept-examples-toast").textContent, "예제 등록 실패 (네트워크 오류)");
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");
  await unmount();
});
