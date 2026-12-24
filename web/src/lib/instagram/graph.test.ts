import assert from "node:assert/strict";
import { test } from "node:test";
import { createGraphClient, InstagramError, mockGraphClient } from "./graph.ts";

const TOKEN = "SECRET_TOKEN_123";
type Req = { url: string; method: string; headers: Record<string, string>; body?: string };
function setup(status: string[] = ["IN_PROGRESS", "FINISHED"], failItem = false) {
  const reqs: Req[] = [];
  let item = 0, st = 0;
  const fetch = async (url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}) => {
    reqs.push({ url, method: init.method ?? "GET", headers: init.headers ?? {}, body: init.body });
    const j = (o: unknown, ok = true, s = 200) => ({ ok, status: s, json: async () => o });
    if (url.includes("fields=status_code")) return j({ status_code: status[Math.min(st++, status.length - 1)] });
    if (url.includes("fields=permalink")) return j({ permalink: "https://www.instagram.com/p/X/" });
    if (url.endsWith("/media_publish")) return j({ id: "M1" });
    if (url.endsWith("/U/media")) {
      if (failItem) return j({ error: { message: "bad image" } }, false, 400);
      return j({ id: init.body?.includes("CAROUSEL") ? "C1" : `I${++item}` });
    }
    return j({}, false, 404);
  };
  const client = createGraphClient({ baseUrl: "https://g.test/v1", userId: "U", token: TOKEN, fetch, pollMs: 0, sleep: async () => {} });
  return { reqs, client };
}
const slides = [1, 2, 3].map((i) => ({ imageUrl: `https://img/${i}.jpg`, altText: `alt${i}` }));

test("호출 순서와 본문", async () => {
  const { reqs, client } = setup();
  const r = await client.publishCarousel({ slides, caption: "cap", isAiGenerated: true });
  assert.deepEqual(r, { containerId: "C1", mediaId: "M1", permalink: "https://www.instagram.com/p/X/" });
  const seq = reqs.map((q) => `${q.method} ${q.url.replace("https://g.test/v1", "")}`);
  assert.deepEqual(seq, ["POST /U/media", "POST /U/media", "POST /U/media", "POST /U/media", "GET /C1?fields=status_code", "GET /C1?fields=status_code", "POST /U/media_publish", "GET /M1?fields=permalink"]);
  const p = (i: number) => new URLSearchParams(reqs[i].body);
  assert.equal(p(0).get("is_carousel_item"), "true");
  assert.equal(p(0).get("image_url"), "https://img/1.jpg");
  assert.equal(p(0).get("alt_text"), "alt1");
  assert.equal(p(3).get("media_type"), "CAROUSEL");
  assert.equal(p(3).get("children"), "I1,I2,I3");
  assert.equal(p(3).get("is_ai_generated"), "true");
  assert.equal(p(3).get("caption"), "cap");
  assert.equal(p(0).get("caption"), null);
  assert.equal(p(6).get("creation_id"), "C1");
  for (const q of reqs) {
    assert.equal(q.headers.Authorization, `Bearer ${TOKEN}`);
    assert.ok(!q.url.includes(TOKEN) && !(q.body ?? "").includes(TOKEN));
  }
});
test("status ERROR → publish 안 부름", async () => {
  const { reqs, client } = setup(["ERROR"]);
  await assert.rejects(client.publishCarousel({ slides, caption: "c", isAiGenerated: true }), (e: unknown) => e instanceof InstagramError && e.step === "status");
  assert.ok(!reqs.some((q) => q.url.endsWith("media_publish")));
});
test("item 400 → step=item, 토큰 미포함", async () => {
  const { client } = setup(undefined, true);
  await assert.rejects(client.publishCarousel({ slides, caption: "c", isAiGenerated: true }), (e: unknown) => e instanceof InstagramError && e.step === "item" && e.message.includes("bad image") && !e.message.includes(TOKEN));
});
// 첫 item 호출이 errors 를 차례로 돌려준 뒤 성공한다. publishFail 이면 media_publish 가 500
function flaky(errors: { status: number; error: Record<string, unknown> }[], publishFail = false) {
  let items = 0, publishes = 0;
  const j = (o: unknown, ok = true, status = 200) => ({ ok, status, json: async () => o });
  const client = createGraphClient({
    baseUrl: "https://g.test/v1", userId: "U", token: TOKEN, pollMs: 0, sleep: async () => {},
    fetch: async (url, init) => {
      if (url.endsWith("/media_publish")) { publishes++; return publishFail ? j({}, false, 500) : j({ id: "M1" }); }
      if (url.includes("fields=")) return j({ status_code: "FINISHED" });
      if (init?.body?.includes("CAROUSEL")) return j({ id: "C1" });
      const e = errors[items++];
      return e ? j({ error: e.error }, false, e.status) : j({ id: `I${items}` });
    },
  });
  return { run: () => client.publishCarousel({ slides, caption: "c", isAiGenerated: true }), items: () => items, publishes: () => publishes };
}
const fetchFail = { status: 400, error: { code: 9004, message: "Only photo or video can be accepted as media type." } };

test("이미지 내려받기 일시 실패(9004)는 다시 시도해 게시한다", async () => {
  const f = flaky([fetchFail, fetchFail]);
  assert.equal((await f.run()).mediaId, "M1");
  assert.equal(f.items(), 5);
});

test("9004 가 계속되면 3번 만에 멈추고 슬라이드 번호를 알린다", async () => {
  const f = flaky([fetchFail, fetchFail, fetchFail]);
  await assert.rejects(f.run(), (e: InstagramError) => e.step === "item" && /^슬라이드 1: Only photo/.test(e.message));
  assert.equal(f.items(), 3);
  assert.equal(f.publishes(), 0);
});

test("권한 오류는 재시도하지 않고, 게시 단계는 500 이어도 한 번만 부른다", async () => {
  const denied = flaky([{ status: 400, error: { code: 10, message: "no permission" } }]);
  await assert.rejects(denied.run(), /no permission/);
  assert.equal(denied.items(), 1);
  const pub = flaky([], true);
  await assert.rejects(pub.run(), (e: InstagramError) => e.step === "publish");
  assert.equal(pub.publishes(), 1);
});

test("mock 클라이언트", async () => {
  const m = mockGraphClient();
  const r = await m.publishCarousel({ slides, caption: "c", isAiGenerated: true });
  assert.match(r.permalink!, /^https:\/\/www\.instagram\.com\/p\/MOCK/);
  assert.equal(m.calls.length, 6);
});
