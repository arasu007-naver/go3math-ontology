import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { fakeImage, fakeText } from "../c2w/testkit.ts";
import { sharpRasterizer } from "../c2w/raster.ts";
import { memoryStorage } from "../c2w/server/s3.ts";
import { createJob, resetJobsForTest, publishJob, startRender, waitIdle, type M2cDeps, type M2cJobView } from "./jobRunner.ts";
import { memoryMdCartoonRepo, readCartoonAsset, parseManifest } from "./publish.ts";

const PRICING = { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 } };
const META = { title: "t", fileName: "a.md", rangeTitle: "극한", range: { from: 1, to: 3 }, kind: "concept" as const, sourceMd: "md", script: "sc", actor: "a@x" };
beforeEach(() => resetJobsForTest());

function mk() {
  const storage = memoryStorage();
  const deps: M2cDeps = {
    mode: "mock", imageMode: "mock", writer: fakeText("gemini"), verifier: fakeText("claude"), image: () => fakeImage(), rasterizer: sharpRasterizer(), storage,
    pricing: PRICING, scriptBudgetUsd: null, renderBudgetUsd: 2, perImageUsd: 0.05, loadBible: async () => null,
  };
  return { deps, storage };
}
async function doneJob(deps: M2cDeps) {
  const r = createJob(deps, { title: "t", md: "## 극한\nx가 a에 가까워질 때 f(x) 가 L 에 가까워지면 극한값이 L 이다", script: "# 콘티\n컷1", actor: "a@x" });
  const id = (r.body as { job: M2cJobView }).job.jobId;
  await waitIdle(id);
  const s = await startRender(deps, id, {});
  assert.equal(s.status, 202);
  await waitIdle(id);
  return id;
}

test("publishJob: 키 복사·manifest 다시 쓰기·v1 활성 행", async () => {
  const { deps, storage } = mk();
  const id = await doneJob(deps);
  const repo = memoryMdCartoonRepo();
  const r = await publishJob(deps, repo, id, META);
  assert.equal(r.status, 201);
  const { cartoonId, version } = r.body as { cartoonId: number; version: 1 };
  assert.equal(version, 1);
  const root = `md2cartoon/cartoons/${cartoonId}/v1/`;
  const rows = await repo.listWebtoons(cartoonId);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].version, 1);
  assert.equal(rows[0].isActive, true);
  const m = parseManifest((await storage.get!(rows[0].manifestKey))!);
  assert.equal(m.conceptId, cartoonId);
  const keys = [m.thumbnailKey!, ...m.episodes.flatMap((e) => e.segments.map((s) => s.key)), ...m.panels.flatMap((p) => [p.rawKey, p.composedKey].filter(Boolean) as string[])];
  assert.ok(keys.length > 2);
  for (const k of keys) {
    assert.ok(k.startsWith(root), k);
    const orig = storage.objects.get(`md2cartoon/${id}/${k.slice(root.length)}`);
    assert.ok(orig, k);
    assert.deepEqual(Buffer.from(storage.objects.get(k)!.body), Buffer.from(orig.body));
  }
  for (const k of storage.objects.keys()) if (k.startsWith("md2cartoon/cartoons/")) assert.ok(k.startsWith(root));
  // 두 번째 게시 409
  assert.equal((await publishJob(deps, repo, id, META)).status, 409);
  // asset
  const seg = m.episodes[0].segments[0].key;
  assert.equal((await readCartoonAsset(storage, cartoonId, seg)).status, 200);
  assert.equal((await readCartoonAsset(storage, cartoonId + 1, seg)).status, 400);
  assert.equal((await readCartoonAsset(storage, cartoonId, `${root}../x.png`)).status, 400);
  assert.equal((await readCartoonAsset(storage, cartoonId, `${root}nope.png`)).status, 404);
});

test("publishJob: done 이 아니면 409, 없는 작업은 404", async () => {
  const { deps } = mk();
  const r = createJob(deps, { title: "t", md: "## a\nbody body body", script: "# s\nc", actor: "a" });
  const id = (r.body as { job: M2cJobView }).job.jobId;
  await waitIdle(id);
  const repo = memoryMdCartoonRepo();
  assert.equal((await publishJob(deps, repo, id, META)).status, 409);
  assert.equal((await publishJob(deps, repo, "nope", META)).status, 404);
});

test("memoryMdCartoonRepo.publish: expectActiveVersion 불일치 409, 성공 시 이전 활성 비활성", async () => {
  const repo = memoryMdCartoonRepo();
  const id = await repo.createCartoon({ title: "t", fileName: "f", rangeTitle: "r", kind: "story", sourceMd: "m", script: "s", jobId: "j", createdBy: null });
  const row = { conceptId: id, scriptId: 0, bibleVersion: 0, manifestKey: "k", thumbnailKey: null, episodeCount: 1, panelCount: 1, altTexts: {}, textLayer: [], publishedBy: "a", title: null };
  await assert.rejects(repo.publish(row, { expectActiveVersion: 1 }), (e: { status?: number }) => e.status === 409);
  await repo.publish(row, { expectActiveVersion: null });
  await assert.rejects(repo.publish(row, { expectActiveVersion: null }), (e: { status?: number }) => e.status === 409);
  const v2 = await repo.publish(row, { expectActiveVersion: 1 });
  assert.equal(v2.version, 2);
  const rows = await repo.listWebtoons(id);
  assert.equal(rows.find((r) => r.version === 1)!.isActive, false);
  assert.equal(rows.find((r) => r.version === 2)!.isActive, true);
});
