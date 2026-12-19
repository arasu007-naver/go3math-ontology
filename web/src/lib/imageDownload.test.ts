import { test } from "node:test";
import assert from "node:assert/strict";
import { copyNameAndDownload, handleImageDownload, handleRemoteImageDownload, downloadRemoteImages } from "./imageDownload.ts";
import { downloadUrlOf } from "./imageSource.ts";

const req = (key?: string) => new Request("http://x/api/md-viewer/images/download" + (key === undefined ? "" : `?key=${encodeURIComponent(key)}`));
const authed = async () => ({ user: 1 });

test("비인증이면 requireSession 응답을 반환하고 getBytes 미호출", async () => {
  let called = false;
  const denied = new Response("no", { status: 401 });
  const res = await handleImageDownload(req("image-source/a.png"), { requireSession: async () => denied, getBytes: async () => ((called = true), null) });
  assert.equal(res, denied);
  assert.equal(called, false);
});

test("잘못된 key는 400", async () => {
  for (const k of [undefined, "foo/a.png", "image-source/../secret.png"]) {
    const res = await handleImageDownload(req(k), { requireSession: authed, getBytes: async () => new Uint8Array([1]) });
    assert.equal(res.status, 400);
    assert.equal(typeof (await res.json()).error, "string");
  }
});

test("getBytes null이면 404", async () => {
  const res = await handleImageDownload(req("image-source/20261219/abc.png"), { requireSession: authed, getBytes: async () => null });
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "이미지를 찾을 수 없습니다." });
});

test("정상이면 200, 본문/헤더", async () => {
  const bytes = new Uint8Array([1, 2, 3]);
  const res = await handleImageDownload(req("image-source/20261219/abc.png"), { requireSession: authed, getBytes: async () => bytes });
  assert.equal(res.status, 200);
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), bytes);
  assert.equal(res.headers.get("Content-Type"), "image/png");
  const cd = res.headers.get("Content-Disposition")!;
  assert.ok(cd.startsWith("attachment"));
  assert.ok(cd.includes('filename="abc.png"'));
});

test("예외면 500", async () => {
  const orig = console.error;
  console.error = () => {};
  const res = await handleImageDownload(req("image-source/a.png"), { requireSession: authed, getBytes: async () => { throw new Error("boom"); } });
  console.error = orig;
  assert.equal(res.status, 500);
});

test("file 명: 복사 성공 시 다운로드 + 성공 알림", async () => {
  const key = "image-source/20261219/abc.png";
  const calls: unknown[] = [];
  const notes: unknown[] = [];
  const ok = await copyNameAndDownload(key, downloadUrlOf(key), {
    writeText: async (t) => void calls.push(["write", t]),
    clickDownload: (h, f) => void calls.push(["click", h, f]),
    notify: (m, t) => void notes.push([m, t]),
  });
  assert.equal(ok, true);
  assert.deepEqual(calls, [["click", "/api/md-viewer/images/download?key=" + encodeURIComponent(key), "abc.png"], ["write", "abc.png"]]);
  assert.deepEqual(notes, [["파일명을 클립보드에 복사하고 파일을 다운로드했습니다.", "success"]]);
});

test("file 명: 복사 실패해도 다운로드, 에러 알림", async () => {
  const key = "image-source/20261219/abc.png";
  let clicked = 0;
  const notes: unknown[] = [];
  const ok = await copyNameAndDownload(key, downloadUrlOf(key), {
    writeText: async () => { throw new Error("denied"); },
    clickDownload: () => void clicked++,
    notify: (m, t) => void notes.push([m, t]),
  });
  assert.equal(ok, false);
  assert.equal(clicked, 1);
  assert.deepEqual(notes, [["클립보드 복사 실패", "error"]]);
});

const rreq = (u?: string) => new Request("http://x/api/md-viewer/images/remote" + (u === undefined ? "" : `?url=${encodeURIComponent(u)}`));

test("remote: 세션 응답 반환", async () => {
  let called = false;
  const denied = new Response("no", { status: 401 });
  const res = await handleRemoteImageDownload(rreq("https://h/a.png"), { requireSession: async () => denied, fetchImage: async () => ((called = true), { error: "x" }) });
  assert.equal(res, denied);
  assert.equal(called, false);
});

test("remote: 잘못된 url 400", async () => {
  for (const u of [undefined, "ftp://h/a.png", "not a url"]) {
    let called = false;
    const res = await handleRemoteImageDownload(rreq(u), { requireSession: authed, fetchImage: async () => ((called = true), { error: "x" }) });
    assert.equal(res.status, 400);
    assert.equal(called, false);
  }
});

test("remote: 에러 매핑", async () => {
  for (const [e, st] of [["blocked_address:127.0.0.1", 400], ["too_large", 413], ["http:404", 502]] as const) {
    const res = await handleRemoteImageDownload(rreq("https://h/a.png"), { requireSession: authed, fetchImage: async () => ({ error: e }) });
    assert.equal(res.status, st);
    assert.equal((await res.json()).error, e);
  }
});

test("remote: 성공", async () => {
  const bytes = new Uint8Array([1, 2, 3]);
  const res = await handleRemoteImageDownload(rreq("https://h/a/b/fig1.png?v=1"), { requireSession: authed, fetchImage: async () => ({ bytes, mime: "image/png" }) });
  assert.equal(res.status, 200);
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), bytes);
  assert.equal(res.headers.get("Content-Type"), "image/png");
  const cd = res.headers.get("Content-Disposition") ?? "";
  assert.ok(cd.startsWith("attachment") && cd.includes('filename="fig1.png"'));
});

test("downloadRemoteImages", async () => {
  const urls = ["https://h/a/one.png", "https://h/b/two.png"];
  const calls: string[] = [];
  const saved: string[] = [];
  const r = await downloadRemoteImages(urls, {
    fetch: async (i) => (calls.push(i), calls.length === 1 ? new Response("x") : new Response("e", { status: 502 })),
    saveBlob: (_b, n) => void saved.push(n),
  });
  assert.deepEqual(r, { ok: 1, failed: [urls[1]] });
  assert.deepEqual(saved, ["one.png"]);
  assert.equal(calls[0], "/api/md-viewer/images/remote?url=" + encodeURIComponent(urls[0]));
});
