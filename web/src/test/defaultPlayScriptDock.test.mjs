// 실행: npm run test:play-script-dock
import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/chapter-questions",
});
for (const k of [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "Node",
  "MouseEvent",
  "KeyboardEvent",
  "WheelEvent",
  "CustomEvent",
  "Event",
]) {
  Object.defineProperty(globalThis, k, {
    value: dom.window[k],
    configurable: true,
    writable: true,
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { default: DefaultPlayScriptDock } = await import(
  "@/components/math-ontology/DefaultPlayScriptDock"
);

const SAMPLE_SCRIPT = {
  questionUnitId: 9991,
  chunkCount: 5,
  chunks: [
    "<div>[출제의도] 등비수열의 수렴 조건을 이해한다. <br/>",
    '<div style="text-align:center"><img src="https://example.com/graph.png" style="width:480px" /></div>',
    "수열 `{a_n}`이 수렴하려면 조건을 정리해야 한다. <br/>",
    "`{(x^2-4x+5>0),(x^2-4x-5<=0):}`<br/>`-1<=x<=5`<br/>",
    "따라서 모든 정수 `x`의 개수는 `7`이다. </div>",
  ],
  source: "claude_batch",
  model: "claude-sonnet",
  jevIntroSplit: null,
  jevBreathRhythm: null,
  updatedAt: null,
};

let root;
let closedCount;

const mountDock = async (props = {}) => {
  await act(async () => {
    root.render(
      React.createElement(DefaultPlayScriptDock, {
        questionUnitId: 9991,
        title: "#1 단계별 풀이",
        initialScript: SAMPLE_SCRIPT,
        onClose: () => {
          closedCount += 1;
        },
        ...props,
      })
    );
  });
};

beforeEach(() => {
  closedCount = 0;
  document.body.innerHTML =
    '<header data-app-navbar="true">Navbar</header><div id="mount"></div>';
  const header = document.querySelector("header");
  header.getBoundingClientRect = () => ({
    top: 0,
    left: 0,
    right: 1280,
    bottom: 68,
    width: 1280,
    height: 68,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  root = createRoot(document.querySelector("#mount"));
});

afterEach(async () => {
  await act(async () => root.unmount());
});

test("Dock top은 navbar 아래에 위치하고, 전체 화면 높이(h-screen)가 아닌 가변 높이로 렌더링된다", async () => {
  await mountDock();
  const aside = document.querySelector('[data-testid="default-play-script-dock"]');
  assert.ok(aside, "Dock이 document.body 포털로 마운트되어야 한다");
  assert.equal(aside.style.top, "68px");
  assert.equal(aside.style.maxHeight, "calc(100vh - 68px - 12px)");
  assert.doesNotMatch(aside.className, /\bh-screen\b/);
  assert.match(aside.className, /\bsm:w-1\/3\b/);
});

test("topOffset prop을 전달하면 해당 오프셋을 직접 사용한다", async () => {
  await mountDock({ topOffset: 92 });
  const aside = document.querySelector('[data-testid="default-play-script-dock"]');
  assert.equal(aside.style.top, "92px");
  assert.equal(aside.style.maxHeight, "calc(100vh - 92px - 12px)");
});

test("3청크 창만 렌더링하며 각 청크 블록에는 인덱스/역할 레이블 없이 내용만 compact하게 표시된다", async () => {
  await mountDock();
  const slotsContainer = document.querySelector(
    '[data-testid="play-script-slots-container"]'
  );
  // 초기 index 0 -> [0(current), 1(next)] 2개만 렌더링
  assert.deepEqual(
    [...slotsContainer.querySelectorAll('[data-testid^="play-script-chunk-"]')].map(
      (el) => [el.dataset.testid, el.dataset.slotRole, el.dataset.chunkKind, el.dataset.clamped]
    ),
    [
      ["play-script-chunk-0", "current", "text", "true"],
      ["play-script-chunk-1", "next", "image", "false"],
    ]
  );

  // 청크 블록 내부에 '현재 호흡', '이전', '다음', '1 / 5', '탭·▼·스크롤로 공개' 레이블이 없어야 한다
  const chunk0 = document.querySelector('[data-testid="play-script-chunk-0"]');
  assert.equal(chunk0.textContent.trim(), "[출제의도] 등비수열의 수렴 조건을 이해한다.");
  assert.doesNotMatch(slotsContainer.textContent, /현재 호흡|이전|다음|탭·▼|1 \/ 5/);

  // 텍스트 청크는 line-clamp-2, 이미지 청크는 line-clamp-2 미적용
  const chunk0Span = chunk0.querySelector("span");
  const chunk1Span = document
    .querySelector('[data-testid="play-script-chunk-1"]')
    .querySelector("span");
  assert.match(chunk0Span.className, /\bline-clamp-2\b/);
  assert.doesNotMatch(chunk1Span.className, /\bline-clamp-2\b/);
});

test("다음/이전 이동 시 현재 청크의 위·아래 3개만 표시하고 겹치는 청크 DOM을 유지하며 여러줄 수식은 clamp하지 않는다", async () => {
  await mountDock();
  const nextBtn = document.querySelector('button[aria-label="다음 어구"]');

  // 0 -> 1 -> 2 이동
  const chunk1Before = document.querySelector('[data-testid="play-script-chunk-1"]');
  await act(async () => {
    nextBtn.click();
  });
  // key={slot.index} 덕분에 chunk-1 DOM 노드가 재생성되지 않고 유지된다
  assert.equal(
    document.querySelector('[data-testid="play-script-chunk-1"]'),
    chunk1Before
  );

  await act(async () => {
    nextBtn.click();
  });

  const slots = [
    ...document.querySelectorAll('[data-testid^="play-script-chunk-"]'),
  ];
  assert.deepEqual(
    slots.map((el) => [el.dataset.testid, el.dataset.slotRole, el.dataset.chunkKind, el.dataset.clamped]),
    [
      ["play-script-chunk-1", "prev", "image", "false"],
      ["play-script-chunk-2", "current", "text", "true"],
      ["play-script-chunk-3", "next", "multiline-math", "false"],
    ]
  );
  // 여러 줄 수식 청크(3번)는 line-clamp-2 가 없어야 한다
  const chunk3Span = document
    .querySelector('[data-testid="play-script-chunk-3"]')
    .querySelector("span");
  assert.doesNotMatch(chunk3Span.className, /\bline-clamp-2\b/);
  // 미도달 다음 청크(3번)는 블러 처리된다
  assert.match(
    document.querySelector('[data-testid="play-script-chunk-3"]').firstElementChild.className,
    /blur-\[4px\]/
  );
});

test("키보드 ↓/↑/Esc 및 전체 보기 토글이 정상 동작한다", async () => {
  await mountDock();

  await act(async () => {
    window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "ArrowDown" }));
  });
  assert.equal(
    document.querySelector('[data-testid="play-script-progress-counter"]').textContent,
    "2/5"
  );

  // 전체 보기 토글 시 전체 5개 청크가 블러/클램프 없이 표시된다
  const toggleBtn = [...document.querySelectorAll("button")].find((b) =>
    b.textContent.includes("단계 잠금")
  );
  await act(async () => {
    toggleBtn.click();
  });
  const allSlots = [
    ...document.querySelectorAll('[data-testid^="play-script-chunk-"]'),
  ];
  assert.equal(allSlots.length, 5);
  assert.ok(allSlots.every((el) => el.dataset.clamped === "false"));

  await act(async () => {
    window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape" }));
  });
  assert.equal(closedCount, 1);
});

test("3청크 모드에서 마우스 휠로 이전/다음 청크로 이동할 수 있다", async () => {
  await mountDock();
  const container = document.querySelector(
    '[data-testid="play-script-slots-container"]'
  );
  await act(async () => {
    container.dispatchEvent(
      new dom.window.WheelEvent("wheel", { deltaY: 60, cancelable: true })
    );
  });
  assert.equal(
    document.querySelector('[data-testid="play-script-progress-counter"]').textContent,
    "2/5"
  );
});
