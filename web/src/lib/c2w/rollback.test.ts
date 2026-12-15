import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryStore } from "./memoryStore.ts";
import { GateError, inheritTitle, rollbackPublish, type PublishRow } from "./runner.ts";

const row = (scriptId: number, panels: number, title: string | null = null): PublishRow => ({
  conceptId: 7, scriptId, bibleVersion: 1, manifestKey: `webtoon/dev/concepts/7/v${scriptId}/manifest.json`, thumbnailKey: null,
  episodeCount: 1, panelCount: panels, altTexts: { e1p01: `s${scriptId}` }, textLayer: [{ s: scriptId }], publishedBy: "a@x", title,
});

test("되돌리기: 이전 버전 내용을 새 버전으로 다시 게시하고 현재 버전을 내린다(행은 지우지 않음)", async () => {
  const store = memoryStore();
  await store.publish(row(6, 15)); // v1
  await store.publish(row(8, 19)); // v2 (현재)
  const w = await rollbackPublish(store, 7, 1, "b@x");
  assert.equal(w.version, 3);
  assert.equal(w.scriptId, 6);
  assert.equal(w.manifestKey, row(6, 15).manifestKey);
  assert.equal(w.panelCount, 15);
  assert.deepEqual(w.altTexts, { e1p01: "s6" });
  assert.equal(w.publishedBy, "b@x");
  const all = await store.listWebtoons(7);
  assert.deepEqual(all.map((x) => [x.version, x.isActive]), [[3, true], [2, false], [1, false]]);
  assert.equal(all.find((x) => x.version === 2)!.supersededBy, w.id);
});

test("되돌리기: 현재 버전·없는 버전은 거절(GateError), 아무것도 바꾸지 않는다", async () => {
  const store = memoryStore();
  await store.publish(row(6, 15));
  await store.publish(row(8, 19));
  await assert.rejects(rollbackPublish(store, 7, 2, "b@x"), (e) => e instanceof GateError && /현재/.test(e.message));
  await assert.rejects(rollbackPublish(store, 7, 9, "b@x"), (e) => e instanceof GateError && (e as GateError).status === 404);
  await assert.rejects(rollbackPublish(store, 8, 1, "b@x"), (e) => e instanceof GateError && (e as GateError).status === 404);
  assert.deepEqual((await store.listWebtoons(7)).map((x) => [x.version, x.isActive]), [[2, true], [1, false]]);
});

test("웹툰 제목: 새 게시는 활성 행 제목을 이어받고, 되돌리기는 대상 버전 제목을 복사한다", async () => {
  const store = memoryStore();
  assert.equal(await inheritTitle(store, 7), null);
  await store.publish(row(6, 15, "A")); // v1
  assert.equal(await inheritTitle(store, 7), "A");
  await store.publish(row(8, 19, "B")); // v2
  assert.equal(await inheritTitle(store, 7), "B");
  const w = await rollbackPublish(store, 7, 1, "b@x");
  assert.equal(w.title, "A");
  assert.equal((await store.listWebtoons(7))[0].title, "A");
});
