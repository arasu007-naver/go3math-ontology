// 실행: npm run test:concept-cross
import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/utilities" });
for (const k of ["window", "document", "navigator", "HTMLElement", "Node", "MouseEvent", "Event"]) {
  Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { default: Panel } = await import("@/components/ConceptCrossPanel");

const review = (src, dst, extra = {}) => ({
  src, dst, srcTitle: `개념${src}`, dstTitle: `개념${dst}`, srcUnit: "L4-HCM2-01", dstUnit: "L4-HCAL1-01",
  srcPath: "고등 > 공통 수학2 > 직선의 방정식", dstPath: "고등 > 미적분Ⅰ > 함수의 극한", gemini: true, claude: true, ...extra,
});
const UNITS = [1, 2, 3].map((n) => ({ unitId: `L4-HCAL1-0${n}`, path: `고등 > 미적분Ⅰ > 단원${n}`, concepts: 3 }));

let calls, server, decide, run, detail, confirms, root, list;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
globalThis.fetch = async (url, init = {}) => {
  const method = init.method ?? "GET";
  const body = init.body && JSON.parse(init.body);
  calls.push([method, url, body]);
  if (url === "/api/concept-cross") return method === "GET" ? json({ units: UNITS }) : run(body);
  if (url === "/api/concept-cross/reviews") return method === "GET" ? list() : settle(method, body);
  if (url.startsWith("/api/graph/node-detail")) return detail(url);
  throw new Error(`예상에 없는 요청: ${method} ${url}`);
};
dom.window.confirm = (text) => (confirms.push(text), true);

// 결정이 저장되면 서버의 대기 목록에서 빠진다
const settle = async (method, body) => {
  const res = await decide(method, body);
  if (res.ok && method === "POST") server = { ...server, reviews: server.reviews.filter((v) => v.src !== body.src || v.dst !== body.dst) };
  return res;
};

const row = (key) => document.querySelector(`[data-cross-row="${key}"]`);
const button = (text, scope = document) => [...scope.querySelectorAll("button")].find((b) => b.textContent === text);
const wait = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const click = async (el) => { await act(async () => { el.focus(); el.click(); }); await wait(); };
const sent = (method, url) => calls.filter((c) => c[0] === method && c[1] === url).map((c) => c[2]);
const choose = (value) => act(async () => {
  const select = document.querySelector("select");
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(select, value);
  select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
});

beforeEach(async () => {
  calls = [];
  confirms = [];
  server = { reviews: [review(1, 9), review(2, 9, { claude: false }), review(3, 8)], hidden: 1 };
  decide = (method, b) => json({ status: method === "DELETE" ? "undone" : b.approve ? "approved" : "rejected" });
  run = (b) => json({ unitId: b.unitId, pending: 2, undecided: 0 });
  list = () => json(server);
  detail = () => json({ concept: { statementHtml: "<i>본문</i>", statement: "본문" } });
  document.body.innerHTML = "<main></main>";
  root = createRoot(document.querySelector("main"));
  await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(Panel))));
  await wait();
});
afterEach(() => act(async () => root.unmount()));

test("모든 줄에 먼저와 나중을 적고, 버튼 이름에 두 개념이 들어간다", () => {
  assert.match(document.body.textContent, /승인 대기 3 \(다른 후보로 이어져 가림 1\)/);
  assert.match(row("2>9").textContent, /먼저 · 개념2 \(공통 수학2 > 직선의 방정식\)→ 나중 · 개념9Gemini 선수 · Claude 아님/);
  assert.equal(button("승인", row("2>9")).getAttribute("aria-label"), "승인: 먼저 개념2, 나중 개념9");
  assert.equal(button("내용 보기", row("2>9")).getAttribute("aria-label"), "내용 보기: 개념2");
});

test("승인하면 서버 목록에서 빠져도 제자리에 남고, 포커스는 같은 줄의 되돌리기로 간다. 되돌리면 다시 대기", async () => {
  server = { reviews: [review(2, 9, { claude: false }), review(3, 8)], hidden: 1 };
  await click(button("승인", row("1>9")));
  assert.deepEqual(sent("POST", "/api/concept-cross/reviews"), [{ src: 1, dst: 9, approve: true }]);
  assert.deepEqual([...document.querySelectorAll("[data-cross-row]")].map((e) => e.dataset.crossRow), ["1>9", "2>9", "3>8"]);
  assert.match(row("1>9").textContent, /승인함/);
  assert.equal(document.activeElement, button("되돌리기", row("1>9")));
  assert.match(document.body.textContent, /승인 대기 2/);

  await click(button("되돌리기", row("1>9")));
  assert.equal(sent("DELETE", "/api/concept-cross/reviews").length, 0, "두 번 누른 클릭이 되돌리기에 닿아도 무시한다");
  await wait(550);
  server.reviews.unshift(review(1, 9));
  await click(button("되돌리기", row("1>9")));
  assert.deepEqual(sent("DELETE", "/api/concept-cross/reviews"), [{ src: 1, dst: 9 }]);
  assert.equal(document.activeElement, button("승인", row("1>9")));
});

test("저장하는 동안 그 줄만 막고 두 번 보내지 않는다", async () => {
  let finish;
  decide = (_m, b) => (b.src === 1 ? new Promise((r) => { finish = () => r(json({ status: "approved" })); }) : json({ status: "rejected" }));
  const approve = button("승인", row("1>9"));
  await act(async () => { approve.focus(); approve.click(); approve.click(); });
  await click(button("거절", row("1>9")));
  assert.equal(sent("POST", "/api/concept-cross/reviews").length, 1);
  assert.equal(approve.getAttribute("aria-disabled"), "true");
  assert.equal(button("승인", row("2>9")).getAttribute("aria-disabled"), "false");
  await click(button("거절", row("2>9")));
  assert.match(row("2>9").textContent, /거절함/);
  finish();
  await wait();
  assert.match(row("1>9").textContent, /승인함/);
});

test("거절해서 새로 보이는 줄을 합친다", async () => {
  server = { reviews: [review(4, 9), review(1, 9), review(3, 8)], hidden: 0 };
  await click(button("거절", row("2>9")));
  assert.deepEqual([...document.querySelectorAll("[data-cross-row]")].map((e) => e.dataset.crossRow), ["1>9", "2>9", "4>9", "3>8"]);
});

test("결정보다 먼저 보낸 목록 요청이 늦게 와도 결정을 덮지 않는다", async () => {
  const waiting = [];
  list = () => { const old = json(server); return new Promise((r) => waiting.push(() => r(old))); };
  await click(button("거절", row("3>8"))); // 1>9 가 아직 대기인 목록을 요청해 둔다
  await click(button("승인", row("1>9")));
  assert.equal(waiting.length, 2);
  waiting[0]();
  await wait();
  assert.match(row("1>9").textContent, /승인함/);
  waiting[1]();
  await wait();
  assert.match(row("1>9").textContent, /승인함/);
});

test("다른 곳에서 되돌린 쌍은 새 목록을 받으면 대기로, 되돌릴 결정이 없으면 빠진 줄로 바뀐다", async () => {
  await click(button("승인", row("1>9")));
  server.reviews.push(review(1, 9));
  await click(button("거절", row("2>9")));
  assert.ok(button("승인", row("1>9")));
  await wait(550);

  decide = () => json({ status: "not_found", error: "되돌릴 결정이 없습니다." }, 404);
  await click(button("되돌리기", row("2>9")));
  assert.doesNotMatch(row("2>9").textContent, /승인함|거절함/);
  assert.match(row("2>9").textContent, /대기 목록에서 빠진 쌍입니다.*되돌릴 결정이 없습니다\./);
  assert.equal(document.activeElement, button("승인", row("2>9")));
  const before = sent("POST", "/api/concept-cross/reviews").length;
  await click(button("승인", row("2>9")));
  assert.equal(sent("POST", "/api/concept-cross/reviews").length, before, "두 번 누른 클릭이 새 버튼에 닿아도 무시한다");
});

test("순환·중복은 그 줄에 까닭을 보이고 다시 정할 수 있다", async () => {
  decide = () => json({ status: "cycle", error: "순환이 생겨 저장하지 않았습니다." }, 409);
  await click(button("승인", row("1>9")));
  assert.match(row("1>9").querySelector("[role=alert]").textContent, /순환이 생겨 저장하지 않았습니다\./);
  assert.equal(document.activeElement, button("승인", row("1>9")));
  decide = () => json({ status: "rejected" });
  await click(button("거절", row("1>9")));
  assert.match(row("1>9").textContent, /거절함/);
  assert.equal(row("1>9").querySelector("[role=alert]"), null);
});

test("본문은 펼칠 때 한 번만 받고, 실패하면 다시 시도한다", async () => {
  const url = "/api/graph/node-detail?id=concept:9";
  detail = () => json({ error: "서버 오류" }, 500);
  await click(button("내용 보기", document.querySelector("section")));
  assert.match(document.body.textContent, /본문을 불러오지 못했습니다\. 서버 오류/);
  detail = () => json({ concept: { statementHtml: "<i>본문9</i>" } });
  await click(button("다시 시도"));
  assert.equal(document.querySelector("section i").textContent, "본문9");
  await click(button("내용 접기"));
  assert.equal(document.querySelector("section i"), null);
  await click(button("내용 보기", document.querySelector("section")));
  assert.equal(document.querySelector("section i").textContent, "본문9");
  assert.equal(sent("GET", url).length, 2);
});

test("실행: 확인받고 단원을 하나씩 돌며, 실패한 단원이 있어도 이어 가고 미정을 알린다", async () => {
  await click(button("거절", row("1>9")));
  server = { reviews: [review(2, 9), review(3, 8)], hidden: 0 };
  run = (b) => (b.unitId.endsWith("1") ? json({ error: "모델 오류" }) : json({ unitId: b.unitId, pending: 2, review: 1, jevNone: 0, undecided: b.unitId.endsWith("2") ? 3 : 0 }));
  await choose("L4-HCAL1");
  await click(button("단원 간 개념 연결"));
  await wait(20);
  assert.deepEqual(confirms, ["유료 모델을 부릅니다. 단원 3개, 단원당 약 0.6달러(시험 기준)입니다. 실행할까요?"]);
  assert.deepEqual(sent("POST", "/api/concept-cross").map((b) => b.unitId), UNITS.map((u) => u.unitId));
  assert.match(document.body.textContent, /3\/3 단원 — 승인 대기 4, 미정 3 · 실패 1단원 · 완료/);
  assert.match(document.body.textContent, /미적분Ⅰ > 단원1: 모델 오류/);
  assert.match(document.body.textContent, /미적분Ⅰ > 단원2: 미정 3/);
  assert.equal(row("1>9"), null, "다시 실행하면 정한 줄을 치운다");
});

test("실행: 실패한 단원 뒤에도 승인 대기 목록을 다시 받는다", async () => {
  run = () => json({ error: "모델 오류" });
  await choose("L4-HCAL1-01");
  const before = sent("GET", "/api/concept-cross/reviews").length;
  await click(button("단원 간 개념 연결"));
  assert.equal(sent("GET", "/api/concept-cross/reviews").length, before + 1);
});

const broken = () => new Response(new ReadableStream({
  start: (c) => c.enqueue(new TextEncoder().encode("  ")),
  pull: (c) => c.error(new TypeError("network error")),
}));
for (const [name, answer] of [
  ["접속 실패", () => { throw new TypeError("Failed to fetch"); }],
  ["본문 도중 끊김", broken],
  ["JSON 없이 끝난 본문", () => new Response("   ")],
  ["504", () => new Response("<html>", { status: 504 })],
]) {
  test(`실행: 결과를 알 수 없으면(${name}) 멈추고, 서버에서 실행 중일 수 있다고 알린다`, async () => {
    run = answer;
    await choose("L4-HCAL1");
    const before = sent("GET", "/api/concept-cross/reviews").length;
    await click(button("단원 간 개념 연결"));
    await wait(20);
    assert.equal(sent("POST", "/api/concept-cross").length, 1);
    assert.match(document.body.textContent, /미적분Ⅰ > 단원1: .*서버에서 아직 실행 중일 수 있으니.*목록을 확인/);
    assert.doesNotMatch(document.body.textContent, /실패 1단원|완료/);
    assert.equal(sent("GET", "/api/concept-cross/reviews").length, before + 1);
  });
}

test("실행: JEV 가 한 쌍도 답하지 않으면 멈추고 까닭을 알린다", async () => {
  run = (b) => json({ unitId: b.unitId, pending: 1, review: 0, jevNone: 0, undecided: 3 });
  await choose("L4-HCAL1");
  await click(button("단원 간 개념 연결"));
  await wait(20);
  assert.equal(sent("POST", "/api/concept-cross").length, 1);
  assert.match(document.body.textContent, /미적분Ⅰ > 단원1: JEV 가 한 쌍도 답하지 않아 멈췄습니다/);
});

test("실행: 모델 키가 없으면 멈추고 까닭을 알린다", async () => {
  run = () => json({ error: "환경 변수가 없습니다: GEMINI_API_KEY", reason: "missing_key" }, 503);
  await choose("L4-HCAL1");
  await click(button("단원 간 개념 연결"));
  await wait(20);
  assert.equal(sent("POST", "/api/concept-cross").length, 1);
  assert.match(document.body.textContent, /모델 키가 없어 멈췄습니다\. 환경 변수가 없습니다: GEMINI_API_KEY/);
});

test("실행: 화면을 떠나면 하던 단원만 끝내고 더 부르지 않는다", async () => {
  await choose("L4-HCAL1");
  let finish;
  run = () => new Promise((r) => { finish = () => r(json({ unitId: "L4-HCAL1-01", pending: 1, undecided: 0 })); });
  await click(button("단원 간 개념 연결"));
  await act(async () => root.unmount());
  finish();
  await wait(20);
  assert.equal(sent("POST", "/api/concept-cross").length, 1);
});

test("실행: 취소하면 부르지 않고, 중지하면 하던 단원까지만 한다", async () => {
  await choose("L4-HCAL1");
  dom.window.confirm = () => false;
  await click(button("단원 간 개념 연결"));
  assert.equal(sent("POST", "/api/concept-cross").length, 0);
  dom.window.confirm = (text) => (confirms.push(text), true);
  let finish;
  run = () => new Promise((r) => { finish = () => r(json({ unitId: "L4-HCAL1-01", pending: 1, undecided: 0 })); });
  await click(button("단원 간 개념 연결"));
  assert.match(document.body.textContent, /0\/3 단원 · 미적분Ⅰ > 단원1/);
  await click(button("중지"));
  finish();
  await wait();
  assert.equal(sent("POST", "/api/concept-cross").length, 1);
  assert.match(document.body.textContent, /1\/3 단원 — 승인 대기 1 · 중지됨/);
});
