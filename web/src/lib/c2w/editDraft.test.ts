import { test } from "node:test";
import assert from "node:assert/strict";
import { changeCount, cropLayer, deletePanel, draftFromManifest, draftLayout, insertEpisode, insertPanel, newPanelId, replacePanel, type DraftPanel } from "./editDraft.ts";
import type { PanelLayer } from "./layout.ts";
import type { Manifest } from "./runner.ts";

const layer = (panelId: string, episodeNo: number, bubbles: PanelLayer["bubbles"] = []): PanelLayer => ({ panelId, episodeNo, width: 800, height: 600, top: 0, bubbles, formulas: [], altText: `${panelId} 그림` });
const bubble = (y: number, h: number, text = "안녕"): PanelLayer["bubbles"][number] => ({ speaker: "teacher", kind: "speech", text, latex: [], rect: { x: 40, y, w: 300, h }, lines: [text], fontSize: 28 });

const manifest = (): Manifest => ({
  conceptId: 7, version: 3, scriptId: 6, bibleVersion: 1, composeVersion: "c", rasterVersion: "r", width: 800,
  episodes: [
    { no: 1, height: 1320, stripKey: null, segments: [] },
    { no: 2, height: 600, stripKey: null, segments: [] },
  ],
  panels: [
    { id: "e1p01", episodeNo: 1, top: 0, width: 800, height: 600, rawKey: "raw/e1p01", composedKey: "c/e1p01", altText: "첫 패널" },
    { id: "e1p02", episodeNo: 1, top: 720, width: 800, height: 600, rawKey: "raw/e1p02", composedKey: "c/e1p02", altText: "둘째 패널" },
    { id: "e2p01", episodeNo: 2, top: 0, width: 800, height: 600, rawKey: null, composedKey: "c/e2p01", altText: "2화 첫 패널" },
    { id: "e2p02", episodeNo: 2, top: 720, width: 800, height: 600, rawKey: "raw/e2p02", composedKey: null, altText: "합성 안 됨" },
  ],
  textLayer: [layer("e1p01", 1, [bubble(100, 80)]), layer("e1p02", 1), layer("e2p01", 2)],
  thumbnailKey: null,
});

const newPanel = (id: string, source: DraftPanel["source"] = "board"): Omit<DraftPanel, "episodeNo"> => ({ id, source, key: `edits/${id}.png`, rawKey: null, width: 800, height: 600, altText: "판서", textLayer: null });

test("draftFromManifest: 합성 그림이 있는 패널만, 화·텍스트 레이어·키 유지", () => {
  const d = draftFromManifest(manifest(), 3, "제목");
  assert.equal(d.baseVersion, 3);
  assert.equal(d.title, "제목");
  assert.equal(d.width, 800);
  assert.deepEqual(d.panels.map((p) => [p.id, p.episodeNo, p.source, p.key, p.rawKey]), [
    ["e1p01", 1, "published", "c/e1p01", "raw/e1p01"],
    ["e1p02", 1, "published", "c/e1p02", "raw/e1p02"],
    ["e2p01", 2, "published", "c/e2p01", null],
  ]);
  assert.equal(d.panels[0].textLayer?.bubbles.length, 1);
  assert.equal(d.panels[0].altText, "첫 패널");
});

test("insertPanel: 맨 앞은 첫 화, 그 밖은 바로 앞 패널의 화(화 경계 앞·뒤)", () => {
  let d = draftFromManifest(manifest(), 3, null);
  d = insertPanel(d, null, newPanel("e1b01"));
  d = insertPanel(d, "e1p02", newPanel("e1n01", "note"));
  d = insertPanel(d, "e2p01", newPanel("e2b01"));
  assert.deepEqual(d.panels.map((p) => [p.id, p.episodeNo]), [
    ["e1b01", 1], ["e1p01", 1], ["e1p02", 1], ["e1n01", 1], ["e2p01", 2], ["e2b01", 2],
  ]);
  assert.throws(() => insertPanel(d, "없음", newPanel("x")), /없/);
  assert.throws(() => insertPanel(d, null, newPanel("e1p01")), /이미/);
});

test("newPanelId: 겹치지 않는 e{화}{b|n}NN", () => {
  let d = draftFromManifest(manifest(), 3, null);
  const a = newPanelId(d, 1, "b");
  assert.equal(a, "e1b01");
  d = insertPanel(d, null, newPanel(a));
  assert.equal(newPanelId(d, 1, "b"), "e1b02");
  assert.equal(newPanelId(d, 2, "n"), "e2n01");
});

test("replacePanel·deletePanel: 순서 유지, 입력 불변, 없는 id 는 오류", () => {
  const d0 = draftFromManifest(manifest(), 3, null);
  const d1 = replacePanel(d0, "e1p02", { source: "edited", key: "edits/x.png", height: 400 });
  assert.equal(d1.panels[1].source, "edited");
  assert.equal(d1.panels[1].height, 400);
  assert.equal(d1.panels[1].episodeNo, 1);
  assert.equal(d0.panels[1].source, "published"); // 입력 불변
  const d2 = deletePanel(d1, "e1p01");
  assert.deepEqual(d2.panels.map((p) => p.id), ["e1p02", "e2p01"]);
  assert.throws(() => deletePanel(d2, "e1p01"), /없/);
  assert.throws(() => replacePanel(d2, "없음", {}), /없/);
});

test("cropLayer: 위·아래를 잘라내면 말풍선·수식이 올라가고, 완전히 밖이면 빠지고, 걸치면 잘린 범위로 옮겨진다", () => {
  const l: PanelLayer = { ...layer("p", 1, [bubble(200, 80, "가운데"), bubble(20, 40, "위로 사라짐"), bubble(80, 80, "위에 걸침"), bubble(520, 70, "아래 걸침")]), formulas: [{ latex: "x", x: 10, y: 300 }, { latex: "y", x: 10, y: 50 }] };
  const c = cropLayer(l, { top: 100, bottom: 50 }, 600);
  assert.equal(c.height, 450);
  const by = new Map(c.bubbles.map((b) => [b.text, b.rect]));
  assert.deepEqual(by.get("가운데"), { x: 40, y: 100, w: 300, h: 80 });
  assert.equal(by.has("위로 사라짐"), false);
  assert.deepEqual(by.get("위에 걸침"), { x: 40, y: 0, w: 300, h: 80 }); // 잘린 범위 안으로 밀어 넣는다(크기 유지)
  assert.deepEqual(by.get("아래 걸침"), { x: 40, y: 380, w: 300, h: 70 }); // 바닥 450 에 맞춘다(450-70)
  assert.deepEqual(c.formulas, [{ latex: "x", x: 10, y: 200 }]);
  assert.deepEqual(cropLayer(l, { top: 0, bottom: 0 }, 600).bubbles.length, 4);
});

test("draftLayout: 화마다 top 0 부터 간격 120, 세그먼트는 2,000px 이하·패널 경계", () => {
  let d = draftFromManifest(manifest(), 3, null);
  for (let i = 0; i < 4; i++) d = insertPanel(d, "e1p02", newPanel(newPanelId(d, 1, "n"), "note"));
  const l = draftLayout(d);
  const e1 = l.episodes.find((e) => e.no === 1)!;
  assert.equal(e1.panels.length, 6);
  assert.deepEqual(e1.panels.slice(0, 3).map((p) => p.top), [0, 720, 1440]);
  assert.equal(e1.height, 6 * 600 + 5 * 120);
  assert.equal(l.episodes.find((e) => e.no === 2)!.panels[0].top, 0);
  for (const s of l.segments) assert.ok(s.height <= 2000, `seg ${s.episodeNo}-${s.no} ${s.height}`);
  const s1 = l.segments.filter((s) => s.episodeNo === 1);
  assert.deepEqual(s1.map((s) => s.no), [1, 2, 3]);
  assert.deepEqual(s1.flatMap((s) => s.panelIds), e1.panels.map((p) => p.id)); // 모든 패널이 한 번씩
  assert.equal(s1[1].top, 1440); // 패널 경계에서 시작
});

test("changeCount: 넣기·지우기·바꾸기·제목 변경을 센다", () => {
  const m = manifest();
  let d = draftFromManifest(m, 3, null);
  assert.equal(changeCount(d, m, null), 0);
  d = insertPanel(d, null, newPanel("e1b01"));
  d = deletePanel(d, "e2p01");
  d = replacePanel(d, "e1p01", { source: "edited", key: "edits/e.png" });
  assert.equal(changeCount(d, m, null), 3);
  assert.equal(changeCount({ ...d, title: "새 제목" }, m, null), 4);
});

test("draftFromManifest: 앞선 편집 게시의 편집 상태(manifest panel.edit)를 되살려 다시 편집할 수 있다, 변경 수는 0", () => {
  const m = manifest();
  const editLayer = layer("e1p01", 1, [bubble(500, 80, "원래 자리")]);
  m.panels[0] = { ...m.panels[0], rawKey: null, composedKey: "edits/a.png", height: 500, edit: { source: "edited", rawKey: "raw/e1p01", baseKey: "c/e1p01", editLayer, overlay: { objects: [1] }, crop: { top: 100, bottom: 0 } } };
  m.panels.splice(1, 0, { id: "e1b01", episodeNo: 1, top: 0, width: 800, height: 600, rawKey: null, composedKey: "edits/b.png", altText: "판서", edit: { source: "board", canvas: { objects: [2] } } });
  const d = draftFromManifest(m, 5, null);
  const p = d.panels[0];
  assert.deepEqual([p.source, p.rawKey, p.baseKey, p.crop, p.overlay, p.editLayer?.bubbles[0].text], ["edited", "raw/e1p01", "c/e1p01", { top: 100, bottom: 0 }, { objects: [1] }, "원래 자리"]);
  assert.deepEqual([d.panels[1].source, d.panels[1].canvas], ["board", { objects: [2] }]);
  assert.equal(changeCount(d, m, null), 0);
  assert.equal(changeCount(replacePanel(d, "e1b01", { key: "edits/c.png" }), m, null), 1);
});

test("insertEpisode: 새 패널의 화 번호를 insertPanel 과 같게 정한다(1화를 다 지운 뒤 맨 앞 추가도 id 와 화가 맞다)", () => {
  let d = draftFromManifest(manifest(), 3, null);
  d = deletePanel(deletePanel(d, "e1p01"), "e1p02");
  assert.equal(insertEpisode(d, null), 2);
  const id = newPanelId(d, insertEpisode(d, null), "b");
  const after = insertPanel(d, null, newPanel(id));
  assert.deepEqual([after.panels[0].id, after.panels[0].episodeNo], ["e2b01", 2]);
  assert.equal(insertEpisode(d, "e2p01"), 2);
  assert.equal(insertEpisode(draftFromManifest(manifest(), 3, null), null), 1);
});

test("cropLayer drop: 잘림선에 걸친 말풍선은 옮기지 않고 뺀다(그림이 그냥 잘리는 경우)", () => {
  const l = layer("p", 1, [bubble(10, 80, "위에 걸침"), bubble(200, 80, "안쪽"), bubble(540, 80, "아래 걸침")]);
  const c = cropLayer(l, { top: 50, bottom: 50 }, 600, "drop");
  assert.deepEqual(c.bubbles.map((b) => [b.text, b.rect.y]), [["안쪽", 150]]);
});

test("draftFromManifest: 글 판서는 board.lines, 이미지 판서·일반 패널은 board 없음", () => {
  const m = manifest();
  m.panels[0].board = { kind: "text", lines: ["1단계", "$x^2$"] };
  m.panels[1].board = { kind: "image", caption: "그림" };
  const d = draftFromManifest(m, 3, null);
  assert.deepEqual(d.panels[0].board, { lines: ["1단계", "$x^2$"] });
  assert.equal(d.panels[1].board, undefined);
  assert.equal(d.panels[2].board, undefined);
});

test("draftFromManifest: edited 패널은 edit.board 우선", () => {
  const m = manifest();
  m.panels[0].board = { kind: "text", lines: ["고침"] };
  m.panels[0].edit = { source: "edited", rawKey: "raw/new", baseKey: "c/old", board: { lines: ["고침"] } };
  m.panels[1].board = { kind: "text", lines: ["원래"] };
  m.panels[1].edit = { source: "edited", rawKey: "raw/e1p02", baseKey: "c/old2" };
  const d = draftFromManifest(m, 3, null);
  assert.deepEqual(d.panels[0].board, { lines: ["고침"] });
  assert.deepEqual(d.panels[1].board, { lines: ["원래"] });
});
