import { DEFAULT_CONFIG, geminiPricing, type Pricing } from "../e2c/config.ts";
import type { ModelName, Usage } from "./types.ts";

// §13 비용. 단가(USD / 1M 토큰)는 p2c.config 'pricing' 이 있으면 그 값을 쓴다(공식 요금표 확인 후 넣는다).
// JEV: 입력 $0.042/1M, 출력 무료 (docs.typesafe.ai/models.md, 2026-11-29)
export function defaultPricing(): Record<ModelName, Pricing> {
  return {
    claude: DEFAULT_CONFIG.pricing.claude,
    gemini: geminiPricing(),
    jev: { input: 0.042, output: 0, cachedInput: 0.042, cacheWrite: 0, batchDiscount: 1 },
  };
}

// inputTokens 는 캐시 읽기·쓰기를 포함한 전체 입력 토큰
export function callCost(model: ModelName, u: Usage | undefined, pricing: Record<string, Pricing>): number {
  if (!u) return 0;
  const p = pricing[model];
  if (!p) return 0;
  const cached = u.cachedInputTokens ?? 0;
  const write = u.cacheWriteTokens ?? 0;
  const plain = Math.max(0, (u.inputTokens ?? 0) - cached - write);
  return (plain * p.input + cached * p.cachedInput + write * p.cacheWrite + (u.outputTokens ?? 0) * p.output) / 1e6;
}

// §13 추정식(문제당): Gemini + Claude 추출 2회 + 불일치율 × JEV 1회
export type EstimateInput = {
  problems: number;
  avgInputTokens: number; // 시스템 + 문제·해답 + 후보
  outputTokens?: { gemini: number; claude: number }; // 기본: 파일럿 실측(2026-11-29) Gemini 800(생각 토큰 포함), Claude 350
  disagreeRate?: number; // 기본 0.3
  cachedCalls?: number; // 이미 성공 기록이 있는 추출 호출 수
  pricing: Record<string, Pricing>;
  batch?: boolean; // 추출 2회에 Batch 할인(JEV 는 Batch 없음)
};

export function estimateCost(i: EstimateInput): { total: number; byModel: Record<ModelName, number> } {
  const out = i.outputTokens ?? { gemini: 800, claude: 350 };
  const rate = i.disagreeRate ?? 0.3;
  const per = (m: ModelName, outTok: number) => callCost(m, { inputTokens: i.avgInputTokens, outputTokens: outTok }, i.pricing);
  const calls = Math.max(0, i.problems * 2 - (i.cachedCalls ?? 0));
  const byModel = {
    gemini: (calls / 2) * per("gemini", out.gemini) * (i.batch ? i.pricing.gemini?.batchDiscount ?? 1 : 1),
    claude: (calls / 2) * per("claude", out.claude) * (i.batch ? i.pricing.claude?.batchDiscount ?? 1 : 1),
    jev: i.problems * rate * per("jev", 0),
  };
  return { total: byModel.gemini + byModel.claude + byModel.jev, byModel };
}

// §13 문제당 입력 토큰 추정: 시스템 300 + 문제·해답 글자 수(1자 ≈ 1토큰) + 후보 수 × 150
// 후보 1개(과목 > 단원 > 개념명 — 정의 한 줄)는 스펙 가정(40)보다 길다: 파일럿 실측 Claude 약 190, Gemini 약 125토큰(2026-11-29)
export const TOKENS_PER_CANDIDATE = 150;
export const estimateInputTokens = (problemChars: number, candidates: number) => 300 + problemChars + candidates * TOKENS_PER_CANDIDATE;
