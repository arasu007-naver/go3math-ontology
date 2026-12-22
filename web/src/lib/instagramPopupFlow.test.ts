import assert from "node:assert/strict";
import { test } from "node:test";
import { handleInstagramMessage, runInstagramCallback } from "./instagramPopupFlow.ts";
import { INSTAGRAM_OAUTH_MESSAGE_TYPE, type InstagramTokenResult } from "./instagramOAuthTypes.ts";

const token: InstagramTokenResult = { accessToken: "T", tokenType: "bearer", expiresIn: null, obtainedAt: 1 };
const resp = (ok: boolean, body: unknown, status = ok ? 200 : 502) => async () => ({ ok, status, json: async () => body });

function setup(opts: { opener?: boolean; exchange: ReturnType<typeof resp>; search?: string }) {
  const msgs: unknown[] = [];
  const order: string[] = [];
  const opener = opts.opener === false ? null : { closed: false, postMessage: (m: unknown) => { msgs.push(m); order.push("post"); } };
  const run = () => runInstagramCallback({ search: opts.search ?? "?code=c&state=s", exchange: opts.exchange, opener, origin: "http://x", close: () => order.push("close") });
  return { msgs, order, run };
}

test("callback success with opener: postMessage then close (no token shown by outcome)", async () => {
  const t = setup({ exchange: resp(true, { token }) });
  const out = await t.run();
  assert.deepEqual(out, { status: "success", hasOpener: true });
  assert.deepEqual(t.order, ["post", "close"]);
  assert.deepEqual(t.msgs[0], { type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ok: true, token });
});

test("callback success without opener: no close", async () => {
  const t = setup({ opener: false, exchange: resp(true, { token }) });
  assert.deepEqual(await t.run(), { status: "success", hasOpener: false });
  assert.deepEqual(t.order, []);
});

test("callback failure: never closes, reports error", async () => {
  const t = setup({ exchange: resp(false, { error: "boom" }) });
  const out = await t.run();
  assert.equal(out.status, "error");
  assert.equal(out.status === "error" && out.error, "boom");
  assert.deepEqual(t.order, ["post"]);
  const miss = await setup({ exchange: resp(true, { token }), search: "" }).run();
  assert.equal(miss.status, "error");
});

test("modal: ok:true closes open popup and yields token; closed popup untouched", () => {
  let closed = 0;
  const popup = { closed: false, close: () => { closed++; } };
  const r = handleInstagramMessage({ type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ok: true, token }, popup);
  assert.deepEqual(r, { kind: "success", token });
  assert.equal(closed, 1);
  handleInstagramMessage({ type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ok: true, token }, { closed: true, close: () => { closed++; } });
  assert.equal(closed, 1);
});

test("modal: error and foreign messages", () => {
  assert.equal(handleInstagramMessage({ type: INSTAGRAM_OAUTH_MESSAGE_TYPE, ok: false, error: "e" }, null).kind, "error");
  assert.equal(handleInstagramMessage({ type: "other" } as never, null).kind, "ignore");
});
