// e2c.config 기본값. 같은 key 가 e2c.config 테이블에 있으면 그 값이 덮어쓴다.
export type E2cConfig = {
  jev_unit_min_prob: number;
  jev_secondary_min_prob: number;
  unit_low_conf: number; // 채택 단원 지지 모델 평균 확신도가 이 값 미만이면 unit_low_conf
  concept_low_conf: number; // 채택 주 개념 지지 모델 평균 확신도가 이 값 미만이면 concept_low_conf
  max_unit_candidates: number;
  max_concept_options: number;
  max_secondary: number;
  subject_map: Record<string, string[]>;
  pricing: Record<string, Pricing>;
};
// USD / 1M 토큰
export type Pricing = { input: number; output: number; cachedInput: number; cacheWrite: number; batchDiscount: number };

// Gemini 공식 요금표 (USD / 1M 토큰, Batch 50% 할인). argon/carbon 은 2026-11-30 프로모션 단가(12/1~ input: 4, output: 20, cachedInput: 0.2)
export const GEMINI_PRICING: Record<string, Pricing> = {
  "gemini-4-hydrogen": { input: 1.5, output: 7.5, cachedInput: 0.075, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-4-argon": { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-4-carbon": { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-4-neon": { input: 3, output: 15, cachedInput: 0.15, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3.8-flash": { input: 0.75, output: 3.75, cachedInput: 0.075, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3-flash": { input: 0.5, output: 3, cachedInput: 0.05, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3.1-pro": { input: 2, output: 12, cachedInput: 0.2, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-2.5-pro": { input: 1.25, output: 10, cachedInput: 0.125, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-2.5-flash": { input: 0.3, output: 2.5, cachedInput: 0.03, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3.5-flash-lite": { input: 0.3, output: 2.5, cachedInput: 0.03, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-3.1-flash-lite": { input: 0.25, output: 1.5, cachedInput: 0.025, cacheWrite: 0, batchDiscount: 0.5 },
  "gemini-2.5-flash-lite": { input: 0.1, output: 0.4, cachedInput: 0.01, cacheWrite: 0, batchDiscount: 0.5 },
};

export function geminiPricing(model = process.env.GEMINI_MODEL || "gemini-4-hydrogen"): Pricing {
  if (GEMINI_PRICING[model]) return GEMINI_PRICING[model];
  const hit = Object.entries(GEMINI_PRICING).find(([k]) => model.startsWith(k));
  return hit ? hit[1] : GEMINI_PRICING["gemini-4-hydrogen"];
}

export const DEFAULT_CONFIG: E2cConfig = {
  jev_unit_min_prob: 0.1,
  jev_secondary_min_prob: 0.15,
  unit_low_conf: 0.5,
  concept_low_conf: 0.6,
  max_unit_candidates: 15,
  max_concept_options: Number(process.env.E2C_MAX_CONCEPT_OPTIONS) || 25,
  max_secondary: 3,
  subject_map: {
    COMMON: ["L4-HALG", "L4-HCAL1"],
    CALCULUS: ["L4-HCAL2"],
    STATISTICS: ["L4-HPS"],
    GEOMETRY: ["L4-HGEO"],
  },
  // 공식 요금 기준 기본값(변동 가능 — e2c.config 'pricing' 으로 덮어쓴다). batchDiscount: Batch 요금 배율
  pricing: {
    claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, // claude-sonnet-5-5, cacheWrite 는 5분 TTL
    gemini: geminiPricing(),
    grok: { input: 2, output: 6, cachedInput: 0.5, cacheWrite: 0, batchDiscount: 0.8 }, // grok-4.7, Batch 20% 할인
    jev: { input: 0, output: 0, cachedInput: 0, cacheWrite: 0, batchDiscount: 1 },
  },
};

export const mergeConfig = (rows: Record<string, unknown>): E2cConfig => ({ ...DEFAULT_CONFIG, ...(rows as Partial<E2cConfig>) });

export const PROMPT_VERSIONS = {
  unit: "e2c-unit-v2",
  concept: "e2c-concept-v2",
  grok_unit: "e2c-grok-unit-v2",
  grok_concept: "e2c-grok-concept-v2",
} as const;
