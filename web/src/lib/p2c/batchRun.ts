import type { BatchExtractor, BatchItem } from "./adapters/batch.ts";
import type { CandidateResult } from "./candidates.ts";
import { callCost } from "./cost.ts";
import { callInputHash, candidateSetHash, type Prepared } from "./input.ts";
import { maskJson, maskSecrets } from "./mask.ts";
import { PROMPT_VERSIONS } from "./prompt.ts";
import type { RunCtx } from "./runner.ts";
import { EXTRACTORS, LOCKED, type Extractor } from "./types.ts";

// Batch 모드 한 묶음: 캐시에 없는 추출만 두 모델 Batch 로 제출 → 끝날 때까지 폴링 → 성공은 model_call 에 저장(Batch 단가).
// 실패·스키마 위반은 오류 기록만 남기고, 이어지는 processProblem 이 realtime(1회 재요청 포함)으로 다시 부른다.
export type BatchState = { chunkFirst: number; ids: Partial<Record<Extractor, string>> };
export type PrefillOpts = {
  state: BatchState | null; // 재개: 같은 묶음이면 제출하지 않고 이 batch 를 기다린다
  saveState(s: BatchState | null): Promise<void>;
  shouldStop(): Promise<boolean>;
  sleep?: (ms: number) => Promise<void>;
  pollMs?: number;
  maxWaitMs?: number; // 기본 26시간(Batch 는 24시간 안에 끝난다)
  log?: (msg: string) => void;
};
export type PrefillResult = { costUsd: number; stopped: boolean; submitted: Record<Extractor, number>; saved: Record<Extractor, number>; failed: Record<Extractor, number> };

const zero = (): Record<Extractor, number> => ({ gemini: 0, claude: 0 });

export async function prefillBatch(ctx: RunCtx, loaded: { prep: Prepared; cand: CandidateResult | null }[], batchers: Record<Extractor, BatchExtractor>, opts: PrefillOpts): Promise<PrefillResult> {
  const res: PrefillResult = { costUsd: 0, stopped: false, submitted: zero(), saved: zero(), failed: zero() };
  if (!loaded.length) return res;
  const chunkFirst = loaded[0].prep.input.problemId;
  const items: Record<Extractor, (BatchItem & { hash: string; csh: string; problemId: number })[]> = { gemini: [], claude: [] };
  for (const { prep, cand } of loaded) {
    if (prep.skip || !cand) continue;
    const cur = await ctx.store.getResult(prep.input.problemId);
    if (cur && LOCKED.includes(cur.status)) continue;
    const csh = candidateSetHash(cand.candidates);
    for (const name of EXTRACTORS) {
      const model = ctx.extractors[name].model;
      if (batchers[name].model !== model) throw new Error(`${name} batch 모델(${batchers[name].model})과 realtime 모델(${model})이 다릅니다.`);
      const hash = callInputHash({ inputHash: prep.input.inputHash, candidateSetHash: csh, promptVersion: PROMPT_VERSIONS.extract, model });
      if (await ctx.store.findCall(hash)) continue;
      items[name].push({ key: String(prep.input.problemId), input: { problem: prep.input, candidates: cand.candidates, promptVersion: PROMPT_VERSIONS.extract }, hash, csh, problemId: prep.input.problemId });
    }
  }

  const reuse = opts.state?.chunkFirst === chunkFirst ? opts.state.ids : {};
  const ids: Partial<Record<Extractor, string>> = { ...reuse };
  for (const name of EXTRACTORS) {
    if (ids[name] || !items[name].length) continue;
    try {
      ids[name] = await batchers[name].submit(items[name]);
      res.submitted[name] = items[name].length;
      opts.log?.(`${name} batch 제출 ${items[name].length}건: ${ids[name]}`);
    } catch (e) {
      // 제출 실패면 그 모델은 realtime 으로 처리된다
      opts.log?.(`${name} batch 제출 실패 → realtime: ${maskSecrets(e instanceof Error ? e.message : String(e))}`);
    }
    await opts.saveState({ chunkFirst, ids });
  }

  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const deadline = Date.now() + (opts.maxWaitMs ?? 26 * 3600_000);
  const left = new Set(EXTRACTORS.filter((n) => ids[n] && items[n].length));
  while (left.size) {
    for (const name of [...left]) {
      let p;
      try {
        p = await batchers[name].poll(ids[name]!, items[name]);
      } catch (e) {
        opts.log?.(`${name} batch 상태 조회 실패(다시 시도): ${maskSecrets(e instanceof Error ? e.message : String(e))}`);
        continue;
      }
      if (!p.done) continue;
      left.delete(name);
      const disc = ctx.pricing[name]?.batchDiscount ?? 1;
      for (const it of items[name]) {
        const o = p.results.get(it.key);
        const err = o ? null : `batch:${p.failed.get(it.key) ?? "missing"}`;
        const cost = o ? callCost(name, o.usage, ctx.pricing) * disc : 0;
        res.costUsd += cost;
        if (o) res.saved[name]++;
        else res.failed[name]++;
        await ctx.store.saveCall({
          jobRunId: ctx.jobRunId, problemId: it.problemId, modelName: name, model: o?.model ?? batchers[name].model, promptVersion: PROMPT_VERSIONS.extract,
          candidateSetHash: it.csh, requestSummary: { candidateIds: it.input.candidates.map((c) => c.id), batchId: ids[name] },
          output: o ? { concepts: o.concepts } : null, rawResponse: o ? maskJson(o.raw) : null, inputTokens: o?.usage?.inputTokens ?? null,
          outputTokens: o?.usage?.outputTokens ?? null, costUsd: cost, latencyMs: 0, attempt: 1, error: err ? maskSecrets(err) : null, inputHash: it.hash,
        });
      }
      opts.log?.(`${name} batch 완료(${p.state}): 성공 ${res.saved[name]}, 실패 ${res.failed[name]}(realtime 으로 다시)`);
    }
    if (!left.size) break;
    if (await opts.shouldStop()) {
      res.stopped = true; // 상태는 남겨 두고 --resume 때 이 batch 를 다시 기다린다
      return res;
    }
    if (Date.now() > deadline) {
      opts.log?.("batch 대기 시간 초과 → 남은 항목은 realtime 으로 처리");
      break;
    }
    await sleep(opts.pollMs ?? 30_000);
  }
  await opts.saveState(null);
  return res;
}
