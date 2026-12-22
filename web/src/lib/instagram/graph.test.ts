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
test("mock 클라이언트", async () => {
  const m = mockGraphClient();
  const r = await m.publishCarousel({ slides, caption: "c", isAiGenerated: true });
  assert.match(r.permalink!, /^https:\/\/www\.instagram\.com\/p\/MOCK/);
  assert.equal(m.calls.length, 6);
});
