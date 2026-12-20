import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { fakeImage, fakeText } from "../c2w/testkit.ts";
import { sharpRasterizer } from "../c2w/raster.ts";
import { memoryStorage } from "../c2w/server/s3.ts";
import { MAX_JOBS, createJob, getJob, readAsset, resetJobsForTest, startRender, waitIdle, type M2cDeps, type M2cJobView } from "./jobRunner.ts";

const PRICING = { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 } };
const MD = "## 극한\nx가 a에 가까워질 때 f(x) 가 L 에 가까워지면 극한값이 L 이다 UNIQUE_MD_MARK";
const SCRIPT = "# 콘티\nUNIQUE_SCRIPT_MARK 컷1";

function mk(over: Partial<M2cDeps> = {}) {
  const storage = memoryStorage();
  const writer = fakeText("gemini");
  const verifier = fakeText("claude");
  const img = fakeImage();
  let imageCalls = 0;
  const deps: M2cDeps = {
    mode: "mock", imageMode: "mock", writer, verifier, image: () => { imageCalls++; return img; }, rasterizer: sharpRasterizer(), storage,
    pricing: PRICING, scriptBudgetUsd: null, renderBudgetUsd: 2, perImageUsd: 0.05,
    loadBible: async () => null, ...over,
  };
  return { deps, storage, writer, verifier, img, calls: () => imageCalls };
}
const view = (id: string) => (getJob(id).body as { job: M2cJobView }).job;
async function create(deps: M2cDeps) {
  const r = createJob(deps, { title: "t", md: MD, script: SCRIPT, actor: "a@x" });
  assert.equal(r.status, 202);
  const id = (r.body as { job: M2cJobView }).job.jobId;
  await waitIdle(id);
  return id;
}
beforeEach(() => resetJobsForTest());

test("스토리보드 단계: script·md 가 writer 프롬프트에 들어가고 자동 승인된다", async () => {
  const { deps, writer } = mk();
  const seen: string[] = [];
  deps.writer = fakeText("gemini", (r) => { seen.push(r.user); return {}; });
  const id = await create(deps);
  const j = view(id);
  assert.equal(j.c2wStatus, "script_approved");
  assert.equal(j.status, "ready_to_render");
  assert.ok(seen.join("\n").includes("UNIQUE_SCRIPT_MARK"));
  assert.ok(seen.join("\n").includes("UNIQUE_MD_MARK"));
  void writer;
});

test("가짜 conceptId 는 음수이고 작업마다 다르다 (스키마상 jobId 로 구분)", async () => {
  const { deps } = mk();
  const a = await create(deps);
  const b = await create(deps);
  assert.notEqual(a, b);
  const g = globalThis as unknown as { __m2cJobs: Map<string, { conceptId: number }> };
  const ca = g.__m2cJobs.get(a)!.conceptId;
  const cb = g.__m2cJobs.get(b)!.conceptId;
  assert.ok(ca < 0 && cb < 0 && ca !== cb);
});

test("verifier 실패면 failed + verify_failed", async () => {
  const issue = { panelId: "e1p05", severity: "error", type: "math_error", detail: "극한값 오류" };
  const { deps } = mk();
  deps.verifier = fakeText("claude", () => ({ json: { verdict: "fix", issues: [issue] } }));
  const id = await create(deps);
  const j = view(id);
  assert.equal(j.status, "failed");
  assert.match(j.error ?? "", /verify_failed/);
});

test("dry_run: 409, 작업 없음", () => {
  const { deps } = mk({ mode: "dry_run" });
  const r = createJob(deps, { title: "t", md: MD, script: SCRIPT, actor: "a" });
  assert.equal(r.status, 409);
  const g = globalThis as unknown as { __m2cJobs?: Map<string, unknown> };
  assert.equal(g.__m2cJobs?.size ?? 0, 0);
});

test("mock 전체 흐름: done, 접두사 키, asset 읽기", async () => {
  const { deps, storage } = mk();
  const id = await create(deps);
  const r = await startRender(deps, id, {});
  assert.equal(r.status, 202);
  await waitIdle(id);
  const j = view(id);
  assert.equal(j.error, null);
  assert.equal(j.status, "done");
  assert.ok(j.result!.segments.length >= 1);
  assert.ok(storage.objects.size > 0);
  for (const k of storage.objects.keys()) assert.ok(k.startsWith(`md2cartoon/${id}/`), k);
  const a = await readAsset(deps, id, j.result!.segments[0].key);
  assert.equal(a.status, 200);
  assert.ok((a.body as { bytes: Uint8Array }).bytes.length > 0);
  assert.equal((await readAsset(deps, id, "../x")).status, 400);
  assert.equal((await readAsset(deps, id, "nope.webp")).status, 404);
  assert.equal((await readAsset(deps, "none", "a.webp")).status, 404);
});

test("imageMode off: plan.allowed=false, render 409, image() 미호출", async () => {
  const { deps, calls } = mk({ imageMode: "off" });
  const id = await create(deps);
  assert.equal(view(id).plan!.allowed, false);
  assert.equal((await startRender(deps, id, {})).status, 409);
  assert.equal(calls(), 0);
});

test("models: 바이블 없으면 '캐릭터 바이블'", async () => {
  const { deps } = mk({ mode: "models", imageMode: "models" });
  const id = await create(deps);
  const p = view(id).plan!;
  assert.equal(p.allowed, false);
  assert.match(p.reason ?? "", /캐릭터 바이블/);
});

test("models: 비용 확인 조건", async () => {
  const bible = { bible: { version: 1, hash: "h", style: "s" }, version: 1 };
  const { deps, calls } = mk({ mode: "models", imageMode: "models", loadBible: async () => bible });
  const id = await create(deps);
  const est = view(id).plan!.estimateUsd;
  assert.ok(est > 0);
  assert.equal((await startRender(deps, id, {})).status, 400);
  assert.equal((await startRender(deps, id, { confirmedUsd: est / 2 })).status, 400);
  assert.equal(calls(), 0);
  assert.equal((await startRender(deps, id, { confirmedUsd: est })).status, 202);
  await waitIdle(id);
});

test("estimate 0(perImage 0)이면 confirmedUsd 없이도 400 아님", async () => {
  const bible = { bible: { version: 1, hash: "h", style: "s" }, version: 1 };
  const { deps } = mk({ mode: "models", imageMode: "models", loadBible: async () => bible, perImageUsd: 0 });
  const id = await create(deps);
  const r = await startRender(deps, id, {});
  assert.notEqual(r.status, 400);
  await waitIdle(id);
});

test("실행 중 render 재요청은 409, 없는 id 는 404", async () => {
  const { deps } = mk();
  const id = await create(deps);
  const first = await startRender(deps, id, {});
  assert.equal(first.status, 202);
  const second = await startRender(deps, id, {});
  assert.equal(second.status, 409);
  assert.equal((second.body as { error: string }).error, "실행 중입니다.");
  await waitIdle(id);
  assert.equal(getJob("none").status, 404);
  assert.equal((await startRender(deps, "none", {})).status, 404);
});

test("21개가 되면 진행 중이 아닌 가장 오래된 작업이 지워진다", async () => {
  let n = 0;
  const { deps } = mk({ newId: () => `job-${++n}`, now: () => new Date(2026, 0, 1, 0, 0, n) });
  const ids: string[] = [];
  for (let i = 0; i < MAX_JOBS; i++) ids.push(await create(deps));
  assert.equal(getJob(ids[0]).status, 200);
  const extra = createJob(deps, { title: "t", md: MD, script: SCRIPT, actor: "a" });
  const extraId = (extra.body as { job: M2cJobView }).job.jobId;
  assert.equal(getJob(ids[0]).status, 404); // 가장 오래된 것이 지워짐
  assert.equal(getJob(ids[1]).status, 200);
  assert.equal(getJob(extraId).status, 200); // 진행 중인 새 작업은 유지
  await waitIdle(extraId);
});
