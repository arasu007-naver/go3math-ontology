import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { deletePanel, draftFromManifest, insertPanel, replacePanel } from "./editDraft.ts";
import { editsBase, publishDraft, unreferencedEditKeys } from "./editPublish.ts";
import { memoryStore } from "./memoryStore.ts";
import { sharpRasterizer } from "./raster.ts";
import type { Manifest } from "./runner.ts";
import { memoryStorage } from "./server/s3.ts";

const png = async (h: number, color: string) => new Uint8Array(await sharp({ create: { width: 800, height: h, channels: 3, background: color } }).png().toBuffer());
const layer = (id: string, top: number) => ({ panelId: id, episodeNo: 1, width: 800, height: 600, top, bubbles: [], formulas: [], altText: `${id} 설명` });

async function setup() {
  const store = memoryStore();
  const storage = memoryStorage();
  await storage.put("v/panels/e1p01.png", await png(600, "#ff0000"), "image/png");
  await storage.put("v/panels/e1p02.png", await png(600, "#00ff00"), "image/png");
  await storage.put("edits/board.png", await png(600, "#1f3a2c"), "image/png");
  await storage.put("edits/note.png", await png(800, "#ffffff"), "image/png");
  const m: Manifest = {
    conceptId: 7, version: 5, scriptId: 6, bibleVersion: 2, composeVersion: "c", rasterVersion: "r", width: 800,
    episodes: [{ no: 1, height: 1320, stripKey: null, segments: [] }],
    panels: [
      { id: "e1p01", episodeNo: 1, top: 0, width: 800, height: 600, rawKey: "v/panels/e1p01.raw.png", composedKey: "v/panels/e1p01.png", altText: "e1p01 설명" },
      { id: "e1p02", episodeNo: 1, top: 720, width: 800, height: 600, rawKey: "v/panels/e1p02.raw.png", composedKey: "v/panels/e1p02.png", altText: "e1p02 설명" },
    ],
    textLayer: [layer("e1p01", 0), layer("e1p02", 720)],
    thumbnailKey: "v/thumbnail.webp",
  };
  await storage.put("v/manifest.json", JSON.stringify(m), "application/json");
  const v1 = await store.publish({ conceptId: 7, scriptId: 6, bibleVersion: 2, manifestKey: "v/manifest.json", thumbnailKey: "v/thumbnail.webp", episodeCount: 1, panelCount: 2, altTexts: {}, textLayer: m.textLayer, publishedBy: "a@x", title: "옛 제목" });
  return { store, storage, m, v1 };
}

const board = { id: "e1b01", source: "board" as const, key: "edits/board.png", rawKey: null, width: 800, height: 600, altText: "판서: 근의 공식", textLayer: null, canvas: { objects: [] } };
const note = { id: "e1n01", source: "note" as const, key: "edits/note.png", rawKey: null, width: 800, height: 800, altText: "노트: 정리", textLayer: null };

test("publishDraft: 판서·노트 추가와 삭제를 새 버전으로 게시(이전 버전 그대로, 매니페스트 자산 행 없음)", async () => {
  const { store, storage, m, v1 } = await setup();
  const before = new Map([...storage.objects].map(([k, v]) => [k, v.bytes]));
  let d = draftFromManifest(m, v1.version, "새 제목");
  d = insertPanel(d, null, board);
  d = insertPanel(d, "e1p01", note);
  d = deletePanel(d, "e1p02");
  const { webtoon, manifest } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 });
  assert.equal(webtoon.version, 2);
  assert.equal(webtoon.isActive, true);
  assert.equal(webtoon.title, "새 제목");
  assert.equal(webtoon.panelCount, 3);
  assert.equal(webtoon.episodeCount, 1);
  assert.equal(webtoon.publishedBy, "b@x");
  assert.deepEqual(webtoon.altTexts, { e1b01: "판서: 근의 공식", e1p01: "e1p01 설명", e1n01: "노트: 정리" });
  const base = editsBase("dev", 7);
  assert.equal(webtoon.manifestKey, `${base}v2/manifest.json`);
  assert.ok(webtoon.thumbnailKey?.startsWith(`${base}v2/thumbnail.`));
  assert.deepEqual(manifest.panels.map((p) => [p.id, p.top, p.rawKey, p.composedKey]), [
    ["e1b01", 0, null, "edits/board.png"],
    ["e1p01", 720, "v/panels/e1p01.raw.png", "v/panels/e1p01.png"],
    ["e1n01", 1440, null, "edits/note.png"],
  ]);
  assert.deepEqual(manifest.textLayer.map((l) => [l.panelId, l.top, l.bubbles.length, l.altText]), [["e1b01", 0, 0, "판서: 근의 공식"], ["e1p01", 720, 0, "e1p01 설명"], ["e1n01", 1440, 0, "노트: 정리"]]);
  assert.equal(manifest.episodes[0].height, 2240);
  // 세그먼트: 2,000px 이하, 패널 경계, 실제 그림 높이와 일치, 자산 행 있음
  const segs = manifest.episodes[0].segments;
  assert.deepEqual(segs.map((s) => s.panelIds), [["e1b01", "e1p01"], ["e1n01"]]);
  for (const s of segs) {
    const obj = storage.objects.get(s.key);
    assert.ok(obj, s.key);
    assert.equal((await sharp(obj.body).metadata()).height, s.height);
  }
  const assets = await store.listAssets(6);
  assert.deepEqual(assets.filter((a) => a.kind === "segment").map((a) => a.storageKey).sort(), segs.map((s) => s.key).sort());
  assert.equal(assets.filter((a) => a.kind === "thumbnail").length, 1);
  assert.equal(assets.filter((a) => a.kind === "manifest").length, 0);
  assert.deepEqual(JSON.parse(Buffer.from(storage.objects.get(webtoon.manifestKey)!.body).toString()), manifest);
  // 이전 버전: 행 비활성·파일 그대로
  const rows = await store.listWebtoons(7);
  assert.equal(rows.find((r) => r.version === 1)!.isActive, false);
  for (const [k, bytes] of before) assert.equal(storage.objects.get(k)!.bytes, bytes);
});

test("publishDraft: 기준 버전이 낡으면 409, 패널이 없으면 400 — 아무것도 게시하지 않음", async () => {
  const { store, storage, m, v1 } = await setup();
  const d = draftFromManifest(m, v1.version, null);
  await store.publish({ ...v1, publishedBy: "c@x" }); // 그사이 작업 화면 게시 → v2
  const ctx = { store, storage, rasterizer: sharpRasterizer(), env: "dev", actor: "b@x", scriptId: 6, bibleVersion: 2 };
  await assert.rejects(publishDraft({ ...ctx, draft: d }), (e: Error & { status?: number }) => e.status === 409 && /v1/.test(e.message));
  assert.equal((await store.listWebtoons(7)).length, 2);
  const d2 = { ...draftFromManifest(m, 2, null), panels: [] };
  await assert.rejects(publishDraft({ ...ctx, draft: d2 }), (e: Error & { status?: number }) => e.status === 400);
  assert.equal((await store.listWebtoons(7)).length, 2);
});

test("publishDraft: 여러 화 — 화마다 세그먼트, 첫 패널 썸네일", async () => {
  const { store, storage, m, v1 } = await setup();
  const m2: Manifest = { ...m, episodes: [...m.episodes, { no: 2, height: 600, stripKey: null, segments: [] }], panels: [m.panels[0], { ...m.panels[1], episodeNo: 2, top: 0 }], textLayer: [m.textLayer[0], { ...m.textLayer[1], episodeNo: 2, top: 0 }] };
  let d = draftFromManifest(m2, v1.version, null);
  d = insertPanel(d, "e1p02", board); // 2화 뒤
  const { manifest, webtoon } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 });
  assert.equal(webtoon.episodeCount, 2);
  assert.deepEqual(manifest.episodes.map((e) => [e.no, e.height, e.segments.map((s) => s.panelIds)]), [[1, 600, [["e1p01"]]], [2, 1320, [["e1p02", "e1b01"]]]]);
  assert.deepEqual(manifest.panels.map((p) => [p.id, p.episodeNo, p.top]), [["e1p01", 1, 0], ["e1p02", 2, 0], ["e1b01", 2, 720]]);
  assert.equal(webtoon.title, null);
});

test("publishDraft: 그림을 쓰는 사이 다른 게시가 끼면(잠금 안 확인) 409, 끼어든 게시만 남는다", async () => {
  const { store, storage, m, v1 } = await setup();
  const d = draftFromManifest(m, v1.version, null);
  const racing = { ...storage, async put(key: string, body: Uint8Array | string, ct: string) {
    await storage.put(key, body, ct);
    if (key.endsWith("manifest.json") && key.includes("/edits/")) {
      // 매니페스트를 쓴 직후 게시 행 직전에 작업 화면 게시가 끼어든다(확인과 INSERT 사이)
      const realList = store.listWebtoons.bind(store);
      await store.publish({ ...v1, publishedBy: "c@x" });
      store.listWebtoons = async (id: number) => (await realList(id)).map((w) => (w.version === 2 ? { ...w, isActive: false } : w.version === 1 ? { ...w, isActive: true } : w));
    }
  } };
  await assert.rejects(publishDraft({ store, storage: racing, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 }), (e: Error & { status?: number }) => e.status === 409);
  const rows = (await memoryRows(store));
  assert.deepEqual(rows.map((r) => [r.version, r.publishedBy]), [[2, "c@x"], [1, "a@x"]]);
});
const memoryRows = (s: ReturnType<typeof memoryStore>) => s.listWebtoons(7);

test("publishDraft: 편집 상태를 매니페스트 panel.edit 에 남겨 다음 편집에서 되살린다(앱용 rawKey 는 null)", async () => {
  const { store, storage, m, v1 } = await setup();
  let d = draftFromManifest(m, v1.version, null);
  d = insertPanel(d, null, board);
  d = replacePanel(d, "e1p02", { source: "edited", key: "edits/board.png", baseKey: "v/panels/e1p02.png", editLayer: m.textLayer[1], overlay: { objects: ["x"] }, crop: { top: 0, bottom: 0 } });
  const { manifest } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 });
  const e = manifest.panels.find((p) => p.id === "e1p02")!;
  assert.equal(e.rawKey, null);
  assert.deepEqual([e.edit?.source, e.edit?.rawKey, e.edit?.baseKey, e.edit?.overlay], ["edited", "v/panels/e1p02.raw.png", "v/panels/e1p02.png", { objects: ["x"] }]);
  assert.deepEqual(manifest.panels.find((p) => p.id === "e1b01")!.edit, { source: "board", canvas: { objects: [] } });
  assert.equal(manifest.panels.find((p) => p.id === "e1p01")!.edit, undefined);
  const again = draftFromManifest(manifest, 2, null);
  assert.equal(again.panels.find((p) => p.id === "e1p02")!.rawKey, "v/panels/e1p02.raw.png");
  assert.equal(again.panels.find((p) => p.id === "e1b01")!.source, "board");
});

test("unreferencedEditKeys: 어느 게시본·초안도 가리키지 않는 edits/{uuid}.png 만 고른다(게시 폴더 edits/v{N}/ 는 건드리지 않음)", () => {
  const b = editsBase("dev", 7);
  const u = (n: number) => `${b}${String(n).padStart(8, "0")}-0000-4000-8000-000000000000.png`;
  const manifests = [{ panels: [{ composedKey: u(1), edit: { source: "edited", baseKey: u(2) } }, { composedKey: "v/panels/e1p01.png" }] }] as unknown as Manifest[];
  const draft = { panels: [{ key: u(3), baseKey: u(4) }] } as unknown as Parameters<typeof unreferencedEditKeys>[3];
  const keys = [u(1), u(2), u(3), u(4), u(5), `${b}v6/episodes/1/seg-1.webp`, "v/panels/e1p01.png", `${editsBase("dev", 8)}${u(6).split("/").pop()}`];
  assert.deepEqual(unreferencedEditKeys(7, keys, manifests, draft, "dev"), [u(5)]);
  assert.deepEqual(unreferencedEditKeys(7, keys, manifests, null, "dev"), [u(3), u(4), u(5)]);
});

test("publishDraft: editsRoot 를 주면 게시 키가 {editsRoot}v{N}/ 로 시작한다", async () => {
  const { store, storage, m, v1 } = await setup();
  const d = insertPanel(draftFromManifest(m, v1.version, null), null, note);
  const root = "md2cartoon/cartoons/9/edits/";
  const { manifest, webtoon } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2, editsRoot: root });
  assert.ok(webtoon.manifestKey.startsWith(`${root}v2/`));
  assert.ok(manifest.thumbnailKey!.startsWith(`${root}v2/`));
  assert.ok(manifest.episodes.flatMap((e) => e.segments).every((s) => s.key.startsWith(`${root}v2/`)));
});

test("publishDraft: 고친 칠판 글은 edit.board 와 board 에 남고 다시 열면 되살아난다", async () => {
  const { store, storage, m, v1 } = await setup();
  m.panels[0].board = { kind: "text", lines: ["옛 글"] };
  let d = draftFromManifest(m, v1.version, null);
  d = replacePanel(d, "e1p01", { source: "edited", rawKey: "edits/new-raw.png", baseKey: "v/panels/e1p01.png", board: { lines: ["고친 글", "$x^2$"] } });
  const { manifest } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 });
  const p = manifest.panels.find((q) => q.id === "e1p01")!;
  assert.deepEqual(p.edit?.board, { lines: ["고친 글", "$x^2$"] });
  assert.deepEqual(p.board, { kind: "text", lines: ["고친 글", "$x^2$"] });
  assert.equal("board" in manifest.panels[1], false);
  assert.deepEqual(draftFromManifest(manifest, 2, null).panels[0].board, { lines: ["고친 글", "$x^2$"] });
});

test("publishDraft: 칠판 글 객체(items)는 게시 후 다시 열어도 그대로, board.lines 는 고친 글", async () => {
  const { store, storage, m, v1 } = await setup();
  const items = [{ text: "제목", x: 60, y: 40, fontSize: 72, color: "#ffe27a" }, { text: "  들여 쓴 줄", x: 136, y: 200, w: 300, fontSize: 36, color: "#9fd3ff" }];
  const d = replacePanel(draftFromManifest(m, v1.version, null), "e1p02", { source: "edited", key: "edits/board.png", baseKey: "v/panels/e1p02.png", board: { lines: ["제목", "들여 쓴 줄"], items } });
  const { manifest } = await publishDraft({ store, storage, rasterizer: sharpRasterizer(), env: "dev", draft: d, actor: "b@x", scriptId: 6, bibleVersion: 2 });
  assert.deepEqual(manifest.panels.find((p) => p.id === "e1p02")!.board, { kind: "text", lines: ["제목", "들여 쓴 줄"] });
  assert.deepEqual(draftFromManifest(manifest, 2, null).panels.find((p) => p.id === "e1p02")!.board, { lines: ["제목", "들여 쓴 줄"], items });
});
