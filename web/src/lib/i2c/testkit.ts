// i2c 테스트 도구: 순서 맵, 메모리 저장소, 가짜 어댑터
import { fixtureOrder } from "../p2c/testkit.ts";
import type { CandidateResult } from "./candidates.ts";
import type { Prepared } from "./input.ts";
import type { I2cStore, RunCtx } from "./runner.ts";
import type { JevAdapter } from "./adapters/types.ts";
import type { BindAdapter, BindInput, BindOutput, Extractor, JevInput, JevOutput } from "./types.ts";
export { memoryStore } from "./memoryStore.ts";
export { fixtureOrder };

export const OPTIONS = ["101", "201", "202", "203", "204", "205", "999"].map((id) => ({ id, text: `개념${id}` }));

export function prepared(indexId: number, over: Partial<Prepared["input"]> = {}, skip: Prepared["skip"] = null): Prepared {
  return {
    input: {
      indexId, bookStem: "수학독본", term: "극댓값", category: "정의", domain: "math_internal", indexDefinition: "함수가 극대가 되는 점에서의 함숫값", pages: [10],
      dictionary: null, flashcards: [{ front: "극댓값이란?", back: "국소 최댓값" }], quizzes: [], truncated: false, bundleIncomplete: false, inputHash: `h${indexId}`, ...over,
    },
    skip,
  };
}
export const cand = (over: Partial<CandidateResult> = {}): CandidateResult => ({ candidates: OPTIONS, poolSize: OPTIONS.length, embedded: true, forced: [], ...over });

type Script = (i: BindInput, n: number) => Partial<BindOutput>;
export function fakeBinder(name: Extractor, script: Script): BindAdapter & { count: number; last: BindInput | null } {
  const a = {
    name,
    model: `${name}-test`,
    count: 0,
    last: null as BindInput | null,
    async bind(i: BindInput): Promise<BindOutput> {
      a.last = i;
      const o = script(i, a.count++);
      return { primary: null, secondary: [], raw: { secret: "none" }, model: `${name}-test`, latencyMs: 1, usage: { inputTokens: 1000, outputTokens: 100 }, ...o };
    },
  };
  return a;
}
const pk = (id: string) => ({ id, prob: 0.8, evidence: ["INDEX"] });
// binds("101", "201", "202") → primary 101, secondary [201, 202]; binds(null) → 주 개념 없음
export const binds = (primary: string | null, ...secondary: string[]): Partial<BindOutput> => ({ primary: primary ? pk(primary) : null, secondary: secondary.map(pk) });

export function fakeJev(script: (i: JevInput, n: number) => Partial<JevOutput>): JevAdapter & { count: number; last: JevInput | null } {
  const a = {
    model: "jev-test",
    count: 0,
    last: null as JevInput | null,
    async choose(i: JevInput): Promise<JevOutput> {
      a.last = i;
      return { choice: "A", confidence: 0.9, probabilities: { A: 0.9, B: 0.1 }, raw: {}, model: "jev-test", latencyMs: 1, ...script(i, a.count++) };
    },
  };
  return a;
}

export function ctxOf(store: I2cStore, g: BindAdapter, c: BindAdapter, jev: JevAdapter | null): RunCtx {
  const { order } = fixtureOrder();
  return {
    jobRunId: "job-1", store, binders: { gemini: g, claude: c }, jev, order, textOf: (id) => `개념${id}`, orderSnapshotId: "snap-1",
    pricing: { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 }, jev: { input: 0.042, output: 0, cachedInput: 0, cacheWrite: 0, batchDiscount: 1 } },
    cfg: { jevMinConfidence: 0.6, maxIndexRetries: 2 },
  };
}
