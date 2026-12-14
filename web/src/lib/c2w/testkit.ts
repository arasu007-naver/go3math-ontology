// c2w 테스트 도구: 원본 행 픽스처, 가짜 텍스트·이미지 어댑터, 실행 컨텍스트
import type { RawConceptData } from "./bundle.ts";
import { mockOutline, mockStoryboard, TINY_PNG } from "./adapters/mock.ts";
import { memoryStore } from "./memoryStore.ts";
import type { RunCtx } from "./runner.ts";
import { DEFAULT_BIBLE, type Bible } from "./bible.ts";
import type { ImageModel, ImageOutput, ImageRequest, TextModel, TextOutput, TextRequest } from "./types.ts";
export { memoryStore, mockOutline, mockStoryboard, TINY_PNG };

export function rawConcept(over: Partial<RawConceptData> = {}, opts: { index?: boolean; problem?: boolean } = { index: true, problem: true }): RawConceptData {
  return {
    concept: { id: 101, title: "<div>함수의 극한</div>", statement: "x가 a에 한없이 가까워질 때 `f(x)` 가 L에 가까워지면 `lim_(x->a) f(x)=L` 이라 한다.", concept_type: "DEFINITION", math_field: "ANALYSIS", difficulty_level: 3 },
    unit: { unit_id: "L4-H-CAL-1", unit_name: "함수의 극한과 연속", unit_order: 1, subject_name: "수학Ⅱ", subject_order: 4 },
    achievements: ["12수학Ⅱ01-01"],
    prerequisites: [{ id: 90, title: "함수", statement: "두 집합 사이의 대응" }],
    next: [{ id: 102, title: "함수의 연속" }],
    indexBundles: opts.index
      ? [{
          isPrimary: true,
          index: { id: 7, book_stem: "math2", term: "함수의 극한", category: "정의", definition: "극한값의 뜻", formula: "`lim_(x->a) f(x)`" },
          dictionary: { definition: "극한의 정의", misconceptions: ["극한값은 함숫값과 같다"], examples: ["lim_(x->1) (x+1) = 2"], theorems: [] },
          flashcards: [1, 2, 3, 4].map((i) => ({ id: i, front: `앞${i}`, back: `뒤${i}` })),
          quizzes: [1, 2, 3, 4].map((i) => ({ id: i, question: `질문${i}`, options: [], explanation: `답${i}` })),
        }]
      : [],
    problem: opts.problem
      ? { role: "primary", raw: { id: 456, statement: "<p>함수 `f(x)=x^2` 에 대하여 `lim_(x->2) f(x)` 의 값을 구하시오. 이 문제는 극한값을 묻는 간단한 계산 문제입니다.</p>", note: "<p>x가 2에 가까워지면 x^2 은 4에 가까워진다. 따라서 답은 4.</p>", year: 2025, month: 11, subscriber: null, subject: "COMMON", number: 3, points: 2, imgPath: null } }
      : null,
    ...over,
  };
}

type Script = (r: TextRequest, n: number) => Partial<TextOutput>;
// 기본 동작: 모킹 개요·스크립트·통과 판정. script 로 단계별 응답을 바꾼다.
export function fakeText(provider: "gemini" | "claude", script: Script = () => ({})): TextModel & { count: number; stages: string[] } {
  const a = {
    provider,
    model: `${provider}-test`,
    count: 0,
    stages: [] as string[],
    async generate(r: TextRequest, validate: (j: unknown) => string | null): Promise<TextOutput> {
      a.stages.push(r.stage);
      const n = a.count++;
      const def = r.stage === "outline" ? mockOutline("함수의 극한", r.beatSpec) : r.stage === "verify" ? { verdict: "pass", issues: [] } : mockStoryboard("함수의 극한", 0, r.beatSpec);
      const o = { json: def, raw: { ok: true }, model: `${provider}-test`, latencyMs: 1, usage: { inputTokens: 1000, outputTokens: 200 }, ...script(r, n) };
      if (o.error) return { ...o, json: null };
      const bad = validate(o.json);
      return bad ? { ...o, error: bad } : o;
    },
  };
  return a;
}

export function fakeImage(script: (r: ImageRequest, n: number) => Partial<ImageOutput> = () => ({})): ImageModel & { count: number; byPanel: Map<string, number> } {
  const a = {
    provider: "gemini" as const,
    model: "image-test",
    count: 0,
    byPanel: new Map<string, number>(),
    async generate(r: ImageRequest): Promise<ImageOutput> {
      a.byPanel.set(r.panelId, (a.byPanel.get(r.panelId) ?? 0) + 1);
      return { png: TINY_PNG, model: "image-test", latencyMs: 1, usage: { inputTokens: 10, outputTokens: 1000 }, ...script(r, a.count++) };
    },
  };
  return a;
}

export function ctxOf(store = memoryStore(), writer: TextModel = fakeText("gemini"), verifier: TextModel = fakeText("claude"), over: Partial<RunCtx> = {}): RunCtx {
  return {
    jobRunId: "job-1", env: "dev", store, writer, verifier,
    pricing: { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 } },
    ...over,
  };
}

// 사람이 준 참조 그림(referenceImage)이 없는 기본 바이블: 모든 시트를 모델로 그리는 경로를 시험한다
export const PLAIN_BIBLE: Bible = { ...DEFAULT_BIBLE, characters: DEFAULT_BIBLE.characters.map((c) => {
  const plain = { ...c };
  delete plain.referenceImage;
  return plain;
}) };
