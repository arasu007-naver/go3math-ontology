import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "Node", "MouseEvent", "Event"]) {
  Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { default: UnitRoutingPanel } = await import("@/components/UnitRoutingPanel");

const q = (id) => document.querySelector(`[data-testid="${id}"]`);
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 10)); });
const click = async (id) => {
  await act(async () => {
    q(id).dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await settle();
};
const setSelect = async (id, value) => {
  await act(async () => {
    const el = q(id);
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle();
};

const SAMPLE_REVIEWS = {
  summary: { pendingAutoReady: 5, pendingNeedsReview: 2, approved: 3, rejected: 0, applied: 1, onHold: 4 },
  total: 1,
  items: [
    {
      problemId: 15796,
      legacyQuestionUnitId: 9001,
      externalId: "SD-CH24-E007",
      sourceBook: "증명수학",
      sectionLabel: "제24장 집합론",
      problemSnippet: "집합연산의 정의에 의해 증명하여라.",
      problemHtml: "<p>두 집합 $A, B$에 대하여 $A-B=B^c-A^c$임을 보여라.</p>",
      answerHtml: "<p>풀이 참조</p>",
      solutionHtml: "<p>좌변과 우변이 같다.</p>",
      currentUnitIds: ["L4-HCM2-02"],
      proposedUnitId: "L4-HCM2-01",
      overrideUnitId: null,
      curriculumFit: "standard",
      outReason: null,
      confidence: 0.91,
      geminiUnitId: "L4-HCM2-01",
      claudeUnitId: "L4-HCM2-01",
      judgedBy: "agree",
      reason: "집합 연산 증명",
      reviewBucket: "needs_review",
      status: "pending",
      reviewedBy: null,
    },
  ],
};

test("UnitRoutingPanel: 과정·과목·단원 연동 선택 기본값(제안값), 변경 승인, 일괄 승인, DB 반영", async () => {
  const posts = [];
  const reviewUrls = [];
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) {
      return new Response(
        JSON.stringify({
          tracks: [
            {
              id: "basic",
              name: "기본 과정",
              subjects: [
                {
                  id: "L1-NUM",
                  name: "수와 연산",
                  chapters: [{ unitId: "L3-MID1-01", name: "소인수분해", grade: 1 }],
                },
              ],
            },
            {
              id: "high",
              name: "고등학교 과정",
              subjects: [
                {
                  id: "L3-HIGH-CM1",
                  name: "공통 수학1",
                  chapters: [{ unitId: "L4-HCM1-01", name: "다항식의 연산" }],
                },
                {
                  id: "L3-HIGH-CM2",
                  name: "공통 수학2",
                  chapters: [
                    { unitId: "L4-HCM2-01", name: "집합" },
                    { unitId: "L4-HCM2-02", name: "명제" },
                  ],
                },
              ],
            },
          ],
        })
      );
    }
    if (url.startsWith("/api/p2u/reviews?")) {
      reviewUrls.push(url);
      return new Response(JSON.stringify(SAMPLE_REVIEWS));
    }
    if (url.startsWith("/api/math-ontology/question-unit?")) {
      return new Response(
        JSON.stringify({
          rawStatement: "<p>수정용 문제</p>",
          rawNoteStatement: "<p>수정용 풀이</p>",
          rawChoiceStatement: "",
          answer: "풀이 참조",
        })
      );
    }
    if (url === "/api/p2u/reviews/decide") {
      posts.push({ url, body: JSON.parse(init.body) });
      return new Response(JSON.stringify({ ok: true, approved: 5 }));
    }
    if (url === "/api/p2u/apply") {
      posts.push({ url, body: JSON.parse(init.body) });
      return new Response(JSON.stringify({ ok: true, dryRun: false, targets: 3, moved: 2, merged: 1, outOfCurriculum: 0, skipped: {} }));
    }
    if (url === "/api/p2u/run") {
      posts.push({ url, body: JSON.parse(init.body) });
      return new Response(JSON.stringify({ ok: true, processed: 4, autoReady: 3, needsReview: 1, failed: 0 }));
    }
    return new Response("{}", { status: 404 });
  };

  document.body.innerHTML = "<div id='r'></div>";
  const root = createRoot(document.getElementById("r"));
  try {
    await act(async () => root.render(React.createElement(UnitRoutingPanel)));
    await settle();

    await click("p2u-toggle");
    assert.ok(q("p2u-panel"));
    assert.ok(q("p2u-card-15796"));
    assert.match(q("p2u-problem-body-15796").textContent, /두 집합/);
    const editBtn = q("p2u-edit-15796");
    const solBtn = q("p2u-solution-toggle-15796");
    assert.ok(editBtn);
    assert.equal(editBtn.textContent, "수정");
    assert.equal(editBtn.nextElementSibling, solBtn);

    await click("p2u-edit-15796");
    assert.ok(q("unit-form-modal"));
    await click("unit-form-close");
    assert.equal(q("unit-form-modal"), null);

    assert.equal(q("p2u-solution-body-15796"), null);
    await click("p2u-solution-toggle-15796");
    assert.ok(q("p2u-solution-body-15796"));
    assert.match(q("p2u-solution-body-15796").textContent, /좌변과 우변이 같다/);
    await click("p2u-solution-toggle-15796");
    assert.equal(q("p2u-solution-body-15796"), null);

    // 기본값은 AI 제안(L4-HCM2-01 → 고등학교 과정 / 공통 수학2 / 집합)으로 설정되어야 함
    assert.equal(q("p2u-track-15796").value, "high");
    assert.equal(q("p2u-subject-15796").value, "L3-HIGH-CM2");
    assert.equal(q("p2u-unit-15796").value, "L4-HCM2-01");

    // 과정 변경 → 해당 과정 첫 과목·단원으로 연동
    await setSelect("p2u-track-15796", "basic");
    assert.equal(q("p2u-subject-15796").value, "L1-NUM");
    assert.equal(q("p2u-unit-15796").value, "L3-MID1-01");

    // 과정 외 선택 시 과목/단원 드롭다운 숨김
    await setSelect("p2u-track-15796", "OUT_OF_CURRICULUM");
    assert.equal(q("p2u-subject-15796"), null);
    assert.equal(q("p2u-unit-15796"), null);

    // 다시 고등학교 과정 > 공통 수학2 > 명제로 변경 후 승인
    await setSelect("p2u-track-15796", "high");
    await setSelect("p2u-subject-15796", "L3-HIGH-CM2");
    await setSelect("p2u-unit-15796", "L4-HCM2-02");

    // 보류: 거절 버튼 바로 오른쪽, 단원 변경 시 overrideUnitId 포함
    const holdBtn = q("p2u-hold-15796");
    assert.ok(holdBtn);
    assert.equal(holdBtn.textContent, "보류");
    assert.equal(q("p2u-reject-15796").nextElementSibling, holdBtn);
    assert.match(q("p2u-tab-on_hold").textContent, /보류 \(4\)/);
    assert.match(document.body.textContent, /보류 4/);
    await click("p2u-hold-15796");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/reviews/decide",
      body: { mode: "single", problemId: 15796, status: "on_hold", overrideUnitId: "L4-HCM2-02" },
    });

    // 보류 탭: status=on_hold만, 보류 버튼 숨김, 승인 가능
    await click("p2u-tab-on_hold");
    const holdUrl = reviewUrls.at(-1);
    assert.match(holdUrl, /status=on_hold/);
    assert.ok(!holdUrl.includes("bucket"));
    assert.ok(q("p2u-approve-15796"));
    assert.ok(q("p2u-reject-15796"));
    assert.equal(q("p2u-hold-15796"), null);
    await click("p2u-approve-15796");
    assert.equal(posts.at(-1).body.status, "approved");
    await click("p2u-tab-needs_review");

    await click("p2u-bulk-approve");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/reviews/decide",
      body: { mode: "bulk_auto_ready", subjectPrefix: "ALL" },
    });

    await click("p2u-approve-15796");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/reviews/decide",
      body: { mode: "single", problemId: 15796, status: "approved", overrideUnitId: "L4-HCM2-02" },
    });

    await click("p2u-apply-btn");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/apply",
      body: { subjectPrefix: "ALL", dryRun: false },
    });
    assert.match(q("p2u-message").textContent, /이동 2 · 병합 1 · 과정외 0/);

    // 과목 선택 시 단원별 버튼 표시 및 선택 단원 AI 분류 실행
    await setSelect("p2u-subject-select", "L4-HCM2-");
    assert.ok(q("p2u-unit-btn-L4-HCM2-01"));
    assert.ok(q("p2u-unit-btn-L4-HCM2-02"));
    await click("p2u-unit-btn-L4-HCM2-01");
    assert.ok(q("p2u-run-unit-btn"));
    await click("p2u-run-unit-btn");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/run",
      body: { unitId: "L4-HCM2-01", onlyUnreviewed: true },
    });
    assert.match(q("p2u-message").textContent, /분류 완료: 처리 4건/);
  } finally {
    await act(async () => root.unmount());
    globalThis.fetch = savedFetch;
  }
});

test("UnitRoutingPanel: 과정 외 필터 토글 버튼과 교육 외 과정 문제 DB 반영 버튼", async () => {
  const posts = [];
  const reviewUrls = [];
  let applyFail = false;
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) return new Response(JSON.stringify({ tracks: [] }));
    if (url.startsWith("/api/p2u/reviews?")) {
      reviewUrls.push(url);
      return new Response(JSON.stringify(SAMPLE_REVIEWS));
    }
    if (url === "/api/p2u/apply") {
      posts.push({ url, body: JSON.parse(init.body) });
      if (applyFail) return new Response(JSON.stringify({ error: "x" }), { status: 500 });
      return new Response(JSON.stringify({ ok: true, dryRun: false, targets: 2, moved: 0, merged: 0, outOfCurriculum: 2, skipped: {} }));
    }
    return new Response("{}", { status: 404 });
  };

  document.body.innerHTML = "<div id='r'></div>";
  const root = createRoot(document.getElementById("r"));
  try {
    await act(async () => root.render(React.createElement(UnitRoutingPanel)));
    await settle();
    await click("p2u-toggle");

    const f = () => q("p2u-filter-out-of-curriculum");
    assert.ok(f());
    assert.equal(f().textContent, "과정 외");
    assert.equal(q("p2u-subject-select").nextElementSibling, f());
    assert.equal(f().getAttribute("aria-pressed"), "false");

    await click("p2u-filter-out-of-curriculum");
    assert.equal(f().getAttribute("aria-pressed"), "true");
    assert.equal(q("p2u-subject-select").value, "OUT_OF_CURRICULUM");
    assert.match(reviewUrls.at(-1), /subject=OUT_OF_CURRICULUM/);

    await click("p2u-tab-approved");
    assert.match(reviewUrls.at(-1), /subject=OUT_OF_CURRICULUM/);
    assert.match(reviewUrls.at(-1), /status=approved/);

    await click("p2u-filter-out-of-curriculum");
    assert.equal(f().getAttribute("aria-pressed"), "false");
    assert.equal(q("p2u-subject-select").value, "ALL");
    assert.ok(!reviewUrls.at(-1).includes("subject="));

    await setSelect("p2u-subject-select", "OUT_OF_CURRICULUM");
    assert.equal(f().getAttribute("aria-pressed"), "true");

    // 교육 외 과정 문제 DB 반영
    const outBtn = q("p2u-apply-out-btn");
    assert.ok(outBtn);
    assert.equal(outBtn.textContent, "교육 외 과정 문제 DB 반영");
    assert.equal(q("p2u-apply-btn").nextElementSibling, outBtn);

    assert.equal(outBtn.getAttribute("title"), "과정 외 목록 전체(미승인 포함, 보류·거절 제외)를 DB에 반영합니다");
    await click("p2u-apply-out-btn");
    assert.deepEqual(posts.at(-1).body, { subjectPrefix: "OUT_OF_CURRICULUM", dryRun: false, includePending: true });

    await setSelect("p2u-subject-select", "L4-HCM2-");
    assert.equal(q("p2u-apply-out-btn").getAttribute("title"), "승인된 과정 외 문제만 DB에 반영합니다");
    const before = reviewUrls.length;
    await click("p2u-apply-out-btn");
    assert.deepEqual(posts.at(-1), {
      url: "/api/p2u/apply",
      body: { subjectPrefix: "OUT_OF_CURRICULUM", dryRun: false },
    });
    assert.match(q("p2u-message").textContent, /교육 외 과정 문제 DB 반영 완료/);
    assert.match(q("p2u-message").textContent, /과정외 2/);
    assert.equal(reviewUrls.length, before + 1);

    applyFail = true;
    await click("p2u-apply-out-btn");
    assert.match(q("p2u-error").textContent, /x/);

    applyFail = false;
    await click("p2u-apply-btn");
    // 이 시점은 승인됨 탭이므로 force:true
    assert.deepEqual(posts.at(-1).body, { subjectPrefix: "L4-HCM2-", dryRun: false, force: true });
    assert.match(q("p2u-message").textContent, /^DB 반영 완료: 이동/);
  } finally {
    await act(async () => root.unmount());
    globalThis.fetch = savedFetch;
  }
});

test("UnitRoutingPanel: 탭별 apply 본문(force), 재조회 및 스킵 메시지", async () => {
  const posts = [];
  const reviewUrls = [];
  let applied = false;
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) return new Response(JSON.stringify({ tracks: [] }));
    if (url.startsWith("/api/p2u/reviews?")) {
      reviewUrls.push(url);
      const items = applied && url.includes("status=approved") ? [] : SAMPLE_REVIEWS.items;
      return new Response(JSON.stringify({ ...SAMPLE_REVIEWS, items, total: items.length }));
    }
    if (url === "/api/p2u/apply") {
      posts.push(JSON.parse(init.body));
      applied = true;
      return new Response(
        JSON.stringify({ ok: true, dryRun: false, targets: 3, moved: 1, merged: 0, outOfCurriculum: 0, skipped: { conflict: [10], inactive: [11, 13], unknown_unit: [12] } })
      );
    }
    return new Response("{}", { status: 404 });
  };

  document.body.innerHTML = "<div id='r'></div>";
  const root = createRoot(document.getElementById("r"));
  try {
    await act(async () => root.render(React.createElement(UnitRoutingPanel)));
    await settle();
    await click("p2u-toggle");

    await click("p2u-apply-btn");
    assert.deepEqual(posts.at(-1), { subjectPrefix: "ALL", dryRun: false });
    assert.ok(!("force" in posts.at(-1)));
    applied = false;

    await click("p2u-tab-approved");
    const before = reviewUrls.length;
    await click("p2u-apply-btn");
    assert.deepEqual(posts.at(-1), { subjectPrefix: "ALL", dryRun: false, force: true });
    assert.ok(reviewUrls.length > before);
    assert.match(reviewUrls.at(-1), /status=approved/);
    assert.match(document.body.textContent, /표시할 항목이 없습니다\./);
    const msg = q("p2u-message").textContent;
    for (const s of ["수동 보호 스킵 1", "비활성 스킵 2", "없는 단원 스킵 1", "수동 보호 P#10", "비활성 P#11, P#13", "없는 단원 P#12"]) assert.ok(msg.includes(s), s);
  } finally {
    await act(async () => root.unmount());
    globalThis.fetch = savedFetch;
  }
});

test("UnitRoutingPanel: 승인됨 탭 단원 미할당 카드 단원 할당", async () => {
  const posts = [];
  const reviewUrls = [];
  let decideStatus = 200;
  const mk = (id, over) => ({ ...SAMPLE_REVIEWS.items[0], problemId: id, status: "approved", reviewBucket: "needs_review", ...over });
  const items = [
    mk(1, { proposedUnitId: "L4-HXXX-99" }),
    mk(2, { currentUnitIds: [] }),
    mk(3, {}),
  ];
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("/api/math-ontology/tree")) {
      return new Response(JSON.stringify({ tracks: [
        { id: "basic", name: "기본", subjects: [{ id: "S0", name: "수", chapters: [{ unitId: "L3-MID1-01", name: "소인수" }] }] },
        { id: "high", name: "고등", subjects: [{ id: "S2", name: "공통2", chapters: [{ unitId: "L4-HCM2-01", name: "집합" }, { unitId: "L4-HCM2-02", name: "명제" }] }] },
      ] }));
    }
    if (url.startsWith("/api/p2u/reviews?")) {
      reviewUrls.push(url);
      return new Response(JSON.stringify({ ...SAMPLE_REVIEWS, items, total: items.length }));
    }
    if (url === "/api/p2u/reviews/decide") {
      posts.push(JSON.parse(init.body));
      return decideStatus === 200
        ? new Response(JSON.stringify({ ok: true }))
        : new Response(JSON.stringify({ error: "x" }), { status: decideStatus });
    }
    return new Response("{}", { status: 404 });
  };
  document.body.innerHTML = "<div id='r'></div>";
  const root = createRoot(document.getElementById("r"));
  try {
    await act(async () => root.render(React.createElement(UnitRoutingPanel)));
    await settle();
    await click("p2u-toggle");
    await click("p2u-tab-approved");
    for (const id of [1, 2]) for (const t of ["assign-row", "track", "subject", "unit", "assign"]) assert.ok(q(`p2u-${t}-${id}`), `${t}-${id}`);
    for (const t of ["assign-row", "track", "assign"]) assert.ok(!q(`p2u-${t}-3`), `${t}-3`);
    for (const id of [1, 2, 3]) for (const t of ["approve", "reject", "hold"]) assert.ok(!q(`p2u-${t}-${id}`));

    // default selection: first track/subject/unit
    await click("p2u-assign-1");
    assert.deepEqual(posts.at(-1), { mode: "single", problemId: 1, status: "approved", overrideUnitId: "L3-MID1-01" });

    await setSelect("p2u-track-1", "high");
    await setSelect("p2u-subject-1", "S2");
    await setSelect("p2u-unit-1", "L4-HCM2-02");
    const before = reviewUrls.length;
    const n = posts.length;
    await click("p2u-assign-1");
    assert.equal(posts.length, n + 1);
    assert.deepEqual(posts.at(-1), { mode: "single", problemId: 1, status: "approved", overrideUnitId: "L4-HCM2-02" });
    assert.match(q("p2u-message").textContent, /P#1 단원을/);
    assert.match(q("p2u-message").textContent, /할당했습니다/);
    assert.ok(reviewUrls.length > before);
    assert.match(reviewUrls.at(-1), /status=approved/);

    decideStatus = 500;
    await click("p2u-assign-1");
    assert.equal(q("p2u-error").textContent, "x");

    await click("p2u-tab-needs_review");
    assert.ok(q("p2u-track-1") && q("p2u-approve-1") && q("p2u-reject-1") && q("p2u-hold-1"));
    assert.ok(!q("p2u-assign-row-1"));
  } finally {
    await act(async () => root.unmount());
    globalThis.fetch = savedFetch;
  }
});
