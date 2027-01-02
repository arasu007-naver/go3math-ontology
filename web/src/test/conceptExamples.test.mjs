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
    { id: "s1", name: "수와 연산", order: 1, chapters: [{ id: "c1", unitId: "u1", trackId: "basic", name: "단원1", order: 1, conceptCount: 3, chapterProblemCount: 5 }] },
  ] }, { id: "high", name: "고등학교 과정", subtitle: "", subjects: [
    { id: "h1", name: "수학 I", order: 1, chapters: [{ id: "hc1", unitId: "hu1", trackId: "high", name: "고등단원1", order: 1, conceptCount: 1, chapterProblemCount: 7 }] },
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
  assert.ok(calls.some((u) => u.startsWith("/api/math-ontology/chapter-concepts") && u.includes("order=learning")), "선수관계 순서로 요청");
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

test("개념 카드: 수정 요청(concept-fix) 없이 수정(concept-edit) 하나, 화면에 '수정 요청' 없음", async () => {
  await open();
  assert.equal(q("concept-fix-1"), null);
  assert.equal(q("concept-edit-1").textContent, "수정");
  assert.ok(!q("concept-card-1").textContent.includes("수정 요청"));
  assert.ok(!document.body.textContent.includes("수정 요청"));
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
  assert.deepEqual(btns, ["concept-up-1", "concept-sync-1", "concept-id-copy-1", "concept-delete-1", "concept-edit-1", "concept-transfer-1", "concept-select-1"]);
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
  assert.ok(written[0].startsWith("아래 개념에 알맞은 예제 문제를 첨부된 소스(md 파일)에서 찾아 JSON으로 작성하시오."));
  assert.match(written[0], /\n- 개념 ID: 1\n- 단원: [^\n>]+>[^\n]+\n/);
  assert.ok(written[0].endsWith('{"conceptId": 1, "examples": [{"문제": "...", "풀이": "...", "정답": "..."}]}'));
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

test("새로고침(동기화) 버튼: 원본 반영·Redis 전파·DOM/선택 헤더 갱신, 변경 없음/실패, 선택·패널 불변", async () => {
  const savedFetch = globalThis.fetch;
  const syncPosts = [];
  let syncMode = "updated";
  let releasePending;
  globalThis.fetch = async (url, init) => {
    if (url === "/api/graph/sync-legacy") {
      syncPosts.push(JSON.parse(init.body));
      if (syncMode === "pending") {
        return new Promise((r) => {
          releasePending = () =>
            r(
              new Response(
                JSON.stringify({
                  ok: true,
                  conceptUpdated: true,
                  concept: concept(1, { title: "갱신된 개념1", statementHtml: "<b>새 설명1</b>" }),
                  cache: { backend: "redis", mode: "targeted", updatedKeys: 1 },
                })
              )
            );
        });
      }
      if (syncMode === "nochange") {
        return new Response(
          JSON.stringify({
            ok: true,
            conceptUpdated: false,
            concept: concept(2),
            cache: { backend: "redis", mode: "targeted", updatedKeys: 1 },
          })
        );
      }
      if (syncMode === "error") {
        return new Response(JSON.stringify({ ok: false, error: "MariaDB 연결 실패" }), { status: 502 });
      }
      throw new Error("network down");
    }
    return savedFetch(url, init);
  };

  await open();
  // 선택 후 동기화 시 가운데 헤더 제목도 함께 갱신되고 선택·패널 상태는 유지된다
  await click("concept-select-1");
  syncMode = "pending";
  await act(async () => {
    q("concept-sync-1").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  assert.equal(q("concept-sync-1").disabled, true);
  assert.equal(q("concept-sync-2").disabled, false);
  releasePending();
  await settle();
  assert.deepEqual(syncPosts[0], { conceptId: 1, conceptOnly: true });
  assert.equal(q("concept-sync-1").disabled, false);
  assert.match(q("concept-card-1").textContent, /갱신된 개념1/);
  assert.match(q("concept-card-1").textContent, /새 설명1/);
  assert.match(q("concept-examples-center").textContent, /갱신된 개념1/);
  assert.equal(q("concept-examples-toast").textContent, "개념 #1 변경분을 반영하고 Redis 캐시에 전파했습니다.");
  assert.equal(q("concept-select-1").getAttribute("aria-pressed"), "true");
  assert.equal(q("concept-transfer-1").getAttribute("aria-expanded"), "false");

  // 변경 없음 + Redis 최신화
  syncMode = "nochange";
  await click("concept-sync-2");
  assert.deepEqual(syncPosts[1], { conceptId: 2, conceptOnly: true });
  assert.equal(q("concept-examples-toast").textContent, "개념 #2 변경 없음 · Redis 캐시를 최신화했습니다.");
  assert.equal(q("concept-select-2").getAttribute("aria-pressed"), "false");

  // 서버 오류
  syncMode = "error";
  await click("concept-sync-2");
  assert.equal(q("concept-examples-toast").textContent, "MariaDB 연결 실패");

  // 네트워크 오류
  syncMode = "network";
  await click("concept-sync-2");
  assert.equal(q("concept-examples-toast").textContent, "개념 동기화 실패 (네트워크 오류)");

  await unmount();
  globalThis.fetch = savedFetch;
});

test("import 버튼: JSON 파일을 읽어 MathJax HTML로 변환·해당 개념 자동 선택·후보 문제 표시", async () => {
  const savedFetch = globalThis.fetch;
  const c63 = concept(63, { title: "나머지정리", exampleCount: 0, unitId: "u1" });
  const prevConcepts = concepts;
  concepts = [concept(1), c63];
  let importNotFound = false;
  const importPosts = [];

  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/import-examples-preview") {
      calls.push(url);
      const body = JSON.parse(init.body);
      importPosts.push(body);
      if (importNotFound) {
        return new Response(JSON.stringify({ error: "개념 #999을(를) 온톨로지 트리에서 찾을 수 없습니다." }), { status: 404 });
      }
      return new Response(
        JSON.stringify({
          location: {
            concept: c63,
            trackId: "basic",
            subjectId: "s1",
            subjectName: "수와 연산",
            chapterUnitId: "u1",
            chapterName: "단원1",
          },
          fileName: body.fileName,
          problems: [
            {
              id: -1,
              externalId: "IMPORT-#1",
              sectionType: "imported_example",
              sectionLabel: "가져온 예제",
              problemHtml: "<div>다항식 $P(x)$에서 $a \\lt  b$일 때 나머지를 구하시오.</div>",
              answerHtml: "",
              solutionHtml: "<div>나머지정리에 의해 $P(1) \\lt  0$이다.</div>",
            },
            {
              id: -2,
              externalId: "IMPORT-#2",
              sectionType: "imported_example",
              sectionLabel: "가져온 예제",
              problemHtml: "<div>두 번째 가져온 문제</div>",
              answerHtml: "5",
              solutionHtml: "<div>두 번째 풀이</div>",
            },
          ],
          warnings: [{ index: 2, field: "problem", message: "예시 경고" }],
        })
      );
    }
    return savedFetch(url, init);
  };

  const triggerImport = async (jsonText, fileName = "63.json") => {
    const input = q("concept-examples-import-input");
    const fakeFile = { name: fileName, text: async () => jsonText };
    Object.defineProperty(input, "files", { value: [fakeFile], configurable: true });
    await act(async () => {
      input.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
    await settle();
  };

  await mount();
  // 트리뷰 상단 오른쪽 import 버튼 존재 확인
  assert.equal(q("concept-examples-import-btn").textContent.trim(), "import");
  // 필터가 'with' 상태였더라도 exampleCount=0 인 개념 #63 을 볼 수 있도록 'all' 로 전환되어야 한다
  await click("example-owner-filter-with");

  await triggerImport(
    JSON.stringify({
      conceptId: 63,
      examples: [
        { 문제: "다항식 $P(x)$에서 $a<b$일 때 나머지를 구하시오.", 풀이: "나머지정리에 의해 $P(1)<0$이다." },
        {},
        { 문제: "두 번째 가져온 문제", 풀이: "두 번째 풀이", 정답: "5" },
      ],
    }),
    "63.json"
  );

  assert.equal(importPosts.length, 1);
  assert.equal(importPosts[0].fileName, "63.json");

  // 1. 트리가 자동 펼쳐지고 개념 #63 이 선택됨
  assert.equal(q("example-owner-filter-all").getAttribute("aria-checked"), "true");
  assert.ok(q("concept-card-63"));
  assert.equal(q("concept-select-63").getAttribute("aria-pressed"), "true");
  assert.equal(q("concept-select-63").textContent, "선택됨");
  assert.match(q("concept-examples-center").textContent, /나머지정리/);

  // 2. 오른쪽 위 후보 문제 목록에 MathJax HTML로 변환된 examples 2개가 표시됨
  assert.match(q("imported-candidates-badge").textContent, /import: 63\.json \(2개\)/);
  assert.ok(q("candidate-problem--1") && q("candidate-problem--2"));
  assert.equal(q("candidate-problem-100"), null);
  assert.match(q("candidate-problem--1").textContent, /\\lt/);
  assert.match(q("candidate-math-warning--2").textContent, /수식 점검 1/);

  // 3. 풀이 보기 토글 및 골라내기 동작
  await click("candidate-solution-toggle--1");
  assert.match(q("candidate-solution--1").textContent, /나머지정리에 의해/);
  await click("pick-problem--1");
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");
  assert.ok(q("picked-problem-card--1"));

  // 4. '단원 문제 보기' 클릭 시 기존 단원 후보 문제로 복귀
  await click("clear-imported-candidates");
  assert.equal(q("imported-candidates-badge"), null);
  assert.ok(q("candidate-problem-100"));

  // 5. 잘못된 JSON 및 없는 개념 오류 처리
  await triggerImport("{bad json", "bad.json");
  assert.equal(q("concept-examples-toast").textContent, "JSON 형식이 올바르지 않습니다.");

  importNotFound = true;
  await triggerImport(JSON.stringify({ conceptId: 999, examples: [{ 문제: "Q", 풀이: "S" }] }), "999.json");
  assert.match(q("concept-examples-toast").textContent, /찾을 수 없습니다/);

  await unmount();
  globalThis.fetch = savedFetch;
  concepts = prevConcepts;
});

test("import 예제 등록: 음수 ID를 importedExamples로 전송, MariaDB·KG·Redis 토스트, 후보 ID 갱신 및 이미 예제 반영", async () => {
  const savedFetch = globalThis.fetch;
  const prevConcepts = concepts;
  const prevExHandler = exHandler;
  const c63 = concept(63, { title: "나머지정리", exampleCount: 0, unitId: "u1" });
  concepts = [concept(1), c63];
  let concept63Examples = [];
  exHandler = async (id) => ({ problems: id === 63 ? concept63Examples : [] });

  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/import-examples-preview") {
      calls.push(url);
      const body = JSON.parse(init.body);
      return new Response(
        JSON.stringify({
          location: {
            concept: c63,
            trackId: "basic",
            subjectId: "s1",
            subjectName: "수와 연산",
            chapterUnitId: "u1",
            chapterName: "단원1",
          },
          fileName: body.fileName,
          problems: [
            {
              id: -1,
              externalId: "IMPORT-#1",
              legacyQuestionUnitId: null,
              sourceBook: "63.json",
              sectionType: "imported_example",
              sectionLabel: "가져온 예제",
              relationKind: "imported",
              problemHtml: "<div>다항식 $P(x)$ 문제</div>",
              answerHtml: "3",
              solutionHtml: "<div>나머지정리 풀이</div>",
              hintHtml: null,
            },
            {
              id: -2,
              externalId: "IMPORT-#2",
              legacyQuestionUnitId: null,
              sourceBook: "63.json",
              sectionType: "imported_example",
              sectionLabel: "가져온 예제",
              relationKind: "imported",
              problemHtml: "<div>두 번째 문제</div>",
              answerHtml: "5",
              solutionHtml: "<div>두 번째 풀이</div>",
              hintHtml: null,
            },
          ],
          rawByProblemId: {
            [-1]: {
              problemMd: "다항식 $P(x)$ 문제",
              solutionMd: "나머지정리 풀이",
              answerMd: "3",
              hintMd: null,
            },
            [-2]: {
              problemMd: "두 번째 문제",
              solutionMd: "두 번째 풀이",
              answerMd: "5",
              hintMd: null,
            },
          },
          warnings: [],
        })
      );
    }
    return savedFetch(url, init);
  };

  await mount();
  registerHandler = async () => {
    concept63Examples = [
      {
        id: 9001,
        externalId: "CE-IMP-C63-77001",
        sectionType: "concept_example",
        sectionLabel: "가져온 예제",
        problemHtml: "<div>다항식 $P(x)$ 문제</div>",
        answerHtml: "3",
        solutionHtml: "<div>나머지정리 풀이</div>",
      },
    ];
    concepts = [concept(1), concept(63, { title: "나머지정리", exampleCount: 1, unitId: "u1" })];
    return new Response(
      JSON.stringify({
        ok: true,
        added: 1,
        skipped: 0,
        createdProblemIds: [9001],
        createdLegacyQuestionUnitIds: [77001],
        importedMapping: [
          { clientId: -1, problemId: 9001, legacyQuestionUnitId: 77001 },
        ],
        exampleCount: 1,
        cache: { mode: "targeted", backend: "redis", updatedKeys: 2 },
      }),
      { status: 200 }
    );
  };

  const input = q("concept-examples-import-input");
  const fakeFile = {
    name: "63.json",
    text: async () =>
      JSON.stringify({
        conceptId: 63,
        examples: [
          { 문제: "다항식 $P(x)$ 문제", 풀이: "나머지정리 풀이", 정답: "3" },
          { 문제: "두 번째 문제", 풀이: "두 번째 풀이", 정답: "5" },
        ],
      }),
  };
  Object.defineProperty(input, "files", { value: [fakeFile], configurable: true });
  await act(async () => {
    input.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  await settle();

  await click("pick-problem--1");
  assert.equal(q("picked-count").textContent, "골라낸 문제 1개");

  const exCallsBefore = n("/api/graph/concept-problems");
  const chCallsBefore = n("/api/math-ontology/chapter-concepts");
  await click("register-picked-examples");

  assert.equal(registerPosts.length, 1);
  assert.equal(registerPosts[0].conceptId, 63);
  assert.equal("problemIds" in registerPosts[0], false);
  assert.deepEqual(registerPosts[0].importedExamples, [
    {
      clientId: -1,
      sectionLabel: "가져온 예제",
      sourceBook: "63.json",
      problemHtml: "<div>다항식 $P(x)$ 문제</div>",
      solutionHtml: "<div>나머지정리 풀이</div>",
      answerHtml: "3",
      hintHtml: null,
      problemMd: "다항식 $P(x)$ 문제",
      solutionMd: "나머지정리 풀이",
      answerMd: "3",
      hintMd: null,
    },
  ]);

  assert.equal(
    q("concept-examples-toast").textContent,
    "예제 1개를 등록했습니다. (MariaDB 1건 · KG 반영 · Redis 캐시 전파)"
  );
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");
  assert.equal(n("/api/graph/concept-problems"), exCallsBefore + 1);
  assert.equal(n("/api/math-ontology/chapter-concepts"), chCallsBefore + 1);
  assert.ok(q("center-problem-card-9001"));
  assert.match(q("concept-card-63").textContent, /예제 1/);

  // 등록된 import 후보(-1)는 PG problemId(9001)로 치환되어 '이미 예제' 비활성화, 미등록(-2)는 선택 가능 유지
  assert.equal(q("candidate-problem--1"), null);
  assert.ok(q("candidate-problem-9001"));
  assert.match(q("candidate-problem-9001").textContent, /CE-IMP-C63-77001/);
  assert.equal(q("pick-problem-9001").disabled, true);
  assert.equal(q("pick-problem-9001").textContent, "이미 예제");
  assert.ok(q("candidate-problem--2"));
  assert.equal(q("pick-problem--2").disabled, false);
  assert.equal(q("pick-problem--2").textContent, "골라내기");

  await unmount();
  globalThis.fetch = savedFetch;
  concepts = prevConcepts;
  exHandler = prevExHandler;
});

test("예제 등록: 기존 DB 문제 + import 문제 혼합 선택 시 problemIds와 importedExamples를 분리 전송한다", async () => {
  const savedFetch = globalThis.fetch;
  const prevConcepts = concepts;
  const prevExHandler = exHandler;
  const c63 = concept(63, { title: "나머지정리", exampleCount: 0, unitId: "u1" });
  concepts = [concept(1), c63];
  exHandler = async () => ({ problems: [] });

  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/import-examples-preview") {
      calls.push(url);
      const body = JSON.parse(init.body);
      return new Response(
        JSON.stringify({
          location: {
            concept: c63,
            trackId: "basic",
            subjectId: "s1",
            subjectName: "수와 연산",
            chapterUnitId: "u1",
            chapterName: "단원1",
          },
          fileName: body.fileName,
          problems: [
            {
              id: -1,
              externalId: "IMPORT-#1",
              legacyQuestionUnitId: null,
              sourceBook: "",
              sectionType: "imported_example",
              sectionLabel: "가져온 예제",
              relationKind: "imported",
              problemHtml: "<div>가져온 혼합 문제</div>",
              answerHtml: "7",
              solutionHtml: "<div>가져온 혼합 풀이</div>",
              hintHtml: null,
            },
          ],
          rawByProblemId: {
            [-1]: {
              problemMd: "가져온 혼합 문제 MD",
              solutionMd: "가져온 혼합 풀이 MD",
              answerMd: "7",
              hintMd: null,
            },
          },
          warnings: [],
        })
      );
    }
    return savedFetch(url, init);
  };

  await mount();
  registerHandler = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        added: 2,
        skipped: 0,
        createdProblemIds: [9002],
        createdLegacyQuestionUnitIds: [77002],
        importedMapping: [
          { clientId: -1, problemId: 9002, legacyQuestionUnitId: 77002 },
        ],
        exampleCount: 2,
        cache: { mode: "invalidated", backend: "memory", updatedKeys: 0 },
      }),
      { status: 200 }
    );

  const input = q("concept-examples-import-input");
  const fakeFile = {
    name: "63-mixed.json",
    text: async () =>
      JSON.stringify({
        conceptId: 63,
        examples: [{ 문제: "가져온 혼합 문제 MD", 풀이: "가져온 혼합 풀이 MD", 정답: "7" }],
      }),
  };
  Object.defineProperty(input, "files", { value: [fakeFile], configurable: true });
  await act(async () => {
    input.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  await settle();

  // import 문제(-1)를 골라낸 뒤 '단원 문제 보기'로 전환해 기존 DB 문제(101)도 함께 선택
  await click("pick-problem--1");
  await click("clear-imported-candidates");
  await click("pick-problem-101");
  assert.equal(q("picked-count").textContent, "골라낸 문제 2개");

  await click("register-picked-examples");

  assert.equal(registerPosts.length, 1);
  assert.deepEqual(registerPosts[0], {
    conceptId: 63,
    problemIds: [101],
    importedExamples: [
      {
        clientId: -1,
        sectionLabel: "가져온 예제",
        sourceBook: "63-mixed.json",
        problemHtml: "<div>가져온 혼합 문제</div>",
        solutionHtml: "<div>가져온 혼합 풀이</div>",
        answerHtml: "7",
        hintHtml: null,
        problemMd: "가져온 혼합 문제 MD",
        solutionMd: "가져온 혼합 풀이 MD",
        answerMd: "7",
        hintMd: null,
      },
    ],
  });
  assert.equal(
    q("concept-examples-toast").textContent,
    "예제 2개를 등록했습니다. (MariaDB 1건 · KG 반영 · 캐시 전파)"
  );
  assert.equal(q("picked-count").textContent, "골라낸 문제 0개");

  await unmount();
  globalThis.fetch = savedFetch;
  concepts = prevConcepts;
  exHandler = prevExHandler;
});

test("KG DB 골라낸 문제: 수정은 원격 UnitFormModal(PUT에 problemId·conceptId), legacy 없음 disabled", async () => {
  const savedFetch = globalThis.fetch;
  const withLegacy = (id, legacy) => ({ ...prob(id), legacyQuestionUnitId: legacy });
  const unitGets = [];
  const unitPuts = [];
  let fixCalled = 0;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions")) {
      calls.push(url);
      return new Response(JSON.stringify({ problems: [withLegacy(101, 7), withLegacy(102, null)] }));
    }
    if (url.startsWith("/api/math-ontology/question-unit")) {
      if (init?.method === "PUT") {
        unitPuts.push(JSON.parse(init.body));
        return new Response(JSON.stringify({ ok: true, kgSync: { updated: true }, cacheRefreshed: true,
          problem: { problemHtml: "<p>바뀐본문</p>", solutionHtml: "", answerHtml: "" } }));
      }
      unitGets.push(url);
      return new Response(JSON.stringify({ rawStatement: "RS", rawNoteStatement: "", rawChoiceStatement: "RC", answer: "" }));
    }
    if (url === "/api/graph/problem-fix-request") { fixCalled++; return new Response("{}"); }
    return savedFetch(url, init);
  };
  await open();
  await click("concept-select-1");
  await click("pick-problem-101");
  await click("pick-problem-102");
  const row = [...q("picked-problem-card-101").querySelectorAll("button")].map((b) => b.getAttribute("data-testid"));
  assert.deepEqual(row, ["fix-request-picked-problem-101", "unpick-problem-101"]);
  assert.equal(q("fix-request-picked-problem-101").textContent, "수정");
  assert.equal(q("fix-request-picked-problem-102").disabled, true);

  await click("fix-request-picked-problem-101");
  assert.ok(q("unit-form-modal"));
  assert.deepEqual(unitGets, ["/api/math-ontology/question-unit?problemId=101"]);
  assert.ok(q("unit-form-choice"));
  assert.equal(fixCalled, 0);
  await click("unit-form-submit");
  assert.equal(unitPuts.length, 1);
  assert.equal(unitPuts[0].problemId, 101);
  assert.equal(unitPuts[0].conceptId, 1);
  assert.equal(q("unit-form-modal"), null);
  assert.match(q("concept-examples-toast").textContent, /문제 #E101를 저장했습니다\./);
  assert.match(q("picked-problem-card-101").textContent, /바뀐본문/);

  await unmount();
  globalThis.fetch = savedFetch;
});

test("import 골라낸 문제: 편집은 로컬 모달(서버 호출 없음), 반영 후 예제 등록 시 problemMd 제거", async () => {
  const savedFetch = globalThis.fetch;
  const prevConcepts = concepts;
  const c63 = concept(63, { title: "나머지정리", exampleCount: 0, unitId: "u1" });
  concepts = [concept(1), c63];
  const unitCalls = [];
  const mk = (id) => ({
    id, externalId: `IMPORT-#${-id}`, legacyQuestionUnitId: null, sourceBook: "63.json",
    sectionType: "imported_example", sectionLabel: "가져온 예제", relationKind: "imported",
    problemHtml: `<div>문제${-id}</div>`, answerHtml: "3", solutionHtml: "<div>풀이</div>", hintHtml: null,
  });
  const raw = (i) => ({ problemMd: `문제${i}`, solutionMd: "풀이", answerMd: "3", hintMd: null });
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/question-unit")) { unitCalls.push(url); return new Response("{}"); }
    if (url === "/api/math-ontology/import-examples-preview") {
      return new Response(JSON.stringify({
        location: { concept: c63, trackId: "basic", subjectId: "s1", subjectName: "수와 연산", chapterUnitId: "u1", chapterName: "단원1" },
        fileName: "63.json", problems: [mk(-1), mk(-2)], rawByProblemId: { [-1]: raw(1), [-2]: raw(2) }, warnings: [],
      }));
    }
    return savedFetch(url, init);
  };
  await mount();
  registerHandler = async () => new Response(JSON.stringify({
    ok: true, added: 2, skipped: 0, createdProblemIds: [], createdLegacyQuestionUnitIds: [],
    importedMapping: [], exampleCount: 2, cache: { mode: "targeted", backend: "redis", updatedKeys: 2 },
  }), { status: 200 });
  const input = q("concept-examples-import-input");
  Object.defineProperty(input, "files", {
    value: [{ name: "63.json", text: async () => JSON.stringify({ conceptId: 63, examples: [{ 문제: "a", 풀이: "b" }, { 문제: "c", 풀이: "d" }] }) }],
    configurable: true,
  });
  await act(async () => { input.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  await settle();
  await click("pick-problem--1");
  await click("pick-problem--2");
  assert.equal(q("edit-picked-problem--1").textContent, "편집");
  assert.equal(q("edit-picked-problem--1").disabled, false);
  assert.equal(q("fix-request-picked-problem--1"), null);

  await click("edit-picked-problem--1");
  assert.ok(q("unit-form-modal"));
  assert.equal(unitCalls.length, 0);
  const order = [...q("unit-form-modal").querySelectorAll("[data-testid]")].map((e) => e.getAttribute("data-testid"))
    .filter((t) => t.startsWith("unit-form-") && !["unit-form-modal", "unit-form-body", "unit-form-close", "unit-form-cancel", "unit-form-submit", "unit-form-error"].includes(t));
  assert.deepEqual(order, [
    "unit-form-statement-preview",
    "unit-form-statement",
    "unit-form-note-preview",
    "unit-form-note",
    "unit-form-answer",
    "unit-form-image-uploader",
    "unit-form-image-input",
    "unit-form-image-add",
  ]);
  assert.match(q("unit-form-modal").className, /w-\[80vw\]/);
  assert.match(q("unit-form-modal").className, /h-\[80vh\]/);
  assert.doesNotMatch(q("unit-form-modal").className, /max-w-3xl/);
  assert.match(q("unit-form-body").className, /overflow-y-auto/);
  assert.ok(q("unit-form-body").contains(q("unit-form-statement")));
  assert.ok(!q("unit-form-body").contains(q("unit-form-submit")));
  assert.ok(!q("unit-form-body").contains(q("unit-form-close")));
  assert.equal(q("unit-form-statement").value, "<div>문제1</div>");
  assert.equal(q("unit-form-note").value, "<div>풀이</div>");
  assert.equal(q("unit-form-answer").value, "3");
  const setVal = async (id, v) => {
    const el = q(id);
    const proto = el.tagName === "TEXTAREA" ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype;
    await act(async () => {
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
      el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    });
  };
  await setVal("unit-form-statement", "  ");
  assert.equal(q("unit-form-submit").disabled, true);
  await setVal("unit-form-statement", "새 본문");
  await click("unit-form-submit");
  assert.equal(q("unit-form-modal"), null);
  assert.equal(unitCalls.length, 0);
  assert.match(q("picked-problem-card-1".replace("1", "-1")).textContent, /새 본문/);
  assert.match(q("candidate-problem--1").textContent, /새 본문/);
  assert.equal(q("concept-examples-toast").textContent, "문제 #IMPORT-#1를 수정했습니다. 예제 등록 시 저장됩니다.");

  await click("register-picked-examples");
  const ex = registerPosts.at(-1).importedExamples;
  const e1 = ex.find((x) => x.clientId === -1);
  const e2 = ex.find((x) => x.clientId === -2);
  assert.equal(e1.problemHtml, "새 본문");
  assert.equal(e1.problemMd, undefined);
  assert.equal(e2.problemMd, "문제2");

  await unmount();
  globalThis.fetch = savedFetch;
  concepts = prevConcepts;
});

test("UnitFormModal 원격 모드(local 없음): GET 한 번, unit-form-choice, PUT 저장 성공/실패", async () => {
  const savedFetch = globalThis.fetch;
  const { default: UnitFormModal } = await import("@/components/concept-examples/UnitFormModal");
  const gets = [];
  const puts = [];
  let putStatus = 500;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/question-unit") && !init?.method) {
      gets.push(url);
      return new Response(JSON.stringify({ problemId: 101, legacyQuestionUnitId: 7, rawStatement: "원문", rawNoteStatement: "풀이", rawChoiceStatement: "①", answer: "3" }));
    }
    if (url === "/api/math-ontology/question-unit" && init.method === "PUT") {
      puts.push(JSON.parse(init.body));
      return putStatus === 200
        ? new Response(JSON.stringify({ ok: true, problemId: 101, legacyQuestionUnitId: 7, kgSync: { updated: true }, cacheRefreshed: true, problem: { problemHtml: "<p>n</p>", solutionHtml: "s", answerHtml: "a" } }))
        : new Response(JSON.stringify({ error: "X" }), { status: 500 });
    }
    return savedFetch(url, init);
  };
  const saved = [];
  document.body.innerHTML = "<div id='r'></div>";
  const r = createRoot(document.getElementById("r"));
  await act(async () => r.render(React.createElement(UnitFormModal, {
    problem: prob(101), conceptId: 1, onClose: () => {}, onSaved: (v) => saved.push(v),
  })));
  await settle();
  assert.deepEqual(gets, ["/api/math-ontology/question-unit?problemId=101"]);
  assert.ok(q("unit-form-choice"));
  assert.equal(q("unit-form-choice").value, "①");
  await click("unit-form-submit");
  assert.equal(puts.length, 1);
  assert.deepEqual(puts[0], { problemId: 101, conceptId: 1, rawStatement: "원문", rawNoteStatement: "풀이", rawChoiceStatement: "①", answer: "3" });
  assert.equal(q("unit-form-error").textContent, "X");
  assert.equal(saved.length, 0);
  putStatus = 200;
  await click("unit-form-submit");
  assert.equal(puts.length, 2);
  assert.equal(saved.length, 1);
  await act(async () => r.unmount());
  globalThis.fetch = savedFetch;
});

// ---- 예제 개념 전이 (CenterProblemCard) ----
const setInput = (el, value) => act(async () => {
  Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(el, value);
  el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
});

async function withTransferMocks(fn) {
  const savedFetch = globalThis.fetch;
  const tposts = [];
  const state = { status: 200, body: null };
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/search")) {
      return new Response(JSON.stringify({ items: [{
        conceptId: 1, title: "개념1", trackId: "basic", trackName: "기본 과정", subjectName: "수와 연산",
        chapterName: "단원1", chapterId: "c1",
      }] }));
    }
    if (url === "/api/math-ontology/problem-transfer") {
      tposts.push(JSON.parse(init.body));
      return new Response(JSON.stringify(state.status === 200 ? state.body : { error: "전이 실패!" }), { status: state.status });
    }
    return savedFetch(url, init);
  };
  const savedEx = exHandler;
  try { await fn(tposts, state); } finally {
    globalThis.fetch = savedFetch;
    exHandler = savedEx;
  }
}

async function submitTransfer() {
  await click("center-problem-transfer-100");
  await click("transfer-tab-search-100");
  await setInput(q("transfer-search-input-100"), "개념");
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });
  await click("transfer-target-concept-1");
  await click("transfer-submit-100");
}
const okBody = (edgeAction) => ({
  ok: true, problemId: 100, externalId: "E100", fromConceptId: 2, fromConceptTitle: "개념2",
  toConceptId: 1, toConceptTitle: "개념1", edgeAction, fromConceptExampleCount: 7, toConceptExampleCount: 9,
});

test("예제 전이: 버튼 순서, 패널 토글, 해답 펼침과 독립, 후보/골라낸 카드에는 없음", async () => {
  await open();
  exHandler = async () => ({ problems: [{ ...prob(100), answerHtml: "<p>정답X</p>" }] });
  await click("concept-select-2");
  const row = [...q("center-problem-card-100").querySelectorAll("button")].map((b) => b.textContent.trim());
  assert.deepEqual(row, ["해답 펼치기", "개념 전이", "단원 문제로", "수정"]);
  assert.equal(q("center-problem-transfer-100").previousElementSibling.textContent, "해답 펼치기");
  assert.equal(q("center-problem-transfer-100").parentElement, q("center-problem-transfer-100").previousElementSibling.parentElement);
  assert.equal(q("center-problem-transfer-100").getAttribute("aria-expanded"), "false");
  assert.equal(q("transfer-panel-100"), null);
  await click("center-problem-transfer-100");
  assert.ok(q("transfer-panel-100"));
  assert.equal(q("center-problem-transfer-100").getAttribute("aria-expanded"), "true");
  assert.equal(q("center-problem-card-100").querySelector("button").textContent, "해답 펼치기");
  await click("center-problem-transfer-100");
  assert.equal(q("transfer-panel-100"), null);
  await click("center-problem-transfer-100");
  await click("transfer-cancel-100");
  assert.equal(q("transfer-panel-100"), null);
  assert.equal(q("center-problem-transfer-100").getAttribute("aria-expanded"), "false");
  // 독립: 해답 펼친 뒤에도 패널 토글
  const sol = q("center-problem-card-100").querySelector("button");
  await clickEl(sol);
  assert.equal(sol.textContent, "해답 접기");
  await click("center-problem-transfer-100");
  assert.ok(q("transfer-panel-100"));
  assert.equal(sol.textContent, "해답 접기");
  await clickEl(sol);
  assert.ok(q("transfer-panel-100"));
  assert.equal(sol.textContent, "해답 펼치기");
  await click("transfer-cancel-100");
  // 후보/골라낸 카드에는 전이 버튼 없음
  await click("pick-problem-101");
  assert.ok(q("candidate-problem-101") && q("picked-problem-card-101"));
  assert.equal(q("center-problem-transfer-101"), null);
  assert.equal(q("concept-examples-right").querySelector('[data-testid^="center-problem-transfer"]'), null);
  assert.ok(!/개념 전이/.test(q("concept-examples-right").textContent));
  await unmount();
});

test("예제 전이: 제출 본문, 목록/헤더/트리 수 갱신, moved·merged 토스트", async () => {
  for (const action of ["moved", "merged"]) {
    await withTransferMocks(async (tposts, state) => {
      await open();
      exHandler = async () => ({ problems: [prob(100)] });
      await click("concept-select-2");
      assert.match(q("concept-examples-center").textContent, /예제 1개/);
      state.body = okBody(action);
      exHandler = async () => ({ problems: [] });
      await submitTransfer();
      assert.deepEqual(tposts, [{ problemId: 100, fromConceptId: 2, toConceptId: 1 }]);
      assert.equal(q("center-problem-card-100"), null);
      assert.equal(q("transfer-panel-100"), null);
      assert.match(q("concept-examples-center").textContent, /예제 0개/);
      assert.match(q("concept-card-2").textContent, /예제 7/);
      assert.match(q("concept-card-1").textContent, /예제 9/);
      assert.equal(
        q("concept-examples-toast").textContent,
        action === "moved"
          ? "문제 #E100를 '개념1' 개념으로 전이했습니다."
          : "문제 #E100는 이미 '개념1'에 연결되어 있어 현재 개념에서만 연결을 해제했습니다."
      );
      await unmount();
    });
  }
});

test("예제 전이: API 실패 시 오류 표시, 목록과 트리 수 불변", async () => {
  await withTransferMocks(async (tposts, state) => {
    await open();
    exHandler = async () => ({ problems: [prob(100)] });
    await click("concept-select-2");
    const c1 = q("concept-card-1").textContent;
    const c2 = q("concept-card-2").textContent;
    state.status = 500;
    await submitTransfer();
    assert.equal(tposts.length, 1);
    assert.match(q("transfer-error-100").textContent, /전이 실패!/);
    assert.ok(q("center-problem-card-100"));
    assert.ok(q("transfer-panel-100"));
    assert.match(q("concept-examples-center").textContent, /예제 1개/);
    assert.equal(q("concept-card-1").textContent, c1);
    assert.equal(q("concept-card-2").textContent, c2);
    assert.equal(q("concept-examples-toast"), null);
    await unmount();
  });
});

test("예제 전이: 선택 개념이 바뀌면 열린 패널이 사라진다", async () => {
  await open();
  exHandler = async () => ({ problems: [prob(100)] });
  await click("concept-select-2");
  await click("center-problem-transfer-100");
  assert.ok(q("transfer-panel-100"));
  await click("concept-select-3");
  await click("concept-select-2");
  assert.equal(q("transfer-panel-100"), null);
  await unmount();
});

test("예제 전이: 기본 탭은 단원 탐색, 탭 순서, 검색 탭 전환", async () => {
  await open();
  exHandler = async () => ({ problems: [prob(100)] });
  await click("concept-select-2");
  calls = [];
  await click("center-problem-transfer-100");
  const tabs = [...q("transfer-panel-100").querySelectorAll('[role="tab"]')].map((b) => b.getAttribute("data-testid"));
  assert.deepEqual(tabs, ["transfer-tab-browse-100", "transfer-tab-search-100", "transfer-tab-unit-100"]);
  assert.equal(q("transfer-panel-100").querySelector('[role="tablist"]').firstElementChild, q("transfer-tab-browse-100"));
  assert.equal(q("transfer-tab-browse-100").getAttribute("aria-selected"), "true");
  assert.equal(q("transfer-tab-search-100").getAttribute("aria-selected"), "false");
  assert.equal(q("transfer-search-input-100"), null);
  await settle();
  assert.equal(q("transfer-browse-track-100").value, "high");
  assert.equal(q("transfer-browse-subject-100").value, "h1");
  assert.ok(calls.some((u) => String(u).startsWith("/api/math-ontology/chapter-concepts") && u.includes("unitId=hu1") && u.includes("track=high")));
  const btn = document.querySelector('[data-testid^="transfer-target-concept-"]');
  assert.ok(btn);
  await clickEl(btn);
  assert.ok(q("transfer-selected-target-100"));
  await click("transfer-tab-search-100");
  assert.ok(q("transfer-search-input-100"));
  assert.equal(q("transfer-tab-search-100").getAttribute("aria-selected"), "true");
  assert.ok(q("transfer-track-high").className.includes("orange"));
  assert.ok(!q("transfer-track-all").className.includes("orange"));
  assert.ok(!q("transfer-track-basic").className.includes("orange"));
  calls = [];
  await setInput(q("transfer-search-input-100"), "개념");
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });
  assert.ok(calls.find((u) => String(u).startsWith("/api/math-ontology/search")).includes("track=high"));
  calls = [];
  await click("transfer-track-all");
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });
  assert.ok(calls.find((u) => String(u).startsWith("/api/math-ontology/search")).includes("track=all"));
  await unmount();
});

const setSelect = (el, value) => act(async () => {
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(el, value);
  el.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
});

test("예제 전이: 과정 드롭다운에서 basic을 고르면 기본 과정 첫 과목·단원으로 바뀐다", async () => {
  await open();
  exHandler = async () => ({ problems: [prob(100)] });
  await click("concept-select-2");
  await click("center-problem-transfer-100");
  await settle();
  assert.equal(q("transfer-browse-track-100").value, "high");
  calls = [];
  await setSelect(q("transfer-browse-track-100"), "basic");
  await settle();
  assert.equal(q("transfer-browse-track-100").value, "basic");
  assert.equal(q("transfer-browse-subject-100").value, "s1");
  assert.ok(calls.some((u) => String(u).startsWith("/api/math-ontology/chapter-concepts") && u.includes("unitId=u1") && u.includes("track=basic")));
  await unmount();
});

test("다른 전이 패널의 기본 탭은 search로 유지된다", () => {
  const read = (f) => readFileSync(new URL(`../components/${f}`, import.meta.url), "utf8");
  assert.match(read("math-ontology/ProblemUnitTransferPanel.tsx"), /useState<TransferTab>\("search"\)/);
  assert.match(read("concept-examples/ConceptUnitTransferPanel.tsx"), /useState<"search" \| "browse">\("search"\)/);
  assert.match(read("math-ontology/ProblemConceptTransferPanel.tsx"), /useState<TransferTab>\("browse"\)/);
});

// ---- 단원으로 전이 / 후보 문제 개념전이 ----
async function withUnitMocks(fn) {
  const savedFetch = globalThis.fetch;
  const uposts = [];
  const state = { status: 200, body: null };
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions") && uposts.length > 0) {
      const moved = uposts.at(-1).body.problemId;
      return new Response(JSON.stringify({ problems: [prob(100), prob(101), prob(102)].filter((p) => p.id !== moved) }));
    }
    if (["/api/math-ontology/problem-concept-unit-transfer", "/api/math-ontology/problem-unit-transfer"].includes(url)) {
      uposts.push({ url, body: JSON.parse(init.body) });
      return new Response(JSON.stringify(state.status === 200 ? state.body : { error: "단원 전이 실패!" }), { status: state.status });
    }
    return savedFetch(url, init);
  };
  const savedEx = exHandler;
  try { await fn(uposts, state); } finally { globalThis.fetch = savedFetch; exHandler = savedEx; }
}
const unitOk = (extra = {}) => ({
  ok: true, problemId: 100, externalId: "E100", toUnitId: "hu1", toUnitName: "고등단원1", toSubjectName: "수학 I",
  edgeAction: "moved", toUnitProblemCount: 8, fromConceptExampleCount: 4, ...extra,
});

test("단원으로 탭: 선택·제출·콜백, 개념 선택으로 되돌리면 라벨 복귀", async () => {
  await withUnitMocks(async (uposts, state) => {
    await open();
    exHandler = async () => ({ problems: [prob(100)] });
    await click("concept-select-2");
    await click("center-problem-transfer-100");
    await click("transfer-tab-unit-100");
    await settle();
    assert.equal(q("transfer-unit-track-100").value, "high");
    assert.equal(q("transfer-unit-subject-100").value, "h1");
    assert.match(q("transfer-target-unit-hu1").textContent, /7문제/);
    await click("transfer-target-unit-hu1");
    assert.match(q("transfer-selected-target-100").textContent, /단원 할당 대상.*고등단원1/);
    assert.match(q("transfer-submit-100").textContent, /단원에 할당/);
    state.status = 400;
    await click("transfer-submit-100");
    assert.match(q("transfer-error-100").textContent, /단원 전이 실패!/);
    assert.ok(q("center-problem-card-100"));
    state.status = 200; state.body = unitOk();
    exHandler = async () => ({ problems: [] });
    await click("transfer-submit-100");
    assert.deepEqual(uposts.at(-1), {
      url: "/api/math-ontology/problem-concept-unit-transfer",
      body: { problemId: 100, fromConceptId: 2, toUnitId: "hu1" },
    });
    assert.equal(q("center-problem-card-100"), null);
    assert.match(q("concept-card-2").textContent, /예제 4/);
    assert.equal(q("concept-examples-toast").textContent, "문제 #E100를 수학 I 고등단원1 단원 문제로 옮겼습니다.");
    await unmount();
  });
});

test("단원으로 탭: 개념을 고르면 단원 선택이 풀리고 라벨이 개념 전이", async () => {
  await open();
  exHandler = async () => ({ problems: [prob(100)] });
  await click("concept-select-2");
  await click("center-problem-transfer-100");
  await click("transfer-tab-unit-100");
  await click("transfer-target-unit-hu1");
  await click("transfer-tab-browse-100");
  await settle();
  await clickEl(document.querySelector('[data-testid^="transfer-target-concept-"]'));
  assert.doesNotMatch(q("transfer-selected-target-100").textContent, /단원 할당 대상/);
  assert.match(q("transfer-submit-100").textContent, /개념 전이/);
  await unmount();
});

test("단원 탐색 탭: 맞는 개념이 없으면 고른 단원에 바로 할당(후보·예제), 후보의 현재 단원은 비활성", async () => {
  await withUnitMocks(async (uposts, state) => {
    await open();
    await click("concept-select-2");
    await click("candidate-transfer-101");
    await settle();
    // 단원 탐색이 기본 탭이고, 탭을 옮기지 않고 그 단원에 할당한다
    assert.match(q("transfer-assign-unit-101").textContent, /맞는 개념이 없으면.*고등단원1.*단원에 할당/);
    await click("transfer-assign-unit-101");
    assert.match(q("transfer-selected-target-101").textContent, /단원 할당 대상.*고등단원1/);
    assert.equal(q("transfer-submit-101").textContent, "단원에 할당");
    await setSelect(q("transfer-browse-track-101"), "basic");
    await settle();
    assert.ok(q("transfer-assign-unit-101").disabled, "후보의 현재 단원");
    state.body = unitOk({ problemId: 101, externalId: "E101" });
    await click("transfer-submit-101");
    assert.deepEqual(uposts.at(-1), {
      url: "/api/math-ontology/problem-unit-transfer",
      body: { problemId: 101, fromUnitId: "u1", toUnitId: "hu1" },
    });
    assert.ok(!q("candidate-problem-101"));

    // 개념 예제는 현재 단원에도 할당할 수 있다(개념 연결만 끊는다)
    exHandler = async () => ({ problems: [prob(100)] });
    await click("concept-select-1");
    await click("concept-select-2");
    await click("center-problem-transfer-100");
    await setSelect(q("transfer-browse-track-100"), "basic");
    await settle();
    assert.equal(q("transfer-assign-unit-100").disabled, false);
    await click("transfer-assign-unit-100");
    state.body = unitOk({ toUnitId: "u1", toUnitName: "단원1", edgeAction: "merged" });
    await click("transfer-submit-100");
    assert.deepEqual(uposts.at(-1), {
      url: "/api/math-ontology/problem-concept-unit-transfer",
      body: { problemId: 100, fromConceptId: 2, toUnitId: "u1" },
    });
    await unmount();
  });
});

test("후보 문제 개념전이: 버튼 그룹, import 제외, 토글, 단원 전이로 카드 제거", async () => {
  await withUnitMocks(async (uposts, state) => {
    await open();
    await click("concept-select-2");
    const g = q("candidate-actions-101");
    assert.ok(g);
    assert.equal(g.parentElement, q("candidate-problem-101"));
    assert.equal(g.firstElementChild, q("candidate-transfer-101"));
    assert.equal(q("candidate-transfer-101").textContent, "개념전이");
    assert.match(q("candidate-transfer-101").className, /red-/);
    await click("candidate-transfer-101");
    assert.ok(q("candidate-problem-101").querySelector('[data-testid="transfer-panel-101"]'));
    await click("candidate-transfer-102");
    assert.equal(q("transfer-panel-101"), null);
    assert.ok(q("transfer-panel-102"));
    await click("candidate-transfer-102");
    assert.equal(q("transfer-panel-102"), null);
    await click("candidate-transfer-101");
    await click("transfer-tab-unit-101");
    await click("transfer-target-unit-hu1");
    state.body = unitOk({ problemId: 101, externalId: "E101" });
    await click("transfer-submit-101");
    assert.deepEqual(uposts.at(-1), {
      url: "/api/math-ontology/problem-unit-transfer",
      body: { problemId: 101, fromUnitId: "u1", toUnitId: "hu1" },
    });
    assert.ok(!q("candidate-problem-101"));
    assert.equal(q("concept-examples-toast").textContent, "문제 #E101를 수학 I 고등단원1 단원으로 전이했습니다.");
    await unmount();
  });
});

test("후보 문제 개념전이: 현재 단원 disabled, 개념 선택 시 예제로 등록", async () => {
  const savedFetch = globalThis.fetch;
  const cposts = [];
  const reloads = [];
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions") && cposts.length > 0) {
      reloads.push(url);
      return new Response(JSON.stringify({ problems: [prob(100), prob(102)] }));
    }
    if (url === "/api/math-ontology/concept-examples") {
      cposts.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ ok: true, conceptId: 1, added: 1, skipped: 0, exampleCount: 9 }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-select-2");
    await click("candidate-transfer-101");
    await click("transfer-tab-unit-101");
    await click("transfer-unit-track-101");
    await setSelect(q("transfer-unit-track-101"), "basic");
    await settle();
    assert.equal(q("transfer-target-unit-u1").disabled, true);
    assert.match(q("transfer-target-unit-u1").textContent, /\(현재 단원\)/);
    await click("transfer-tab-browse-101");
    await settle();
    const btn = document.querySelector('[data-testid^="transfer-target-concept-"]');
    await clickEl(btn);
    assert.match(q("transfer-submit-101").textContent, /예제로 등록/);
    await click("transfer-submit-101");
    assert.equal(cposts.length, 1);
    assert.deepEqual(cposts[0].problemIds, [101]);
    assert.equal(cposts[0].candidateTransfer, true);
    assert.equal(q("candidate-problem-101"), null, "전이한 문제는 후보에서 빠진다");
    assert.ok(q("candidate-problem-102"));
    assert.ok(reloads.length > 0 && reloads.every((u) => u.includes("candidates=1")));
    assert.equal(q("transfer-panel-101"), null);
    assert.match(q("concept-examples-toast").textContent, /예제로 등록했습니다/);
  } finally {
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("위로 이동: 바로 위 개념과 바꾸고, 첫 개념은 누를 수 없으며, 실패하면 순서를 지킨다", async () => {
  const cards = () => [...document.querySelectorAll('[data-testid^="concept-card-"]')].map((e) => Number(e.dataset.testid.split("-").pop()));
  const oldFetch = globalThis.fetch;
  const oldConcepts = concepts;
  const swaps = [];
  let reply = () => new Response(JSON.stringify({ conceptIds: [1, 3, 2] }), { status: 200 });
  globalThis.fetch = async (url, init) => {
    if (url !== "/api/math-ontology/concept-swap") return oldFetch(url, init);
    swaps.push(JSON.parse(init.body));
    return reply();
  };
  concepts = [concept(1), concept(2), concept(3)];
  try {
    await open();
    assert.ok(q("concept-up-1").disabled);
    assert.equal(q("concept-up-2").nextElementSibling, q("concept-sync-2"), "새로고침 아이콘 바로 왼쪽");
    await click("concept-up-3");
    assert.deepEqual(swaps, [{ unitId: "u1", track: "basic", conceptId: 3, upperId: 2 }]);
    assert.deepEqual(cards(), [1, 3, 2]);

    reply = () => new Response(JSON.stringify({ error: "저장 못함" }), { status: 500 });
    await click("concept-up-2");
    assert.deepEqual(cards(), [1, 3, 2]);
    assert.match(document.body.textContent, /저장 못함/);

    // 다른 사람이 먼저 바꿨으면(409) 새 순서를 다시 불러온다
    concepts = [concept(2), concept(1), concept(3)];
    reply = () => new Response(JSON.stringify({ error: "순서가 바뀌었습니다" }), { status: 409 });
    await click("concept-up-2");
    assert.deepEqual(cards(), [2, 1, 3]);
  } finally {
    await unmount();
    globalThis.fetch = oldFetch;
    concepts = oldConcepts;
  }
});

test("개념 수정: 불러온 값 표시, 바뀐 칸만 전송, KG 실패 시 창 유지, 저장 뒤 카드 갱신, 원본 없으면 비활성", async () => {
  const savedFetch = globalThis.fetch;
  const savedConcepts = concepts;
  concepts = [concept(1), concept(3, { sourceId: 0 })];
  const puts = [];
  let kgError = "연결 끊김";
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/concept?")) {
      return new Response(JSON.stringify({ conceptId: 1, legacyConceptId: 1, title: "개념1", statement: "<b>설명1</b>", unitId: "u1" }));
    }
    if (url === "/api/math-ontology/concept") {
      puts.push([init.method, JSON.parse(init.body)]);
      return new Response(JSON.stringify({
        ok: true, conceptId: 1, legacyConceptId: 1, unitId: "u1", previousUnitId: "u1", kgError, cacheStatus: "memory",
        concept: kgError ? null : concept(1, { title: "새 제목" }),
      }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    assert.equal(q("concept-edit-3").disabled, true);
    await click("concept-edit-1");
    assert.equal(q("concept-form-title").value, "개념1");
    assert.equal(q("concept-form-track").value, "basic");
    assert.equal(q("concept-form-unit").value, "u1");
    assert.equal(q("concept-form-submit").disabled, true);
    await act(async () => {
      Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(q("concept-form-title"), "새 제목");
      q("concept-form-title").dispatchEvent(new Event("input", { bubbles: true }));
    });
    assert.equal(q("concept-form-title-preview").textContent, "새 제목");
    await click("concept-form-submit");
    assert.deepEqual(puts[0], ["PUT", { conceptId: 1, title: "새 제목" }]);
    assert.match(q("concept-form-error").textContent, /KG 반영에 실패.*연결 끊김/);
    kgError = null;
    await click("concept-form-submit");
    assert.equal(q("concept-form-modal"), null);
    assert.match(q("concept-card-1").textContent, /새 제목/);
    assert.match(q("concept-examples-toast").textContent, /저장했습니다\. Redis에 연결되지 않아/);
  } finally {
    globalThis.fetch = savedFetch;
    concepts = savedConcepts;
    await unmount();
  }
});

test("일괄 개념 전이 Dock: 오른쪽 중앙 핸들바 표시, 예제 + 후보 혼합 선택 후 하나의 대상 개념으로 일괄 전이", async () => {
  const savedFetch = globalThis.fetch;
  const savedExHandler = exHandler;
  const batchPosts = [];
  let movedDone = false;
  exHandler = async (id) => ({
    problems: id === 2 ? (movedDone ? [] : [prob(100)]) : [],
  });
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions") && movedDone) {
      return new Response(JSON.stringify({ problems: [prob(100)] }));
    }
    if (url === "/api/math-ontology/problem-batch-transfer") {
      const body = JSON.parse(init.body);
      batchPosts.push(body);
      movedDone = true;
      return new Response(
        JSON.stringify({
          ok: true,
          totalCount: 3,
          movedCount: 3,
          mergedCount: 0,
          transferredExampleIds: [100],
          transferredCandidateIds: [101, 102],
          target: { kind: "concept", conceptId: 1, conceptTitle: "개념1", exampleCount: 3 },
          fromConceptId: 2,
          fromConceptExampleCount: 0,
          fromUnitId: "u1",
        })
      );
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    // 개념 미선택 시 Dock 미표시
    assert.equal(q("concept-transfer-dock"), null);

    await click("concept-select-2");
    // 옵션 1: 개념 선택 후 0개여도 오른쪽 중앙 핸들바는 항상 표시, 배지는 없음
    assert.ok(q("concept-transfer-dock-handle"));
    assert.equal(q("concept-transfer-dock-badge"), null);
    assert.equal(q("concept-transfer-dock-panel"), null);

    // 0개 상태에서 핸들바 클릭 시 안내 표시, Esc로 닫힘
    await click("concept-transfer-dock-handle");
    assert.ok(q("concept-transfer-dock-empty"));
    await act(async () => {
      dom.window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await settle();
    assert.equal(q("concept-transfer-dock-panel"), null);

    // 후보 101을 먼저 골라낸 뒤, 예제 100 + 후보 101·102를 함께 일괄 전이 선택
    await click("pick-problem-101");
    assert.equal(q("picked-count").textContent, "골라낸 문제 1개");

    await click("select-transfer-example-100");
    await click("select-transfer-candidate-101");
    await click("select-transfer-candidate-102");
    assert.equal(q("concept-transfer-dock-badge").textContent, "3");

    // 핸들바로 Dock 열기 -> 칩 표시 + 배치 전이 패널 표시
    await click("concept-transfer-dock-handle");
    assert.ok(q("concept-transfer-dock-panel"));
    assert.ok(q("dock-chip-example-100"));
    assert.ok(q("dock-chip-candidate-101"));
    assert.ok(q("dock-chip-candidate-102"));
    assert.match(q("batch-transfer-count").textContent, /3개/);
    assert.ok(q("transfer-panel-batch"));

    // 예제 100이 포함되어 있으므로 현재 개념 #2는 선택 불가, 대상 개념 #1은 선택 가능
    assert.equal(q("transfer-target-concept-2").disabled, true);
    assert.equal(q("transfer-target-concept-1").disabled, false);

    await click("transfer-target-concept-1");
    await setVal(
      q("transfer-reason-input-batch"),
      "동일 유형 일괄 이동",
      dom.window.HTMLInputElement.prototype,
      "input"
    );
    assert.match(q("transfer-submit-batch").textContent, /3개 개념 전이/);

    await click("transfer-submit-batch");
    assert.equal(batchPosts.length, 1);
    assert.deepEqual(batchPosts[0], {
      exampleProblemIds: [100],
      candidateProblemIds: [101, 102],
      fromConceptId: 2,
      fromUnitId: "u1",
      target: { kind: "concept", conceptId: 1 },
      reason: "동일 유형 일괄 이동",
    });

    assert.equal(q("concept-transfer-dock-panel"), null, "전이 완료 후 Dock이 자동으로 접힌다");
    assert.equal(q("concept-transfer-dock-badge"), null, "선택 개수 배지가 초기화된다");
    assert.equal(q("center-problem-card-100"), null, "전이된 예제가 가운데 목록에서 빠진다");
    assert.equal(q("candidate-problem-101"), null, "전이된 후보 101이 후보 목록에서 빠진다");
    assert.equal(q("candidate-problem-102"), null, "전이된 후보 102가 후보 목록에서 빠진다");
    assert.equal(q("picked-count").textContent, "골라낸 문제 0개", "골라낸 목록에서도 전이된 후보가 빠진다");
    assert.match(q("concept-card-1").textContent, /예제 3/);
    assert.match(q("concept-card-2").textContent, /예제 0/);
    assert.match(
      q("concept-examples-toast").textContent,
      /문제 3개\(예제 1 · 후보 2\)를 '개념1' 개념으로 전이했습니다\./
    );
  } finally {
    exHandler = savedExHandler;
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("일괄 개념 전이 Dock: 전체 선택·칩 개별 해제·개념 전환 시 초기화·단원 일괄 할당", async () => {
  const savedFetch = globalThis.fetch;
  const savedExHandler = exHandler;
  const batchPosts = [];
  let movedUnit = false;
  exHandler = async (id) => ({
    problems: id === 2 ? (movedUnit ? [] : [prob(100)]) : [],
  });
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions") && movedUnit) {
      return new Response(JSON.stringify({ problems: [] }));
    }
    if (url === "/api/math-ontology/problem-batch-transfer") {
      batchPosts.push(JSON.parse(init.body));
      movedUnit = true;
      return new Response(
        JSON.stringify({
          ok: true,
          totalCount: 2,
          movedCount: 1,
          mergedCount: 1,
          transferredExampleIds: [100],
          transferredCandidateIds: [101],
          target: { kind: "unit", unitId: "hu1", unitName: "고등단원1", subjectName: "수학 I", problemCount: 5 },
          fromConceptId: 2,
          fromConceptExampleCount: 0,
          fromUnitId: "u1",
        })
      );
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-select-2");

    // 전체 선택 버튼으로 예제 전체(100) + 후보 전체(100,101,102) 선택 -> 고유 3개
    await click("center-select-all-transfer");
    await click("candidates-select-all-transfer");
    assert.equal(q("concept-transfer-dock-badge").textContent, "3");

    // 다른 개념으로 바꾸면 이전 선택이 초기화된다
    await click("concept-select-1");
    assert.equal(q("concept-transfer-dock-badge"), null);
    assert.equal(q("concept-transfer-dock-panel"), null);

    // 다시 개념 2로 돌아와 예제 100 + 후보 101·102 선택 후 Dock에서 후보 102만 칩으로 해제
    await click("concept-select-2");
    await click("select-transfer-example-100");
    await click("select-transfer-candidate-101");
    await click("select-transfer-candidate-102");
    await click("concept-transfer-dock-handle");
    await click("dock-chip-remove-candidate-102");
    assert.equal(q("concept-transfer-dock-badge").textContent, "2");

    await click("transfer-tab-unit-batch");

    // 기본 과정 u1은 후보 101이 포함되어 있으므로 현재 단원 disabled
    await setSelect(q("transfer-unit-track-batch"), "basic");
    await settle();
    assert.equal(q("transfer-target-unit-u1").disabled, true);

    // 고등학교 과정 hu1 선택 후 일괄 단원 할당
    await setSelect(q("transfer-unit-track-batch"), "high");
    await settle();
    await click("transfer-target-unit-hu1");
    assert.match(q("transfer-submit-batch").textContent, /2개 단원에 할당/);
    await click("transfer-submit-batch");

    assert.equal(batchPosts.length, 1);
    assert.deepEqual(batchPosts[0], {
      exampleProblemIds: [100],
      candidateProblemIds: [101],
      fromConceptId: 2,
      fromUnitId: "u1",
      target: { kind: "unit", unitId: "hu1" },
    });
    assert.equal(q("concept-transfer-dock-panel"), null);
    assert.equal(q("concept-transfer-dock-badge"), null);
    assert.match(
      q("concept-examples-toast").textContent,
      /문제 2개\(예제 1 · 후보 1\)를 수학 I 고등단원1 단원으로 전이했습니다\. \(병합 1건 포함\)/
    );
  } finally {
    exHandler = savedExHandler;
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("단원명 변경: 인라인 편집·PATCH 전송·트리/선택 헤더 즉시 갱신, 오류 시 폼 유지, 기타(:extra) 단원은 버튼 없음", async () => {
  const savedFetch = globalThis.fetch;
  const patches = [];
  let failNext = true;
  const TREE_EXTRA = {
    tracks: [{
      id: "basic", name: "기본 과정", subtitle: "", subjects: [{
        id: "s1", name: "식과 계산", order: 1, chapters: [
          { id: "c1", unitId: "u1", trackId: "basic", name: "다항식의 곱셈과 인수분해", order: 1, conceptCount: 2, chapterProblemCount: 3 },
          { id: "c2", unitId: "s1:extra", trackId: "basic", name: "기타", order: 99, conceptCount: 0, chapterProblemCount: 0, isExtra: true },
        ],
      }],
    }],
  };
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) return new Response(JSON.stringify(TREE_EXTRA));
    if (url === "/api/math-ontology/unit" && init?.method === "PATCH") {
      const body = JSON.parse(init.body);
      patches.push(body);
      if (failNext) {
        failNext = false;
        return new Response(JSON.stringify({ error: "단원명 변경 실패 테스트" }), { status: 500 });
      }
      return new Response(JSON.stringify({
        ok: true,
        unitId: body.unitId,
        previousName: "다항식의 곱셈과 인수분해",
        name: body.name,
        changed: true,
        mariaChapterIds: [],
        cacheStatus: "redis",
      }));
    }
    return savedFetch(url, init);
  };
  try {
    await mount();
    await clickEl([...document.querySelectorAll("button")].find((b) => b.textContent === "기본 과정"));
    await clickEl([...document.querySelectorAll("button")].find((b) => b.textContent === "식과 계산"));
    await click("chapter-node-u1");
    await click("concept-select-1");

    assert.ok(q("chapter-rename-u1"));
    assert.equal(q("chapter-rename-s1:extra"), null, "기타(:extra) 단원은 이름 변경 버튼이 없다");

    await click("chapter-rename-u1");
    assert.equal(q("chapter-rename-input-u1").value, "다항식의 곱셈과 인수분해");
    assert.equal(q("chapter-rename-submit-u1").disabled, true, "변경 전에는 저장 비활성");

    await setVal(
      q("chapter-rename-input-u1"),
      "곱셈공식과 인수분해",
      dom.window.HTMLInputElement.prototype,
      "input"
    );
    assert.equal(q("chapter-rename-submit-u1").disabled, false);

    // 1차 실패: 인라인 에러 표시, 폼 유지
    await click("chapter-rename-submit-u1");
    assert.match(q("chapter-rename-error-u1").textContent, /단원명 변경 실패 테스트/);
    assert.ok(q("chapter-rename-form-u1"));

    // 2차 성공: 트리 라벨 + 선택 개념 헤더 + 토스트 반영
    await click("chapter-rename-submit-u1");
    assert.deepEqual(patches[1], { unitId: "u1", name: "곱셈공식과 인수분해" });
    assert.equal(q("chapter-rename-form-u1"), null);
    assert.match(q("chapter-node-u1").textContent, /곱셈공식과 인수분해/);
    assert.match(q("concept-examples-center").textContent, /곱셈공식과 인수분해/);
    assert.match(
      q("concept-examples-toast").textContent,
      /단원명을 '다항식의 곱셈과 인수분해' → '곱셈공식과 인수분해'\(으\)로 변경했습니다\./
    );
  } finally {
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("중복 개념 제거: 예제 있는 개념은 차단 안내, 예제 0개 개념은 확인 후 DELETE·목록/선택 해제·토스트", async () => {
  const savedFetch = globalThis.fetch;
  const deletes = [];
  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/concept" && init?.method === "DELETE") {
      const body = JSON.parse(init.body);
      deletes.push(body);
      return new Response(JSON.stringify({
        ok: true,
        conceptId: body.conceptId,
        legacyConceptId: 1,
        previousSourceId: 1,
        hiddenSourceId: -1,
        title: "개념1",
        affectedChapters: [{ track: "basic", unitId: "u1" }],
        cacheStatus: "redis",
      }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();

    // 개념 2는 exampleCount = 1 이므로 제거 확인 버튼이 없고 안내만 표시
    await click("concept-delete-2");
    assert.ok(q("concept-delete-panel-2"));
    assert.match(q("concept-delete-panel-2").textContent, /연결된 예제 문제가 1개/);
    assert.equal(q("concept-delete-submit-2"), null);
    await click("concept-delete-cancel-2");
    assert.equal(q("concept-delete-panel-2"), null);

    // 개념 1(exampleCount = 0) 선택 후 제거 진행
    await click("concept-select-1");
    await click("concept-delete-1");
    assert.ok(q("concept-delete-panel-1"));
    await setVal(
      q("concept-delete-reason-1"),
      "중복 등록",
      dom.window.HTMLInputElement.prototype,
      "input"
    );
    await click("concept-delete-submit-1");

    assert.deepEqual(deletes, [{ conceptId: 1, reason: "중복 등록" }]);
    assert.equal(q("concept-card-1"), null, "제거된 개념 카드가 목록에서 사라진다");
    assert.match(q("concept-examples-center").textContent, /왼쪽에서 개념을 선택하세요/, "선택된 개념이 제거되면 선택 해제된다");
    assert.match(q("concept-examples-toast").textContent, /개념 #1 "개념1"을\(를\) 제거했습니다\./);
  } finally {
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("개념 수정 모달 이미지 추가: 여러 이미지 업로드 → 버튼그룹 위 파일명 목록 표시 → 클릭 시 <img src=\"...\" width=920 > 삽입", async () => {
  const savedFetch = globalThis.fetch;
  const uploadedFiles = [];
  let seq = 0;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/concept?")) {
      return new Response(JSON.stringify({ conceptId: 1, legacyConceptId: 1, title: "개념1", statement: "<b>설명1</b>", unitId: "u1" }));
    }
    if (url === "/api/md-viewer/images" && init?.method === "POST") {
      seq += 1;
      const fd = init.body;
      const file = fd.get("file");
      uploadedFiles.push(file.name);
      return new Response(
        JSON.stringify({
          entry: {
            id: String(seq),
            key: `image-source/20261231/${file.name}`,
            url: `https://s3.qoolla.com/qoollastorage/image-source/20261231/${file.name}`,
            file_name: file.name,
            content_type: "image/png",
            size_bytes: 123,
            created_at: new Date().toISOString(),
          },
        }),
        { status: 201 }
      );
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-edit-1");
    assert.ok(q("concept-form-image-add"));
    assert.equal(q("concept-form-image-list"), null);

    // 모달 버튼그룹 바로 위에 업로더 → 클립보드 버튼 순서로 위치한다
    const uploader = q("concept-form-image-uploader");
    const clipboard = q("clipboard-buttons");
    assert.equal(uploader.nextElementSibling, clipboard);
    assert.ok(clipboard.nextElementSibling.querySelector('[data-testid="concept-form-submit"]'));

    const input = q("concept-form-image-input");
    const f1 = new globalThis.File(["img1"], "graph1.png", { type: "image/png" });
    const f2 = new globalThis.File(["img2"], "graph2.png", { type: "image/png" });
    Object.defineProperty(input, "files", { value: [f1, f2], configurable: true });
    await act(async () => {
      input.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
    await settle();

    assert.deepEqual(uploadedFiles, ["graph1.png", "graph2.png"]);
    assert.ok(q("concept-form-image-list"));
    assert.equal(q("concept-form-image-item-0").textContent, "graph1.png");
    assert.equal(q("concept-form-image-item-1").textContent, "graph2.png");

    // 파일명 클릭 시 본문에 정확한 <img src="..." width=920 > 삽입 및 저장 버튼 활성화
    await click("concept-form-image-item-0");
    assert.equal(
      q("concept-form-statement").value,
      '<b>설명1</b>\n<img src="https://s3.qoolla.com/qoollastorage/image-source/20261231/graph1.png" width=920 >'
    );
    assert.equal(q("concept-form-submit").disabled, false);

    // 두 번째 파일도 추가로 클릭 삽입 가능
    await click("concept-form-image-item-1");
    assert.match(
      q("concept-form-statement").value,
      /<img src="https:\/\/s3\.qoolla\.com\/qoollastorage\/image-source\/20261231\/graph2\.png" width=920 >/
    );
  } finally {
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("문제 편집 모달 이미지 추가: 여러 이미지 업로드 → 파일명 클릭 시 문제본문/해답풀이에 <img src=\"...\" width=920 > 삽입", async () => {
  const savedFetch = globalThis.fetch;
  const { default: UnitFormModal } = await import("@/components/concept-examples/UnitFormModal");
  let seq = 0;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/question-unit?")) {
      return new Response(
        JSON.stringify({
          rawStatement: "<div>문제</div>",
          rawNoteStatement: "<div>풀이</div>",
          rawChoiceStatement: "",
          answer: "1",
        })
      );
    }
    if (url === "/api/md-viewer/images" && init?.method === "POST") {
      seq += 1;
      const file = init.body.get("file");
      return new Response(
        JSON.stringify({
          entry: {
            id: String(seq),
            key: `image-source/20261231/${file.name}`,
            url: `https://s3.qoolla.com/qoollastorage/image-source/20261231/${file.name}`,
            file_name: file.name,
          },
        }),
        { status: 201 }
      );
    }
    return savedFetch(url, init);
  };
  try {
    document.body.innerHTML = "<div id='r'></div>";
    root = createRoot(document.getElementById("r"));
    await act(async () =>
      root.render(
        React.createElement(UnitFormModal, {
          problem: prob(100),
          conceptId: 2,
          onClose: () => {},
          onSaved: () => {},
        })
      )
    );
    await settle();

    // 모달 버튼그룹 바로 위에 업로더 → 클립보드 버튼 순서로 위치한다
    const uploader = q("unit-form-image-uploader");
    const clipboard = q("clipboard-buttons");
    assert.equal(uploader.nextElementSibling, clipboard);
    assert.ok(clipboard.nextElementSibling.querySelector('[data-testid="unit-form-submit"]'));

    const input = q("unit-form-image-input");
    const f1 = new globalThis.File(["p1"], "fig_prob.png", { type: "image/png" });
    const f2 = new globalThis.File(["s1"], "fig_sol.png", { type: "image/png" });
    Object.defineProperty(input, "files", { value: [f1, f2], configurable: true });
    await act(async () => {
      input.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });
    await settle();

    assert.equal(q("unit-form-image-item-0").textContent, "fig_prob.png");
    assert.equal(q("unit-form-image-item-1").textContent, "fig_sol.png");

    // 기본 대상(문제본문)에 삽입
    await click("unit-form-image-item-0");
    assert.equal(
      q("unit-form-statement").value,
      '<div>문제</div>\n<img src="https://s3.qoolla.com/qoollastorage/image-source/20261231/fig_prob.png" width=920 >'
    );

    // 해답/풀이 textarea에 포커스 후 두 번째 파일명 클릭 시 해답/풀이에 삽입
    const noteEl = q("unit-form-note");
    await act(async () => {
      noteEl.selectionStart = noteEl.value.length;
      noteEl.selectionEnd = noteEl.value.length;
      noteEl.focus();
    });
    await click("unit-form-image-item-1");
    assert.equal(
      q("unit-form-note").value,
      '<div>풀이</div><img src="https://s3.qoolla.com/qoollastorage/image-source/20261231/fig_sol.png" width=920 >'
    );
  } finally {
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("개념 수정 모달 클립보드 버튼: 위치·복사·피드백·접기/펼치기 동작", async () => {
  const savedFetch = globalThis.fetch;
  const savedClipboard = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  const copied = [];
  Object.defineProperty(globalThis.navigator, "clipboard", {
    value: { writeText: async (text) => { copied.push(text); } },
    configurable: true,
  });
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/concept?")) {
      return new Response(JSON.stringify({ conceptId: 1, legacyConceptId: 1, title: "개념1", statement: "<b>설명1</b>", unitId: "u1" }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-edit-1");

    const uploader = q("concept-form-image-uploader");
    const clipboard = q("clipboard-buttons");
    assert.ok(clipboard);
    assert.equal(uploader.nextElementSibling, clipboard);
    assert.ok(clipboard.nextElementSibling.querySelector('[data-testid="concept-form-submit"]'));

    // 전체 44개 버튼 렌더링 확인
    assert.equal(clipboard.querySelectorAll('[data-testid^="clipboard-btn-"]').length, 44);
    assert.equal(q("clipboard-copied"), null);

    // 0번 버튼 ("style holder div") 클릭 시 클립보드 복사 및 피드백 표시
    await click("clipboard-btn-0");
    assert.equal(copied[0], '<div style="">');
    assert.match(q("clipboard-copied").textContent, /style holder div/);

    // 7번 버튼 ("검은 빈칸 span") 클릭 시 정확한 HTML 복사 및 피드백 갱신
    await click("clipboard-btn-7");
    assert.equal(
      copied[1],
      "<span style='display: inline-block; border: 1px solid #000; padding: 2px 8px; min-width: 48px; text-align: center;'>(가)</span>"
    );
    assert.match(q("clipboard-copied").textContent, /검은 빈칸 span/);

    // 접기/펼치기 토글 동작
    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "true");
    await click("clipboard-toggle");
    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "false");
    assert.equal(q("clipboard-btn-0"), null);
    await click("clipboard-toggle");
    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "true");
    assert.ok(q("clipboard-btn-0"));
  } finally {
    if (savedClipboard) Object.defineProperty(globalThis.navigator, "clipboard", savedClipboard);
    else delete globalThis.navigator.clipboard;
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("문제 편집 모달 클립보드 버튼: 위치·복사·피드백·접기/펼치기 동작", async () => {
  const savedFetch = globalThis.fetch;
  const savedClipboard = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  const copied = [];
  Object.defineProperty(globalThis.navigator, "clipboard", {
    value: { writeText: async (text) => { copied.push(text); } },
    configurable: true,
  });
  const { default: UnitFormModal } = await import("@/components/concept-examples/UnitFormModal");
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/question-unit?")) {
      return new Response(
        JSON.stringify({
          rawStatement: "<div>문제</div>",
          rawNoteStatement: "<div>풀이</div>",
          rawChoiceStatement: "",
          answer: "1",
        })
      );
    }
    return savedFetch(url, init);
  };
  try {
    document.body.innerHTML = "<div id='r'></div>";
    root = createRoot(document.getElementById("r"));
    await act(async () =>
      root.render(
        React.createElement(UnitFormModal, {
          problem: prob(100),
          conceptId: 2,
          onClose: () => {},
          onSaved: () => {},
        })
      )
    );
    await settle();

    const uploader = q("unit-form-image-uploader");
    const clipboard = q("clipboard-buttons");
    assert.ok(clipboard);
    assert.equal(uploader.nextElementSibling, clipboard);
    assert.ok(clipboard.nextElementSibling.querySelector('[data-testid="unit-form-submit"]'));

    assert.equal(clipboard.querySelectorAll('[data-testid^="clipboard-btn-"]').length, 44);
    assert.equal(q("clipboard-copied"), null);

    await click("clipboard-btn-0");
    assert.equal(copied[0], '<div style="">');
    assert.match(q("clipboard-copied").textContent, /style holder div/);

    await click("clipboard-btn-7");
    assert.equal(
      copied[1],
      "<span style='display: inline-block; border: 1px solid #000; padding: 2px 8px; min-width: 48px; text-align: center;'>(가)</span>"
    );
    assert.match(q("clipboard-copied").textContent, /검은 빈칸 span/);

    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "true");
    await click("clipboard-toggle");
    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "false");
    assert.equal(q("clipboard-btn-0"), null);
    await click("clipboard-toggle");
    assert.equal(q("clipboard-toggle").getAttribute("aria-expanded"), "true");
    assert.ok(q("clipboard-btn-0"));
  } finally {
    if (savedClipboard) Object.defineProperty(globalThis.navigator, "clipboard", savedClipboard);
    else delete globalThis.navigator.clipboard;
    globalThis.fetch = savedFetch;
    await unmount();
  }
});

test("예제 카드 '단원 문제로' 원클릭 버튼: 현재 단원으로 즉시 전이하고 후보 목록을 갱신한다", async () => {
  await withUnitMocks(async (uposts, state) => {
    try {
      await open();
      exHandler = async () => ({ problems: [prob(100)] });
      await click("concept-select-2");
      const btn = q("center-problem-to-unit-100");
      assert.ok(btn);
      assert.equal(btn.textContent, "단원 문제로");

      state.body = unitOk({
        problemId: 100,
        externalId: "E100",
        fromConceptId: 2,
        fromConceptExampleCount: 0,
        toUnitId: "u1",
        toUnitName: "단원1",
        toSubjectName: "중1",
        edgeAction: "moved",
      });
      exHandler = async () => ({ problems: [] });
      await click("center-problem-to-unit-100");

      assert.deepEqual(uposts.at(-1), {
        url: "/api/math-ontology/problem-concept-unit-transfer",
        body: { problemId: 100, fromConceptId: 2, toUnitId: "u1" },
      });
      assert.equal(q("center-problem-card-100"), null);
      assert.match(q("concept-examples-toast").textContent, /문제 #E100를 중1 단원1 단원 문제로 옮겼습니다\./);
    } finally {
      await unmount();
    }
  });
});

test("예제 카드 '단원 문제로' 원클릭 버튼: 실패 시 오류 토스트를 띄우고 카드를 유지한다", async () => {
  await withUnitMocks(async (_uposts, state) => {
    await open();
    exHandler = async () => ({ problems: [prob(100)] });
    await click("concept-select-2");
    state.status = 404;
    await click("center-problem-to-unit-100");

    assert.ok(q("center-problem-card-100"));
    assert.equal(q("concept-examples-toast").textContent, "단원 전이 실패!");
    await unmount();
  });
});

test("예제 문제 카드·KG 후보 문제: 수정 버튼(원격 UnitFormModal, PUT에 conceptId), legacy 없음 disabled", async () => {
  const savedFetch = globalThis.fetch;
  const prevEx = exHandler;
  const withLegacy = (id, legacy) => ({ ...prob(id), legacyQuestionUnitId: legacy });
  exHandler = async () => ({ problems: [withLegacy(100, 5), withLegacy(103, null)] });
  const unitGets = [];
  const unitPuts = [];
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/chapter-questions")) {
      calls.push(url);
      return new Response(JSON.stringify({ problems: [withLegacy(101, 7), withLegacy(102, null), { ...withLegacy(-5, null), relationKind: "imported" }] }));
    }
    if (url.startsWith("/api/math-ontology/question-unit")) {
      if (init?.method === "PUT") {
        unitPuts.push(JSON.parse(init.body));
        return new Response(JSON.stringify({ ok: true, kgSync: { updated: true }, cacheRefreshed: true, problem: { problemHtml: "", solutionHtml: "", answerHtml: "" } }));
      }
      unitGets.push(url);
      return new Response(JSON.stringify({ rawStatement: "RS", rawNoteStatement: "", rawChoiceStatement: "", answer: "" }));
    }
    return savedFetch(url, init);
  };
  await open();
  await click("concept-select-2");
  assert.equal(q("center-problem-edit-100").textContent, "수정");
  assert.equal(q("center-problem-edit-103").disabled, true);
  assert.equal(q("candidate-edit-101").textContent, "수정");
  assert.equal(q("candidate-edit-102").disabled, true);
  assert.equal(q("candidate-edit--5"), null);
  assert.ok(!document.body.textContent.includes("수정 요청"));

  await click("center-problem-edit-100");
  assert.ok(q("unit-form-modal"));
  assert.deepEqual(unitGets, ["/api/math-ontology/question-unit?problemId=100"]);
  const before = n("/api/graph/concept-problems");
  await click("unit-form-submit");
  assert.equal(unitPuts[0].problemId, 100);
  assert.equal(unitPuts[0].conceptId, 2);
  assert.equal(q("unit-form-modal"), null);
  assert.match(q("concept-examples-toast").textContent, /문제 #E100를 저장했습니다\./);
  assert.ok(n("/api/graph/concept-problems") > before);

  await click("candidate-edit-101");
  assert.ok(q("unit-form-modal"));
  assert.equal(unitGets[1], "/api/math-ontology/question-unit?problemId=101");
  await click("unit-form-cancel");
  assert.equal(q("unit-form-modal"), null);

  await unmount();
  globalThis.fetch = savedFetch;
  exHandler = prevEx;
});

// ---- '새로 등록' (UnitFormModal / ConceptFormModal) ----
const REG_TREE = { tracks: [{ id: "basic", name: "기본 과정", subtitle: "", subjects: [
  { id: "s1", name: "수와 연산", order: 1, chapters: [
    { id: "c1", unitId: "u1", trackId: "basic", name: "단원1", order: 1, conceptCount: 0, chapterProblemCount: 0 },
    { id: "cx", unitId: "u1:extra", trackId: "basic", name: "묶음", order: 2, conceptCount: 0, chapterProblemCount: 0 },
    { id: "ce", unitId: "u9", trackId: "basic", name: "엑스트라", order: 3, isExtra: true, conceptCount: 0, chapterProblemCount: 0 },
  ] },
  { id: "s2", name: "문자", order: 2, chapters: [{ id: "c2", unitId: "u2", trackId: "basic", name: "단원2", order: 1, conceptCount: 0, chapterProblemCount: 0 }] },
] }] };
const setSel = async (id, v) => act(async () => {
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(q(id), v);
  q(id).dispatchEvent(new dom.window.Event("change", { bubbles: true }));
});
const setField = async (id, v) => {
  const el = q(id);
  const proto = el.tagName === "TEXTAREA" ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
};

test("UnitFormModal 새로 등록: 단원 선택 → POST, 원본 값 복원, notice, onRegistered; local 모드에는 버튼 없음", async () => {
  const savedFetch = globalThis.fetch;
  const { default: UnitFormModal } = await import("@/components/concept-examples/UnitFormModal");
  const posts = [];
  const puts = [];
  let treeCalls = 0;
  let postStatus = 400;
  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/tree") { treeCalls++; return new Response(JSON.stringify(REG_TREE)); }
    if (url.startsWith("/api/math-ontology/question-unit") && !init?.method) {
      return new Response(JSON.stringify({ problemId: 101, legacyQuestionUnitId: 7, rawStatement: "원문", rawNoteStatement: "풀이", rawChoiceStatement: "①", answer: "3" }));
    }
    if (url === "/api/math-ontology/question-unit" && init.method === "PUT") { puts.push(1); return new Response(JSON.stringify({ ok: true, problem: {}, kgSync: {} })); }
    if (url === "/api/math-ontology/question-unit" && init.method === "POST") {
      posts.push(JSON.parse(init.body));
      return postStatus === 200
        ? new Response(JSON.stringify({ ok: true, problemId: 900, legacyQuestionUnitId: 8, unitId: "u1", kgSync: { updated: true }, cacheRefreshed: true, problem: {} }))
        : new Response(JSON.stringify({ error: "X" }), { status: 400 });
    }
    return savedFetch(url, init);
  };
  const registered = [];
  document.body.innerHTML = "<div id='r'></div>";
  const r = createRoot(document.getElementById("r"));
  await act(async () => r.render(React.createElement(UnitFormModal, {
    problem: prob(101), conceptId: 1, onClose: () => {}, onSaved: () => {}, onRegistered: (v) => registered.push(v),
  })));
  await settle();
  assert.equal(q("unit-form-register-toggle").textContent, "새로 등록");
  assert.equal(q("unit-form-track"), null);
  await click("unit-form-register-toggle");
  assert.equal(treeCalls, 1);
  assert.equal(q("unit-form-submit").textContent, "등록");
  assert.equal(q("unit-form-subject").disabled, true);
  assert.equal(q("unit-form-unit").disabled, true);
  assert.equal(q("unit-form-submit").disabled, true);
  await setSel("unit-form-track", "basic");
  await setSel("unit-form-subject", "s1");
  assert.deepEqual([...q("unit-form-unit").options].map((o) => o.value).filter(Boolean), ["u1"]);
  await setSel("unit-form-unit", "u1");
  await setSel("unit-form-track", "basic");
  assert.equal(q("unit-form-subject").value, "");
  assert.equal(q("unit-form-unit").value, "");
  await setSel("unit-form-subject", "s1");
  await setSel("unit-form-unit", "u1");
  await setField("unit-form-statement", "나눈 본문");
  await click("unit-form-submit");
  assert.equal(posts.length, 1);
  assert.equal(puts.length, 0);
  assert.deepEqual(posts[0], { unitId: "u1", rawStatement: "나눈 본문", rawNoteStatement: "풀이", rawChoiceStatement: "①", answer: "3", fromLegacyQuestionUnitId: 7 });
  assert.equal(q("unit-form-error").textContent, "X");
  assert.equal(q("unit-form-submit").textContent, "등록");
  assert.equal(q("unit-form-statement").value, "나눈 본문");
  postStatus = 200;
  await click("unit-form-submit");
  assert.match(q("unit-form-notice").textContent, /새 문제 #900/);
  assert.equal(q("unit-form-submit").textContent, "확인");
  assert.equal(q("unit-form-statement").value, "원문");
  assert.equal(registered.length, 1);
  await click("unit-form-register-toggle");
  await click("unit-form-register-toggle");
  assert.equal(q("unit-form-track"), null);
  assert.equal(q("unit-form-submit").textContent, "확인");
  await click("unit-form-submit");
  assert.equal(puts.length, 1);
  await act(async () => r.unmount());

  const r2 = createRoot(document.getElementById("r"));
  await act(async () => r2.render(React.createElement(UnitFormModal, {
    problem: prob(102), conceptId: null, onClose: () => {}, onSaved: () => {}, local: { onApply: () => {} },
  })));
  await settle();
  assert.equal(q("unit-form-register-toggle"), null);
  await act(async () => r2.unmount());
  globalThis.fetch = savedFetch;
});

test("ConceptFormModal 새로 등록: 세 select 미리 채움, 등록 POST, 원본 복원, 등록 모드에는 버튼 없음", async () => {
  const savedFetch = globalThis.fetch;
  const { default: ConceptFormModal } = await import("@/components/ConceptFormModal");
  const calls = [];
  let kgError = "끊김";
  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/tree") return new Response(JSON.stringify(REG_TREE));
    if (url.startsWith("/api/math-ontology/concept?")) {
      return new Response(JSON.stringify({ conceptId: 1, legacyConceptId: 1, title: "개념1", statement: "<b>설명1</b>", unitId: "u2" }));
    }
    if (url === "/api/math-ontology/concept") {
      calls.push([init.method, JSON.parse(init.body)]);
      return new Response(JSON.stringify({ ok: true, conceptId: 55, legacyConceptId: 5, unitId: "u2", previousUnitId: null, kgError, cacheStatus: "redis", concept: null }));
    }
    return savedFetch(url, init);
  };
  const registered = [];
  document.body.innerHTML = "<div id='r'></div>";
  const r = createRoot(document.getElementById("r"));
  await act(async () => r.render(React.createElement(ConceptFormModal, {
    conceptId: 1, onClose: () => {}, onSaved: () => {}, onRegistered: (v, t) => registered.push([v, t]),
  })));
  await settle();
  assert.equal(q("concept-form-track").value, "basic");
  assert.equal(q("concept-form-subject").value, "s2");
  assert.equal(q("concept-form-unit").value, "u2");
  assert.equal(q("concept-form-submit").textContent, "저장");
  await click("concept-form-register-toggle");
  assert.equal(q("concept-form-submit").textContent, "등록");
  assert.equal(q("concept-form-submit").disabled, false);
  await click("concept-form-submit");
  assert.deepEqual(calls, [["POST", { title: "개념1", statement: "<b>설명1</b>", unitId: "u2" }]]);
  assert.match(q("concept-form-error").textContent, /KG 반영에 실패/);
  assert.equal(q("concept-form-submit").textContent, "등록");
  kgError = null;
  await setField("concept-form-title", "나눈 개념");
  await click("concept-form-submit");
  assert.match(q("concept-form-notice").textContent, /새 개념 #55를 등록했습니다/);
  assert.equal(q("concept-form-submit").textContent, "저장");
  assert.equal(q("concept-form-title").value, "개념1");
  assert.equal(registered.length, 1);
  assert.equal(registered[0][1], "나눈 개념");
  assert.ok(calls.every(([m]) => m === "POST"));
  await act(async () => r.unmount());

  const r2 = createRoot(document.getElementById("r"));
  await act(async () => r2.render(React.createElement(ConceptFormModal, { onClose: () => {}, onSaved: () => {} })));
  await settle();
  assert.equal(q("concept-form-register-toggle"), null);
  assert.ok(q("concept-form-subject"));
  await act(async () => r2.unmount());
  globalThis.fetch = savedFetch;
});

test("호출처 ConceptExamplesPage: 개념 새로 등록 토스트·목록 재조회·모달 유지", async () => {
  const savedFetch = globalThis.fetch;
  const savedConcepts = concepts;
  concepts = [concept(1)];
  let conceptPosts = 0;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/concept?")) {
      return new Response(JSON.stringify({ conceptId: 1, legacyConceptId: 1, title: "개념1", statement: "<b>설명1</b>", unitId: "u1" }));
    }
    if (url === "/api/math-ontology/concept" && init.method === "POST") {
      conceptPosts++;
      return new Response(JSON.stringify({ ok: true, conceptId: 77, legacyConceptId: 77, unitId: "u1", previousUnitId: null, kgError: null, cacheStatus: "memory", concept: concept(77) }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-edit-1");
    const before = n("/api/math-ontology/chapter-concepts");
    await click("concept-form-register-toggle");
    await click("concept-form-submit");
    assert.equal(conceptPosts, 1);
    assert.match(q("concept-examples-toast").textContent, /새로 등록했습니다/);
    assert.ok(q("concept-form-modal"));
    assert.ok(n("/api/math-ontology/chapter-concepts") > before);
  } finally {
    globalThis.fetch = savedFetch;
    concepts = savedConcepts;
    await unmount();
  }
});

test("호출처 ConceptExamplesPage: 문제 새로 등록 토스트(성공/kgSync 오류)·모달 유지", async () => {
  const savedFetch = globalThis.fetch;
  const prevEx = exHandler;
  exHandler = async () => ({ problems: [{ ...prob(100), legacyQuestionUnitId: 5 }] });
  let kgErr = null;
  globalThis.fetch = async (url, init) => {
    if (url === "/api/math-ontology/question-unit" && init?.method === "POST") {
      return new Response(JSON.stringify({ ok: true, problemId: 950, legacyQuestionUnitId: 9, unitId: "u1", kgSync: kgErr ? { updated: false, error: kgErr } : { updated: true }, cacheRefreshed: true, problem: {} }));
    }
    if (url.startsWith("/api/math-ontology/question-unit")) {
      return new Response(JSON.stringify({ rawStatement: "RS", rawNoteStatement: "", rawChoiceStatement: "", answer: "" }));
    }
    return savedFetch(url, init);
  };
  try {
    await open();
    await click("concept-select-2");
    await click("center-problem-edit-100");
    await click("unit-form-register-toggle");
    await setSel("unit-form-track", "basic");
    await setSel("unit-form-subject", "s1");
    await setSel("unit-form-unit", "u1");
    await click("unit-form-submit");
    assert.match(q("concept-examples-toast").textContent, /새 문제 #950를 등록했습니다\./);
    assert.ok(q("unit-form-modal"));
    kgErr = "KGX";
    await click("unit-form-register-toggle");
    await setSel("unit-form-track", "basic");
    await setSel("unit-form-subject", "s1");
    await setSel("unit-form-unit", "u1");
    await click("unit-form-submit");
    assert.match(q("concept-examples-toast").textContent, /원본은 저장했지만 KG 반영에 실패했습니다: KGX/);
    assert.ok(q("unit-form-modal"));
  } finally {
    globalThis.fetch = savedFetch;
    exHandler = prevEx;
    await unmount();
  }
});
