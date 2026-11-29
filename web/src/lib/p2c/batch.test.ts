/* eslint-disable @typescript-eslint/no-explicit-any -- 테스트에서 요청 본문을 자유롭게 들여다본다 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createClaudeBatch, createGeminiBatch, customId, type BatchExtractor, type BatchItem } from "./adapters/batch.ts";
import { prefillBatch, type BatchState } from "./batchRun.ts";
import { processProblem } from "./runner.ts";
import { OPTIONS, cand, ctxOf, fakeExtractor, memoryStore, picks, prepared } from "./testkit.ts";
import type { Extractor, ExtractOutput } from "./types.ts";

const noSleep = async () => {};

// 가짜 Batch: polls 번째 조회에 끝나고, script 로 문항별 결과를 정한다
function fakeBatch(name: Extractor, script: (key: string) => string[] | string, polls = 2) {
  const b = {
    name,
    model: `${name}-test`,
    submits: 0,
    pollCount: 0,
    async submit(items: BatchItem[]) {
      b.submits++;
      return `${name}-batch-${items.length}`;
    },
    async poll(_id: string, items: BatchItem[]) {
      if (++b.pollCount < polls) return { done: false, state: "running", results: new Map(), failed: new Map() };
      const results = new Map<string, ExtractOutput>();
      const failed = new Map<string, string>();
      for (const it of items) {
        const r = script(it.key);
        if (typeof r === "string") failed.set(it.key, r);
        else results.set(it.key, { ...picks(...r), raw: {}, model: `${name}-test`, latencyMs: 0, usage: { inputTokens: 1000, outputTokens: 100 } });
      }
      return { done: true, state: "ended", results, failed };
    },
  };
  return b satisfies BatchExtractor;
}

const opts = (over: Partial<Parameters<typeof prefillBatch>[3]> = {}) => {
  const saved: (BatchState | null)[] = [];
  return { saved, o: { state: null, saveState: async (s: BatchState | null) => void saved.push(s), shouldStop: async () => false, sleep: noSleep, pollMs: 1, ...over } };
};

test("batch 결과를 저장하면 processProblem 은 realtime 호출 0회, 비용은 Batch 할인", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("203"));
  const c = fakeExtractor("claude", () => picks("203"));
  const ctx = ctxOf(store, g, c, null);
  const loaded = [1, 2, 3].map((id) => ({ prep: prepared(id), cand: cand() }));
  const bg = fakeBatch("gemini", () => ["203", "202"]);
  const bc = fakeBatch("claude", () => ["203"]);
  const { saved, o } = opts();
  const r = await prefillBatch(ctx, loaded, { gemini: bg, claude: bc }, o);
  assert.deepEqual([r.saved, r.failed, r.stopped], [{ gemini: 3, claude: 3 }, { gemini: 0, claude: 0 }, false]);
  assert.equal(saved.at(-1), null); // 끝나면 상태를 지운다
  // 1000 입력 × $2 + 100 출력 × $10 = $0.003 → Batch 50% = $0.0015, 6 호출
  assert.ok(Math.abs(r.costUsd - 6 * 0.0015) < 1e-9);
  for (const l of loaded) {
    const out = await processProblem(ctx, l.prep, l.cand);
    assert.equal(out.result.status, "auto_confirmed");
    assert.equal(out.apiCalls, 0);
  }
  assert.equal(g.count + c.count, 0);
  assert.ok(store.calls.every((x) => (x.requestSummary as { batchId: string }).batchId));
});

test("batch 실패·스키마 위반 항목은 realtime 으로 다시 부른다", async () => {
  const store = memoryStore();
  const g = fakeExtractor("gemini", () => picks("203"));
  const c = fakeExtractor("claude", () => picks("203"));
  const ctx = ctxOf(store, g, c, null);
  const loaded = [1, 2].map((id) => ({ prep: prepared(id), cand: cand() }));
  const r = await prefillBatch(ctx, loaded, { gemini: fakeBatch("gemini", (k) => (k === "2" ? "invalid_output:count:4" : ["203"])), claude: fakeBatch("claude", () => ["203"]) }, opts().o);
  assert.deepEqual(r.failed, { gemini: 1, claude: 0 });
  assert.ok(store.calls.some((x) => x.error === "batch:invalid_output:count:4"));
  const out = await processProblem(ctx, loaded[1].prep, loaded[1].cand);
  assert.equal(out.apiCalls, 1);
  assert.equal(g.count, 1);
  assert.equal(out.result.status, "auto_confirmed");
});

test("이미 성공 기록이 있으면 제출하지 않는다, 잠긴 행·skip 행도 제외", async () => {
  const store = memoryStore();
  const ctx = ctxOf(store, fakeExtractor("gemini", () => picks("203")), fakeExtractor("claude", () => picks("203")), null);
  await processProblem(ctx, prepared(1), cand()); // realtime 으로 이미 처리
  await store.saveResult({ ...(await store.getResult(1))!, problemId: 2, status: "overridden" });
  const bg = fakeBatch("gemini", () => ["203"]);
  const bc = fakeBatch("claude", () => ["203"]);
  const r = await prefillBatch(ctx, [{ prep: prepared(1), cand: cand() }, { prep: prepared(2), cand: cand() }, { prep: prepared(3, {}, "skipped_no_solution"), cand: null }], { gemini: bg, claude: bc }, opts().o);
  assert.deepEqual(r.submitted, { gemini: 0, claude: 0 });
  assert.equal(bg.submits + bc.submits, 0);
});

test("중단하면 상태를 남기고, 재개 때 같은 batch 를 다시 기다린다(재제출 없음)", async () => {
  const store = memoryStore();
  const ctx = ctxOf(store, fakeExtractor("gemini", () => picks("203")), fakeExtractor("claude", () => picks("203")), null);
  const loaded = [5, 6].map((id) => ({ prep: prepared(id), cand: cand() }));
  const bg = fakeBatch("gemini", () => ["203"], 3);
  const bc = fakeBatch("claude", () => ["203"], 3);
  const first = opts({ shouldStop: async () => true });
  const r1 = await prefillBatch(ctx, loaded, { gemini: bg, claude: bc }, first.o);
  assert.equal(r1.stopped, true);
  const state = first.saved.at(-1)!;
  assert.deepEqual(state, { chunkFirst: 5, ids: { gemini: "gemini-batch-2", claude: "claude-batch-2" } });
  const r2 = await prefillBatch(ctx, loaded, { gemini: bg, claude: bc }, opts({ state }).o);
  assert.equal(r2.stopped, false);
  assert.equal(bg.submits + bc.submits, 2); // 처음 한 번씩만
  assert.deepEqual(r2.saved, { gemini: 2, claude: 2 });
});

test("Claude batch 어댑터: custom_id, 결과 파싱, 오류·max_tokens 는 실패", async () => {
  const created: any[] = [];
  const msg = (text: string, stop = "end_turn") => ({ type: "succeeded", message: { stop_reason: stop, model: "claude-sonnet-5-5", content: [{ type: "text", text }], usage: { input_tokens: 10, output_tokens: 5 } } });
  const client = {
    messages: {
      batches: {
        create: async (p: any) => (created.push(p), { id: "msgbatch_1" }),
        retrieve: async () => ({ processing_status: "ended" }),
        results: async () =>
          (async function* () {
            yield { custom_id: customId("1"), result: msg('{"concepts":[{"id":"203","prob":0.9,"evidenceSteps":["S1"]}]}') };
            yield { custom_id: customId("2"), result: msg('{"concepts":[', "max_tokens") };
            yield { custom_id: customId("3"), result: { type: "errored", error: { type: "error", error: { type: "overloaded_error", message: "Overloaded" } } } };
          })(),
      },
    },
  };
  const b = createClaudeBatch({ client, model: "claude-sonnet-5-5" });
  const items = ["1", "2", "3"].map((key) => ({ key, input: { problem: prepared(Number(key)).input, candidates: OPTIONS, promptVersion: "v" } }));
  assert.equal(await b.submit(items), "msgbatch_1");
  assert.equal(created[0].requests[0].custom_id, "p1");
  assert.equal(created[0].requests[0].params.messages[0].content[0].cache_control, undefined); // 기본은 캐시 끔
  const p = await b.poll("msgbatch_1", items);
  assert.deepEqual([...p.results.keys()], ["1"]);
  assert.deepEqual(Object.fromEntries(p.failed), { "2": "max_tokens", "3": "errored:overloaded_error:Overloaded" });
});

test("Gemini batch 어댑터: inline 요청 metadata.key, 진행 중/완료 파싱", async () => {
  const posts: any[] = [];
  let done = false;
  const resp = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 3 } });
  const b = createGeminiBatch({
    apiKey: "k-test-0000",
    model: "gemini-x",
    post: async (url, _h, body) => (posts.push({ url, body }), { name: "batches/abc" }),
    get: async () =>
      done
        ? { done: true, metadata: { state: "BATCH_STATE_SUCCEEDED" }, response: { inlinedResponses: { inlinedResponses: [
            { metadata: { key: "1" }, response: resp('{"concepts":[{"id":"203","prob":1,"evidenceSteps":[]}]}') },
            { metadata: { key: "2" }, error: { message: "quota" } },
          ] } } }
        : { done: false, metadata: { state: "BATCH_STATE_RUNNING" } },
  });
  const items = ["1", "2", "3"].map((key) => ({ key, input: { problem: prepared(Number(key)).input, candidates: OPTIONS, promptVersion: "v" } }));
  assert.equal(await b.submit(items), "batches/abc");
  assert.match(posts[0].url, /models\/gemini-x:batchGenerateContent$/);
  assert.equal(posts[0].body.batch.input_config.requests.requests[2].metadata.key, "3");
  assert.equal((await b.poll("batches/abc", items)).done, false);
  done = true;
  const p = await b.poll("batches/abc", items);
  assert.deepEqual([...p.results.keys()], ["1"]);
  assert.deepEqual(Object.fromEntries(p.failed), { "2": "quota", "3": "missing" });
});
