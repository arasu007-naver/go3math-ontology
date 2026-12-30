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
const { ProblemConceptTransferPanel } = await import("@/components/math-ontology/ProblemConceptTransferPanel");

// 모듈 단위 트리 캐시 때문에 high 과정이 없는 트리는 별도 파일(프로세스)에서 검증한다.
const TREE = { tracks: [{ id: "basic", name: "기본 과정", subtitle: "", subjects: [
  { id: "s1", name: "수와 연산", order: 1, chapters: [{ id: "c1", unitId: "u1", trackId: "basic", name: "단원1", order: 1, conceptCount: 1 }] },
] }] };
let calls = [];
globalThis.fetch = async (url) => {
  calls.push(String(url));
  const json = (b) => new Response(JSON.stringify(b), { status: 200 });
  if (String(url).startsWith("/api/math-ontology/tree")) return json(TREE);
  if (String(url).startsWith("/api/math-ontology/chapter-concepts")) {
    return json({ concepts: [{ id: 1, sourceId: 1, title: "개념1", statementHtml: "", statementPreview: "", conceptType: "x", schoolType: "x", exampleCount: 0, unitId: "u1" }] });
  }
  return json({});
};

test("high 과정이 없으면 첫 과정이 선택되고 그 단원 개념이 표시된다", async () => {
  document.body.innerHTML = "<div id='r'></div>";
  const root = createRoot(document.getElementById("r"));
  await act(async () => root.render(React.createElement(ProblemConceptTransferPanel, {
    problemId: 100, externalId: "E100", fromConceptId: 2, onCancel() {}, onTransferred() {},
  })));
  await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  const q = (id) => document.querySelector(`[data-testid="${id}"]`);
  assert.equal(q("transfer-browse-track-100").value, "basic");
  assert.equal(q("transfer-browse-subject-100").value, "s1");
  assert.ok(calls.some((u) => u.startsWith("/api/math-ontology/chapter-concepts") && u.includes("unitId=u1") && u.includes("track=basic")));
  assert.ok(document.querySelector('[data-testid^="transfer-target-concept-"]'));
  await act(async () => root.unmount());
});
