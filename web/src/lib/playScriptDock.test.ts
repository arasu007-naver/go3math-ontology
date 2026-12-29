import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyChunkContent,
  computePlayScriptProgress,
  getVisibleChunkSlots,
  normalizeChunkHtml,
  stepPlayScriptIndex,
} from "./playScriptDock.ts";

test("classifyChunkContent classifies plain text and short inline prose as text", () => {
  assert.equal(
    classifyChunkContent("<div>[출제의도] 등비수열의 수렴 조건을 이해한다. <br/> \n"),
    "text"
  );
  assert.equal(
    classifyChunkContent("점 `Q_{n}`을 지나고 <br/>직선 `l_{n}`에 수직인 직선을 `m_n`이라 하면 <br/>"),
    "text"
  );
  assert.equal(
    classifyChunkContent("두 사건 `A,``B`가 서로 독립이므로 <br/>"),
    "text"
  );
});

test("classifyChunkContent classifies display math, systems, multi-line equations, images, and tables as unclamped kinds", () => {
  assert.equal(
    classifyChunkContent("$$f'(x) = 3x^2 - 6x$$"),
    "multiline-math"
  );
  assert.equal(
    classifyChunkContent("\\begin{aligned}a+b&=3\\\\a-b&=1\\end{aligned}"),
    "multiline-math"
  );
  assert.equal(
    classifyChunkContent("`{(x^{2}-4x+5>0),(x^{2}-4x-5leq0) :}` <br/>"),
    "multiline-math"
  );
  assert.equal(
    classifyChunkContent("`y=-{1}/{n}(x-n)+3n^{2}`<br/>`y=-{1}/{n}x+3n^{2}+1`<br/>"),
    "multiline-math"
  );
  assert.equal(
    classifyChunkContent(
      "`lim_{n->oo}(n-a_{n})``=lim_{n->oo}(n-{nsqrt{n^{2}+4} }/{n+2})``=2`"
    ),
    "multiline-math"
  );
  assert.equal(
    classifyChunkContent(
      '<div style="display:block;text-align:center;"><img src="https://example.com/fig.png" style="width:480px;" /></div>'
    ),
    "image"
  );
  assert.equal(
    classifyChunkContent("<table><tr><th>x</th><td>0</td></tr></table>"),
    "table"
  );
});

test("normalizeChunkHtml trims stray wrappers/edge <br> and collapses <br> only for text chunks", () => {
  assert.equal(
    normalizeChunkHtml("<div>[출제의도] 등비수열의 수렴 조건을 이해한다. <br/> \n"),
    "[출제의도] 등비수열의 수렴 조건을 이해한다."
  );
  assert.equal(
    normalizeChunkHtml(
      "점 `Q_{n}`을 지나고 <br/>직선 `l_{n}`에 수직인 직선을 `m_n`이라 하면  <br/> 원 `C_n`의 중심은 직선 `m_n` 위에 존재한다.<br/>"
    ),
    "점 `Q_{n}`을 지나고 직선 `l_{n}`에 수직인 직선을 `m_n`이라 하면 원 `C_n`의 중심은 직선 `m_n` 위에 존재한다."
  );
  assert.equal(
    normalizeChunkHtml("`y=-{1}/{n}(x-n)+3n^{2}`<br/>`y=-{1}/{n}x+3n^{2}+1`<br/>"),
    "`y=-{1}/{n}(x-n)+3n^{2}`<br/>`y=-{1}/{n}x+3n^{2}+1`"
  );
  assert.equal(
    normalizeChunkHtml("따라서 `a=2` </div> \n"),
    "따라서 `a=2`"
  );
  assert.equal(
    normalizeChunkHtml("</div>`3^2=9`</div>"),
    "`3^2=9`"
  );
  assert.equal(
    normalizeChunkHtml("`A_8-B_8=0`<div>"),
    "`A_8-B_8=0`"
  );
});

test("getVisibleChunkSlots returns compact 3-chunk window with clampLines=2 only for text", () => {
  const chunks = [
    "<div>[출제의도] 포물선의 정의를 이해한다. <br/>",
    '<div style="text-align:center"><img src="https://example.com/a.png" /></div>',
    "포물선의 정의에 의하여 <br/>",
    "`y=-{1}/{n}(x-n)+3n^{2}`<br/>`y=-{1}/{n}x+3n^{2}+1`<br/>",
    "따라서 답은 5이다. </div>",
  ];

  // Start (index 0): only [0 (current), 1 (next)]
  const startSlots = getVisibleChunkSlots(chunks, 0, 0, false);
  assert.deepEqual(
    startSlots.map((s) => [s.index, s.role, s.kind, s.clampLines, s.isBlurred]),
    [
      [0, "current", "text", 2, false],
      [1, "next", "image", null, true],
    ]
  );

  // Middle (index 2): [1 (prev), 2 (current), 3 (next)]
  const midSlots = getVisibleChunkSlots(chunks, 2, 2, false);
  assert.deepEqual(
    midSlots.map((s) => [s.index, s.role, s.kind, s.clampLines, s.isBlurred]),
    [
      [1, "prev", "image", null, false],
      [2, "current", "text", 2, false],
      [3, "next", "multiline-math", null, true],
    ]
  );

  // End (index 4): only [3 (prev), 4 (current)]
  const endSlots = getVisibleChunkSlots(chunks, 4, 4, false);
  assert.deepEqual(
    endSlots.map((s) => [s.index, s.role, s.kind, s.clampLines, s.isBlurred]),
    [
      [3, "prev", "multiline-math", null, false],
      [4, "current", "text", 2, false],
    ]
  );

  // Show-all mode: all 5 slots, unblurred and unclamped
  const allSlots = getVisibleChunkSlots(chunks, 1, 1, true);
  assert.equal(allSlots.length, 5);
  assert.ok(allSlots.every((s) => s.clampLines === null && !s.isBlurred));
  assert.equal(allSlots[1].role, "current");
});

test("stepPlayScriptIndex and computePlayScriptProgress clamp boundaries", () => {
  assert.equal(stepPlayScriptIndex(0, -1, 5), 0);
  assert.equal(stepPlayScriptIndex(0, 1, 5), 1);
  assert.equal(stepPlayScriptIndex(4, 1, 5), 4);
  assert.equal(stepPlayScriptIndex(0, 1, 0), 0);

  assert.equal(computePlayScriptProgress(0, 4), 25);
  assert.equal(computePlayScriptProgress(3, 4), 100);
  assert.equal(computePlayScriptProgress(0, 0), 0);
});
