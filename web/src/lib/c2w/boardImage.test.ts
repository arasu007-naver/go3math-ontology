import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { fetchBoardImage, isBlockedAddress } from "./boardImage.ts";
import { sharpRasterizer } from "./raster.ts";
import { TINY_PNG } from "./testkit.ts";

test("내부망 주소 거절", () => {
  for (const ip of ["::ffff:7f00:1", "::ffff:a00:1", "::7f00:1", "64:ff9b::7f00:1", "2002:7f00:1::", "198.18.0.1", "192.0.0.8", "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.0.5", "169.254.169.254", "0.0.0.0", "::1", "fc00::1", "fd12::3", "fe80::1", "::ffff:127.0.0.1", "100.64.0.1"]) assert.ok(isBlockedAddress(ip), ip);
  for (const ip of ["8.8.8.8", "172.32.0.1", "1.1.1.1", "2606:4700::1111"]) assert.ok(!isBlockedAddress(ip), ip);
});

const pngDataUri = `data:image/png;base64,${Buffer.from(TINY_PNG).toString("base64")}`;
const okLookup = async () => [{ address: "93.184.216.34", family: 4 }];

test("이미지 받기: data:, 스킴·주소·형식·크기·리다이렉트 제한", async () => {
  const d = await fetchBoardImage(pngDataUri);
  assert.ok("bytes" in d && d.bytes.length === TINY_PNG.length);
  assert.match((await fetchBoardImage("data:text/plain;base64,aGk=") as { error: string }).error, /image/);
  assert.match((await fetchBoardImage("ftp://x/a.png") as { error: string }).error, /scheme/);
  assert.match((await fetchBoardImage("https://int.example/a.png", { lookup: async () => [{ address: "10.0.0.2", family: 4 }] }) as { error: string }).error, /blocked/);
  const img = (type = "image/png", body: Uint8Array = TINY_PNG) => new Response(Buffer.from(body), { status: 200, headers: { "content-type": type } });
  const ok = await fetchBoardImage("https://ex.com/a.png", { lookup: okLookup, fetch: async () => img() });
  assert.ok("bytes" in ok);
  assert.match((await fetchBoardImage("https://ex.com/a", { lookup: okLookup, fetch: async () => img("text/html") }) as { error: string }).error, /image/);
  assert.match((await fetchBoardImage("https://ex.com/a.svg", { lookup: okLookup, fetch: async () => img("image/svg+xml") }) as { error: string }).error, /image/); // png·jpeg·gif·webp 만
  assert.match((await fetchBoardImage("http://[::ffff:127.0.0.1]/a.png", { fetch: async () => img() }) as { error: string }).error, /blocked/);
  assert.match((await fetchBoardImage("https://ex.com/a.png", { lookup: okLookup, maxBytes: 10, fetch: async () => img() }) as { error: string }).error, /large/);
  // 리다이렉트 대상도 다시 검사한다
  const calls: string[] = [];
  const redirectToInternal = await fetchBoardImage("https://ex.com/a.png", {
    lookup: async (h: string) => [{ address: h === "ex.com" ? "93.184.216.34" : "127.0.0.1", family: 4 }],
    fetch: async (u: string) => (calls.push(u), new Response(null, { status: 302, headers: { location: "http://evil.local/x.png" } })),
  });
  assert.match((redirectToInternal as { error: string }).error, /blocked/);
  assert.deepEqual(calls, ["https://ex.com/a.png"]);
  const loop = await fetchBoardImage("https://ex.com/a.png", { lookup: okLookup, fetch: async () => new Response(null, { status: 302, headers: { location: "https://ex.com/a.png" } }) });
  assert.match((loop as { error: string }).error, /redirect/);
});

test("칠판 그리기: 패널 크기 그대로, 글이 넘치면 overflow", async () => {
  const r = sharpRasterizer();
  const t = await r.board({ panelId: "p", width: 1600, height: 1200, kind: "text", lines: ["1단계: 키워드 파악", "2단계: 전략 수립 $x^2$"] });
  assert.deepEqual(await sharp(t.png).metadata().then((m) => [m.width, m.height]), [1600, 1200]);
  assert.equal(t.overflow, false);
  const many = await r.board({ panelId: "p", width: 1600, height: 400, kind: "text", lines: Array.from({ length: 30 }, (_, i) => `${i + 1}단계: 아주 긴 설명 문장이 들어갑니다`) });
  assert.equal(many.overflow, true);
  // 칠판 면은 짙은 녹색(가운데 픽셀)
  const { data } = await sharp(t.png).extract({ left: 800, top: 1100, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  assert.ok(data[1] > data[0] && data[1] > data[2] && data[1] < 120, `rgb ${[...data]}`);
  const im = await r.board({ panelId: "p", width: 1600, height: 1200, kind: "image", image: await sharp({ create: { width: 300, height: 200, channels: 3, background: "#ffffff" } }).png().toBuffer(), caption: "그림A" });
  assert.equal(im.overflow, false);
  const empty = await r.board({ panelId: "p", width: 1600, height: 1200, kind: "image", image: null, caption: "그림A" });
  assert.ok(empty.png.length > 0);
});

test("렌더: 판서 패널은 이미지 모델 없이 칠판을 그리고, 이미지 받기 실패는 표시 후 다음 렌더에 다시 받는다", async () => {
  const { buildManuscript } = await import("./manuscript.ts");
  const { runScriptStage, reviewScript, runRender } = await import("./runner.ts");
  const { memoryStorage } = await import("./server/s3.ts");
  const { ctxOf, fakeImage, fakeText, memoryStore, rawConcept } = await import("./testkit.ts");
  const cs = [{ title: "A", statement: "a" }, { title: "B", statement: "b" }];
  const ms = `${buildManuscript("steps", cs)}\n<img src="https://ex.com/a.png" alt="A"> ![B](https://ex.com/b.png)`;
  const store = memoryStore();
  let failFirstNormal = true;
  const img = fakeImage((r) => (failFirstNormal && r.panelId === "e1p01" ? { png: null, error: "boom" } : {}));
  let failB = true;
  const fetched: string[] = [];
  const fetchImage = async (src: string) => {
    fetched.push(src);
    return src.endsWith("b.png") && failB ? { error: "http:404" } : { bytes: TINY_PNG, mime: "image/png" };
  };
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, storage: memoryStorage(), rasterizer: sharpRasterizer(), fetchImage });
  await runScriptStage(ctx, rawConcept(), { manuscript: ms });
  await reviewScript(store, 101, "approve", "tester@x");
  const panels = store.scripts[0].storyboard.episodes[0].panels;
  const boards = panels.filter((p) => p.board);
  assert.equal(boards.length, 3); // 글 판서 1 + 이미지 2
  assert.ok(!panels[0].board);
  const r = await runRender(ctx, 101);
  assert.equal(img.count, panels.length - boards.length); // 판서 패널은 이미지 모델을 부르지 않는다
  for (const b of boards) assert.ok(!img.byPanel.has(b.id));
  const bPanel = boards.find((p) => p.board!.image === 2)!.id;
  assert.deepEqual(r.boardFlagged.map((f) => f.panelId), [bPanel]);
  assert.ok(r.reasons.includes("human_review"));
  assert.deepEqual(r.failedPanels.map((f) => f.panelId), ["e1p01"]); // 이미지 모델 실패만 failed
  assert.equal(r.status, "script_approved");
  // 다시 렌더: 성공한 판서는 재사용, 실패했던 이미지는 다시 받는다
  failB = false;
  failFirstNormal = false;
  fetched.length = 0;
  const r2 = await runRender(ctx, 101);
  assert.deepEqual(fetched, ["https://ex.com/b.png"]);
  assert.ok(r2.rendered.includes(bPanel) && r2.rendered.includes("e1p01"));
  for (const b of boards.filter((p) => p.id !== bPanel)) assert.ok(r2.reused.includes(b.id));
  assert.deepEqual(r2.boardFlagged, []);
  assert.equal(r2.status, "rendered");
});

test("렌더: 이미지 받기 첫 실패는 rendered 로 넘어가지 않아 다시 렌더할 수 있고, 두 번째 실패는 빈 칠판으로 넘어간다", async () => {
  const { buildManuscript } = await import("./manuscript.ts");
  const { runScriptStage, reviewScript, runRender } = await import("./runner.ts");
  const { memoryStorage } = await import("./server/s3.ts");
  const { ctxOf, fakeImage, fakeText, memoryStore, rawConcept } = await import("./testkit.ts");
  const ms = `${buildManuscript("list", [{ title: "A", statement: "a" }, { title: "B", statement: "b" }])}\n![x](https://ex.com/x.png)`;
  const store = memoryStore();
  const img = fakeImage();
  const ctx = ctxOf(store, fakeText("gemini"), fakeText("claude"), { image: img, storage: memoryStorage(), rasterizer: sharpRasterizer(), fetchImage: async () => ({ error: "http:500" }) });
  await runScriptStage(ctx, rawConcept(), { manuscript: ms });
  await reviewScript(store, 101, "approve", "tester@x");
  const r = await runRender(ctx, 101);
  assert.equal(r.status, "script_approved");
  assert.equal(r.boardFlagged.length, 1);
  assert.ok(r.reasons.includes("image_failed"));
  const calls = img.count;
  const r2 = await runRender(ctx, 101);
  assert.equal(img.count, calls); // 일반 패널은 재사용
  assert.equal(r2.status, "rendered"); // 다시 실패하면 빈 칠판으로 확정
  assert.equal(r2.boardFlagged.length, 1);
  assert.ok(r2.reasons.includes("human_review"));
});
