import { test } from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, DEFAULT_BIBLE, VIEWS, backgroundOf, castText, pickReferences, sheetSpecs, validateBible, type Bible, type SheetImage } from "./bible.ts";
import { approveBible, bibleGeneratePlan, loadBibleForRender, memoryBibleStore, runBible, type BibleCtx } from "./bibleRunner.ts";
import { GateError, panelHash, reviewScript, runRender, runScriptStage } from "./runner.ts";
import { memoryStorage } from "./server/s3.ts";
import { parseCli } from "./cli.ts";
import { loadProvidedImages } from "./server/bibleImages.ts";
import { ctxOf, fakeImage, fakeText, memoryStore, PLAIN_BIBLE, rawConcept } from "./testkit.ts";
import type { ImageRequest } from "./types.ts";

// §8 캐릭터 바이블·참조 시트. 이미지 API 는 가짜(유료 호출 0).
const NSHEETS = DEFAULT_BIBLE.characters.length * VIEWS.length + BACKGROUNDS.length;

function bctx(over: Partial<BibleCtx> = {}) {
  const store = memoryBibleStore();
  const storage = memoryStorage();
  const image = fakeImage((_r, n) => ({ png: new Uint8Array([137, 80, n & 255, n >> 8]) })); // 실제 모델처럼 호출마다 다른 그림
  const reqs: ImageRequest[] = [];
  const spy = { ...image, async generate(r: ImageRequest) { reqs.push(r); return image.generate(r); } };
  const ctx: BibleCtx = { jobRunId: "bible-1", env: "dev", store, image: spy, storage, pricing: ctxOf().pricing, ...over };
  return { ctx, store, storage, reqs };
}

test("기본 바이블(D4): 학생 2 + 선생님, 스크립트와 같은 id, 형식 오류 없음", () => {
  assert.deepEqual(validateBible(DEFAULT_BIBLE), []);
  assert.deepEqual(DEFAULT_BIBLE.characters.map((c) => c.id), ["seoyeon", "minjun", "teacher"]);
  const bad = structuredClone(DEFAULT_BIBLE) as Bible;
  bad.characters[1].id = "seoyeon";
  delete (bad.characters[0].expressions as Record<string, string>)["당황"];
  const e = validateBible(bad);
  assert.ok(e.some((x) => x.includes("겹칩니다")) && e.some((x) => x.includes("당황")));
  assert.deepEqual(validateBible(null), ["bible 은 { characters: [], style: {} } 형식입니다."]);
});

test("시트 명세: 인물마다 정면·측면·3/4·전신·표정, 배경 4장. 정면 외에는 정면을 참조", () => {
  const specs = sheetSpecs(PLAIN_BIBLE);
  assert.equal(specs.length, NSHEETS);
  assert.ok(specs.filter((s) => s.characterId).every((s) => (s.view === "front" ? s.dependsOn === null : s.dependsOn === `${s.characterId}:front`)));
  assert.ok(specs.every((s) => s.prompt.includes("글자·숫자·수식·말풍선 그리지 않음")));
  assert.equal(specs.find((s) => s.key === "seoyeon:expressions")!.aspect, "4:1");
  assert.match(specs.find((s) => s.key === "minjun:front")!.prompt, /안경/);
});

test("bible 생성: 시트 전부 저장, 정면 다음 시트는 정면 이미지를 참조로, 미승인 새 버전", async () => {
  const { ctx, store, storage, reqs } = bctx();
  const r = await runBible(ctx, PLAIN_BIBLE);
  assert.equal(r.refused, undefined);
  assert.equal(r.version, 1);
  assert.equal(r.generated.length, NSHEETS);
  assert.equal(r.apiCalls, NSHEETS);
  const row = (await store.get(1))!;
  assert.equal(row.sheets.length, NSHEETS);
  assert.equal(row.approvedBy, null);
  assert.ok(row.sheets.every((s) => storage.objects.has(s.storageKey) && s.storageKey.startsWith("webtoon/dev/bible/v1/")));
  assert.equal(reqs.find((q) => q.panelId === "bible:seoyeon:front")!.references!.length, 0);
  assert.equal(reqs.find((q) => q.panelId === "bible:seoyeon:side")!.references!.length, 1);
  assert.ok(store.calls.every((c) => c.conceptId === null && c.promptVersion === "c2w-bible-v1"));
});

test("bible 재실행: 같은 내용이면 해시로 재사용(호출 0), --regen 키만 다시 그리고 그 인물의 의존 시트도 다시", async () => {
  const { ctx, store } = bctx();
  await runBible(ctx, PLAIN_BIBLE);
  const again = await runBible(ctx, PLAIN_BIBLE); // 미승인 v1 을 이어서
  assert.equal(again.version, 1);
  assert.equal(again.apiCalls, 0);
  assert.equal(again.reused.length, NSHEETS);
  await approveBible(store, 1, "tester@x");
  assert.match((await runBible(ctx, PLAIN_BIBLE)).refused!, /이미 승인/);
  const regen = await runBible(ctx, PLAIN_BIBLE, { regen: ["minjun:front"] });
  assert.equal(regen.version, 2);
  assert.deepEqual(regen.generated.sort(), VIEWS.map((v) => `minjun:${v}`).sort()); // 정면이 바뀌면 같은 인물의 나머지도
  assert.equal(regen.reused.length, NSHEETS - VIEWS.length);
  assert.match((await runBible(ctx, PLAIN_BIBLE, { regen: ["nobody:front"] })).refused!, /없는 시트 키/);
});

test("bible 실패: 정면이 막히면 그 인물 시트는 건너뛰고, 시트가 빠진 버전은 승인 거부", async () => {
  const image = fakeImage((r) => (r.panelId === "bible:teacher:front" ? { png: null, error: "no_image" } : {}));
  const { ctx, store } = bctx({ image });
  const r = await runBible(ctx, PLAIN_BIBLE);
  assert.equal(r.failed.length, VIEWS.length);
  assert.ok(r.failed.some((f) => f.error.includes("참조 시트 없음")));
  await assert.rejects(approveBible(store, 1, "tester@x"), (e: unknown) => e instanceof GateError && /teacher:front/.test(e.message));
  // 안전 거부는 프롬프트를 한 번 완화해 다시
  let n = 0;
  const soft = fakeImage((q) => (q.panelId === "bible:bg:outdoor" && n++ === 0 ? { png: null, error: "safety_block" } : {}));
  const s = await runBible(bctx({ image: soft }).ctx, PLAIN_BIBLE);
  assert.equal(s.failed.length, 0);
  assert.equal(s.apiCalls, NSHEETS + 1);
});

test("bible 거부: 이미지 어댑터 없음·형식 오류는 버전을 만들지 않는다", async () => {
  const { ctx, store } = bctx({ image: null });
  assert.match((await runBible(ctx, PLAIN_BIBLE)).refused!, /이미지 어댑터/);
  const bad = structuredClone(PLAIN_BIBLE) as Bible;
  bad.characters[0].hair = "";
  assert.match((await runBible(bctx().ctx, bad)).refused!, /hair/);
  assert.equal(store.rows.length, 0);
});

test("웹 바이블 생성 plan: off / mock / 실행 중 / 같은 내용 승인됨 / 미승인 이어서 / 새로 생성", () => {
  const base = { mode: "models" as const, running: false, latest: null, contentHash: "h", sheets: 10, perImage: 0.05 };
  assert.match(bibleGeneratePlan({ ...base, mode: "off" }).reason!, /꺼져 있습니다/);
  const mock = bibleGeneratePlan({ ...base, mode: "mock" });
  assert.equal(mock.allowed, false);
  assert.match(mock.reason!, /모킹 모드에서는 바이블 시트를 만들지 않습니다/);
  assert.equal(bibleGeneratePlan({ ...base, running: true }).reason, "바이블 시트를 생성 중입니다.");
  const done = bibleGeneratePlan({ ...base, latest: { version: 3, contentHash: "h", approvedBy: "a" } });
  assert.equal(done.allowed, false);
  assert.equal(done.reason, "같은 내용의 v3 이 이미 승인되어 있습니다.");
  const resume = bibleGeneratePlan({ ...base, latest: { version: 2, contentHash: "h", approvedBy: null } });
  assert.deepEqual([resume.allowed, resume.resumeVersion, resume.estimateUsd], [true, 2, 0.5]);
  const fresh = bibleGeneratePlan({ ...base, latest: { version: 2, contentHash: "other", approvedBy: "a" } });
  assert.deepEqual([fresh.allowed, fresh.resumeVersion], [true, null]);
});

test("참조 고르기: 등장 인물마다 전신·정면, 최대 4장, 남으면 배경", () => {
  const sheets: SheetImage[] = sheetSpecs(PLAIN_BIBLE).map((s) => ({ key: s.key, characterId: s.characterId, view: s.view, mimeType: "image/png", data: new Uint8Array(1), sha256: s.key }));
  assert.deepEqual(pickReferences(sheets, ["seoyeon"], "교실 칠판 앞").map((s) => s.key), ["seoyeon:full_body", "seoyeon:front", "bg:blackboard"]);
  assert.deepEqual(pickReferences(sheets, ["seoyeon", "minjun", "teacher"], "교실").map((s) => s.key), ["seoyeon:full_body", "minjun:full_body", "teacher:full_body", "seoyeon:front"]);
  assert.deepEqual(pickReferences(sheets, ["ghost"], "운동장").map((s) => s.key), ["bg:outdoor"]);
  assert.equal(backgroundOf("책상 위 노트"), "desk");
  assert.match(castText(PLAIN_BIBLE, ["minjun", "ghost"]), /민준.*안경/);
});

test("렌더: 승인된 바이블만 쓰고, 패널마다 등장 인물 시트를 참조로, 바이블이 바뀌면 panel_hash 가 바뀐다", async () => {
  const { ctx: b, store: bs, storage } = bctx();
  await runBible(b, PLAIN_BIBLE);
  assert.equal(await loadBibleForRender(bs, storage), null); // 미승인은 렌더에 안 씀
  await approveBible(bs, 1, "tester@x");
  const bible = (await loadBibleForRender(bs, storage))!;
  assert.equal(bible.version, 1);
  assert.equal(bible.sheets!.length, NSHEETS);

  const reqs: ImageRequest[] = [];
  const img = fakeImage((r) => (reqs.push(r), {}));
  const store = memoryStore();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, bible });
  await runScriptStage(ctx, rawConcept());
  await reviewScript(store, 101, "approve", "tester@x");
  await runRender(ctx, 101);
  const sb = store.scripts[0].storyboard;
  for (const p of sb.episodes[0].panels) {
    const q = reqs.find((x) => x.panelId === p.id)!;
    assert.ok(q.references!.length <= 4);
    for (const c of p.characters) assert.ok(q.references!.some((r) => sheetsOf(bible).get(c.id)?.has(r.data)), `${p.id} ${c.id}`);
    assert.match(q.prompt, /\[화풍\]/);
  }
  const p0 = sb.episodes[0].panels[0];
  assert.notEqual(panelHash(p0, bible.hash, "m"), panelHash(p0, "none", "m"));
});
const sheetsOf = (b: NonNullable<Awaited<ReturnType<typeof loadBibleForRender>>>) => {
  const m = new Map<string, Set<Uint8Array>>();
  for (const s of b.sheets ?? []) if (s.characterId) m.set(s.characterId, (m.get(s.characterId) ?? new Set()).add(s.data));
  return m;
};

test("CLI bible: 범위 없이 실행, --regen·--bible-file 은 bible 에서만, --write 는 --call-models 와 함께", () => {
  const ok = parseCli(["bible"]);
  assert.ok(ok.ok && ok.opts.command === "bible" && ok.opts.regen.length === 0);
  const r = parseCli(["bible", "--call-models", "--write", "--regen", "seoyeon:front, minjun:side", "--bible-file", "b.json"]);
  assert.ok(r.ok && r.opts.regen.length === 2 && r.opts.bibleFile === "b.json");
  assert.equal((parseCli(["bible", "--write"]) as { exit: number }).exit, 2);
  assert.equal((parseCli(["render", "--ids", "1", "--regen", "x:y"]) as { exit: number }).exit, 2);
  assert.equal((parseCli(["bible", "--env", "prod", "--call-models"]) as { exit: number }).exit, 2);
});

test("사람이 준 전신 그림: 기본 바이블은 세 인물 모두 referenceImage 가 있고 파일이 있다", () => {
  const provided = loadProvidedImages(DEFAULT_BIBLE);
  assert.deepEqual(Object.keys(provided).sort(), DEFAULT_BIBLE.characters.map((c) => c.referenceImage!).sort());
  for (const b of Object.values(provided)) assert.deepEqual([...b.slice(0, 4)], [137, 80, 78, 71]); // PNG
  const bad = structuredClone(DEFAULT_BIBLE) as Bible;
  bad.characters[0].referenceImage = "../secret.png";
  assert.ok(validateBible(bad).some((x) => x.includes("referenceImage")));
});

test("사람이 준 전신 그림: 시트 명세에서 전신이 맨 앞(호출 없음), 나머지 시트는 그 전신을 참조", () => {
  const specs = sheetSpecs(DEFAULT_BIBLE);
  assert.equal(specs.length, NSHEETS);
  for (const c of DEFAULT_BIBLE.characters) {
    const mine = specs.filter((s) => s.characterId === c.id);
    assert.equal(mine[0].key, `${c.id}:full_body`);
    assert.equal(mine[0].provided, c.referenceImage);
    assert.equal(mine[0].dependsOn, null);
    assert.ok(mine.slice(1).every((s) => s.dependsOn === `${c.id}:full_body` && !s.provided && /전신 참조 그림/.test(s.prompt)));
  }
});

test("사람이 준 전신 그림: 그대로 저장하고 다른 시트의 참조로 넣는다. 없으면 실패, 다시 돌리면 재사용", async () => {
  const given = Object.fromEntries(DEFAULT_BIBLE.characters.map((c, i) => [c.referenceImage!, new Uint8Array([137, 80, 78, 71, 200 + i])]));
  const { ctx, store, storage, reqs } = bctx();
  const r = await runBible(ctx, DEFAULT_BIBLE, { provided: given });
  assert.deepEqual(r.provided.sort(), ["minjun:full_body", "seoyeon:full_body", "teacher:full_body"]);
  assert.equal(r.generated.length, NSHEETS - 3);
  assert.equal(r.apiCalls, NSHEETS - 3);
  assert.ok(!reqs.some((q) => q.panelId.endsWith(":full_body")));
  const row = (await store.get(r.version!))!;
  const tf = row.sheets.find((s) => s.key === "teacher:full_body")!;
  assert.deepEqual(storage.objects.get(tf.storageKey)!.body, given["assets/c2w/characters/teacher.png"]);
  assert.deepEqual(reqs.find((q) => q.panelId === "bible:teacher:front")!.references![0].data, given["assets/c2w/characters/teacher.png"]);
  await approveBible(store, r.version!, "tester@x"); // 시트가 모두 있으므로 승인된다

  const again = await runBible(bctx({ store, storage }).ctx, DEFAULT_BIBLE, { provided: given });
  assert.match(again.refused!, /이미 승인/);

  const missing = await runBible(bctx().ctx, DEFAULT_BIBLE, { provided: {} });
  assert.ok(missing.failed.some((f) => f.key === "minjun:full_body" && /참조 이미지 없음/.test(f.error)));
  assert.ok(missing.failed.some((f) => f.key === "minjun:front" && /참조 시트 없음/.test(f.error)));
});
