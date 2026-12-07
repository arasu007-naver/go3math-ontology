import { test } from "node:test";
import assert from "node:assert/strict";
import { BindBody, bindActor, runBindFlow, type BindPost } from "./bindFlow.ts";
import type { ApplySummary } from "./apply.ts";

const sum = (over: Partial<ApplySummary> = {}): ApplySummary => ({ dryRun: true, targets: 3, unchanged: 1, unbound: 0, deactivated: 1, inserted: 2, applied: 0, ...over });
function fakePost(dry: ReturnType<BindPost> | null, wr?: ReturnType<BindPost>) {
  const calls: boolean[] = [];
  const post: BindPost = (w) => { calls.push(w); return w ? wr! : dry!; };
  return { post, calls };
}

test("본문 검증: write boolean 만 통과", () => {
  assert.equal(BindBody.safeParse({ write: false }).success, true);
  assert.equal(BindBody.safeParse({ write: "true" }).success, false);
  assert.equal(BindBody.safeParse(null).success, false);
  assert.equal(BindBody.safeParse({}).success, false);
});

test("actor 접두", () => assert.equal(bindActor("a@b.c"), "i2c-web:a@b.c"));

test("확인 취소하면 write 요청을 보내지 않는다", async () => {
  const f = fakePost(Promise.resolve({ ok: true, summary: sum() }));
  let text = "";
  const r = await runBindFlow(f.post, (t) => ((text = t), false));
  assert.deepEqual(r, { kind: "cancelled" });
  assert.deepEqual(f.calls, [false]);
  assert.equal(text, "대상 3건(변경 없음 1, 바인딩 없음 0) · 엣지 추가 2개 · 비활성화 1개. KG(dev)에 반영할까요?");
});

test("확인하면 write 후 완료 메시지", async () => {
  const f = fakePost(Promise.resolve({ ok: true, summary: sum() }), Promise.resolve({ ok: true, summary: sum({ dryRun: false, applied: 3 }) }));
  const r = await runBindFlow(f.post, () => true);
  assert.deepEqual(f.calls, [false, true]);
  assert.deepEqual(r, { kind: "done", message: "반영 완료: 대상 3건 / 추가 2 / 비활성화 1 / applied 3" });
});

test("targets 0 이면 confirm 없이 안내", async () => {
  const f = fakePost(Promise.resolve({ ok: true, summary: sum({ targets: 0 }) }));
  const r = await runBindFlow(f.post, () => assert.fail("confirm 호출 금지"));
  assert.deepEqual(r, { kind: "empty", message: "반영할 항목이 없습니다." });
  assert.deepEqual(f.calls, [false]);
});

test("dry-run·write 오류는 error 로 끝낸다", async () => {
  const a = await runBindFlow(fakePost(Promise.resolve({ ok: false, error: "boom" })).post, () => true);
  assert.deepEqual(a, { kind: "error", message: "boom" });
  const f = fakePost(Promise.resolve({ ok: true, summary: sum() }), Promise.resolve({ ok: false, error: "fail" }));
  assert.deepEqual(await runBindFlow(f.post, () => true), { kind: "error", message: "fail" });
});
