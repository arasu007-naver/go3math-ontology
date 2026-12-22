import { test } from "node:test";
import assert from "node:assert/strict";
import { canPublish, cartoonViewsState, cartoonPageState, pageButtons, canStartWebtoon, canWriteScript, completeRange, costConfirmMessage, DEFAULT_KIND, rangeTitle, webtoonNextAction, type UiJob, type UiPlan } from "./uiLogic.ts";

const plan = (o: Partial<UiPlan> = {}): UiPlan => ({ allowed: true, reason: null, mode: "mock", panels: 5, toRender: 5, boards: 1, estimateUsd: 0, budgetUsd: 2, ...o });
const job = (status: UiJob["status"], p: UiPlan | null = plan()): UiJob => ({ jobId: "j", status, plan: p });
const same = { lastMd: "m", lastScript: "s", md: "m", script: "s" };

test("범위 완성·제목·기본값", () => {
  assert.deepEqual(completeRange({ start: 10, end: 10 }, { start: 3, end: 3 }), { from: 3, to: 10 });
  assert.equal(rangeTitle("## 이차함수 $y=x^2$\n본문", 3, 10), "이차함수 y=x^2");
  assert.equal(rangeTitle("본문만", 3, 10), "L3-L10");
  assert.equal(DEFAULT_KIND, "concept");
});

test("버튼 활성", () => {
  assert.equal(canWriteScript({ selectionMd: "", writing: false }), false);
  assert.equal(canWriteScript({ selectionMd: null, writing: false }), false);
  assert.equal(canWriteScript({ selectionMd: "a", writing: true }), false);
  assert.equal(canWriteScript({ selectionMd: "a", writing: false }), true);
  assert.equal(canStartWebtoon({ selectionMd: "", script: "s", jobRunning: false }), false);
  assert.equal(canStartWebtoon({ selectionMd: "a", script: " ", jobRunning: false }), false);
  assert.equal(canStartWebtoon({ selectionMd: "a", script: "s", jobRunning: true }), false);
  assert.equal(canStartWebtoon({ selectionMd: "a", script: "s", jobRunning: false }), true);
});

test("webtoonNextAction", () => {
  assert.equal(webtoonNextAction({ job: null, ...same }), "create");
  assert.equal(webtoonNextAction({ job: job("ready_to_render", plan({ allowed: false })), ...same }), "blocked");
  assert.equal(webtoonNextAction({ job: job("ready_to_render", plan({ mode: "models", estimateUsd: 0.2 })), ...same }), "confirm_render");
  assert.equal(webtoonNextAction({ job: job("ready_to_render", plan({ mode: "models", estimateUsd: 0 })), ...same }), "render");
  assert.equal(webtoonNextAction({ job: job("ready_to_render"), ...same }), "render");
  assert.equal(webtoonNextAction({ job: job("done"), ...same }), "show_result");
  assert.equal(webtoonNextAction({ job: job("failed"), ...same }), "show_error");
  assert.equal(webtoonNextAction({ job: job("scripting", null), ...same }), "wait");
  assert.equal(webtoonNextAction({ job: job("ready_to_render"), ...same, md: "changed" }), "create");
  assert.equal(webtoonNextAction({ job: job("ready_to_render"), ...same, script: "changed" }), "create");
});

test("비용 확인 문구", () => {
  assert.match(costConfirmMessage({ toRender: 4, boards: 1, estimateUsd: 0.15, budgetUsd: 2 }), /패널 4장\(판서 1장 제외 유료\) 예상 비용 \$0.15 \(예산 \$2\)/);
});

test("canPublish: done + 결과 + 아직 게시 안 함 + 요청 중 아님", () => {
  const j = { jobId: "j", status: "done" as const, result: {} };
  assert.equal(canPublish({ job: j, publishedJobId: null, publishing: false }), true);
  assert.equal(canPublish({ job: j, publishedJobId: "x", publishing: false }), true);
  assert.equal(canPublish({ job: j, publishedJobId: "j", publishing: false }), false);
  assert.equal(canPublish({ job: j, publishedJobId: null, publishing: true }), false);
  assert.equal(canPublish({ job: { ...j, status: "rendering" }, publishedJobId: null, publishing: false }), false);
  assert.equal(canPublish({ job: { jobId: "j", status: "done", result: null }, publishedJobId: null, publishing: false }), false);
  assert.equal(canPublish({ job: null, publishedJobId: null, publishing: false }), false);
});

test("cartoonViewsState·pageButtons", () => {
  assert.deepEqual(cartoonViewsState({ page: "0", id: "x" }), { page: 1, id: null, edit: false });
  assert.deepEqual(cartoonViewsState({}), { page: 1, id: null, edit: false });
  assert.deepEqual(cartoonViewsState({ page: "3", id: "7", edit: "1" }), { page: 3, id: 7, edit: true });
  assert.deepEqual(cartoonViewsState({ page: "3", edit: "1" }), { page: 3, id: null, edit: false });
  assert.deepEqual(pageButtons(1, 3), [1, 2, 3]);
  assert.deepEqual(pageButtons(1, 25), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(pageButtons(25, 25), [16, 17, 18, 19, 20, 21, 22, 23, 24, 25]);
  assert.deepEqual(pageButtons(1, 0), []);
});

test("cartoonPageState", () => {
  assert.deepEqual(cartoonPageState({}), { src: "concept", page: 1, id: null, edit: false });
  assert.deepEqual(cartoonPageState({ src: "md", page: "3", id: "7", edit: "1" }), { src: "md", page: 3, id: 7, edit: true });
  assert.equal(cartoonPageState({ src: "xx" }).src, "concept");
  assert.equal(cartoonPageState({ edit: "1" }).edit, false);
});
