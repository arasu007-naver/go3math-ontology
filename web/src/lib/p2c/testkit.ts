// p2c 테스트 도구: 순서 맵, 메모리 저장소, 가짜 어댑터
import { buildOrderMap } from "./order.ts";
import type { P2cStore, RunCtx } from "./runner.ts";
export { memoryStore } from "./memoryStore.ts";
import type { CandidateResult } from "./candidates.ts";
import type { Prepared } from "./input.ts";
import type { Extractor, ExtractInput, ExtractOutput, ExtractorAdapter, JevAdapter, JevInput, JevOutput } from "./types.ts";

// 수Ⅰ 지수(101) < 수Ⅱ 극한(201) < 수Ⅱ 미분계수(202) < 수Ⅱ 도함수의 활용(203, 202 의 다음) ; 수Ⅱ 적분(204) 은 다음 단원
export const fixtureOrder = () =>
  buildOrderMap({
    concepts: [
      { id: "101", unitId: "U-ALG-1" },
      { id: "201", unitId: "U-CAL-1" },
      { id: "202", unitId: "U-CAL-2" },
      { id: "203", unitId: "U-CAL-2" },
      { id: "204", unitId: "U-CAL-3" },
      { id: "205", unitId: "U-CAL-3" }, // 204 와 동순위
      { id: "999", unitId: null }, // 순서 누락
    ],
    units: {
      "U-ALG-1": { order: 1, subjectId: "ALG" },
      "U-CAL-1": { order: 1, subjectId: "CAL" },
      "U-CAL-2": { order: 2, subjectId: "CAL" },
      "U-CAL-3": { order: 3, subjectId: "CAL" },
    },
    subjects: { ALG: 3, CAL: 4 },
    prereqs: [["202", "203"]],
  });

export const OPTIONS = ["101", "201", "202", "203", "204", "205", "999"].map((id) => ({ id, text: `개념${id}` }));

export function prepared(problemId: number, over: Partial<Prepared["input"]> = {}, skip: Prepared["skip"] = null): Prepared {
  return {
    input: {
      problemId, meta: { year: 2025, exam: "수능", month: 11, subject: "COMMON", number: 22, points: 4 },
      problemText: "함수 `f(x)=x^3-3x` 의 극댓값을 구하시오.", solutionText: "f'(x)=3x^2-3=0. x=-1 에서 극대.",
      steps: ["S1: f'(x)=3x^2-3=0.", "S2: x=-1 에서 극대."], legacyHints: [], truncated: false, inputHash: `h${problemId}`, ...over,
    },
    skip,
  };
}
export const cand = (over: Partial<CandidateResult> = {}): CandidateResult => ({ candidates: OPTIONS, fallback: false, poolSize: OPTIONS.length, embedded: true, ...over });

type Script = (i: ExtractInput, n: number) => Partial<ExtractOutput>;
export function fakeExtractor(name: Extractor, script: Script): ExtractorAdapter & { count: number } {
  const a = {
    name,
    model: `${name}-test`,
    count: 0,
    async extract(i: ExtractInput): Promise<ExtractOutput> {
      const o = script(i, a.count++);
      return { concepts: [], raw: { secret: "none" }, model: `${name}-test`, latencyMs: 1, usage: { inputTokens: 1000, outputTokens: 100 }, ...o };
    },
  };
  return a;
}
export const picks = (...ids: string[]) => ({ concepts: ids.map((id) => ({ id, prob: 0.8, evidenceSteps: ["S1"] })) });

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

export function ctxOf(store: P2cStore, g: ExtractorAdapter, c: ExtractorAdapter, jev: JevAdapter | null): RunCtx {
  const { order, unitOf } = fixtureOrder();
  return {
    jobRunId: "job-1", store, extractors: { gemini: g, claude: c }, jev, order, unitOf, textOf: (id) => `개념${id}`, orderSnapshotId: "snap-1",
    pricing: { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 }, jev: { input: 0.042, output: 0, cachedInput: 0, cacheWrite: 0, batchDiscount: 1 } },
    cfg: { jevMinConfidence: 0.6, maxProblemRetries: 2 },
  };
}
