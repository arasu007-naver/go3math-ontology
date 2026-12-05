// i2c(index2concepts) 공용 타입. 스펙: 카드 #236, docs/specs/index2concepts.md
import type { CallMeta, Extractor, Option } from "../p2c/types.ts";
export type { CallMeta, Extractor, Option, OrderMap, Usage, OrderKey, ModelName, JevOutput } from "../p2c/types.ts";
export { EXTRACTORS } from "../p2c/types.ts";

export type Domain = "math_internal" | "math_external";

export interface IndexInput {
  indexId: number;
  bookStem: string;
  bookTitle?: string;
  chapterTitle?: string;
  term: string;
  category?: string;
  domain: Domain;
  indexDefinition?: string;
  formula?: string;
  pages: number[];
  dictionary: null | {
    definition: string;
    englishTerm?: string;
    formula?: string;
    geometricMeaning?: string;
    theorems: unknown[];
    misconceptions: string[];
    examples: unknown[];
    prerequisites: string[];
    subsequent: string[];
  };
  flashcards: { front: string; back: string; hint?: string; formula?: string }[];
  quizzes: { question: string; answer: string; hints: string[]; isDescriptive: boolean }[];
  truncated: boolean;
  bundleIncomplete: boolean;
  inputHash: string;
}

export interface Pick {
  id: string;
  prob: number;
  evidence: string[]; // INDEX | DICT | FC1.. | Q1..
  reason?: string;
}

export interface BindInput {
  item: IndexInput;
  candidates: Option[];
  promptVersion: string;
}
export interface BindOutput extends CallMeta {
  primary: Pick | null;
  secondary: Pick[]; // 0~2
}

export interface Proposal {
  primary: Option | null;
  secondary: Option[];
}
export interface JevInput {
  item: IndexInput;
  proposals: { A: Proposal; B: Proposal };
  promptVersion: string;
}
export interface BindAdapter {
  name: Extractor;
  model: string;
  bind(i: BindInput, signal?: AbortSignal): Promise<BindOutput>;
}

export type Status =
  | "pending"
  | "auto_confirmed"
  | "needs_review"
  | "reviewed"
  | "human_review"
  | "overridden"
  | "applied"
  | "skipped_no_term";
export const STATUSES: Status[] = ["pending", "auto_confirmed", "needs_review", "reviewed", "human_review", "overridden", "applied", "skipped_no_term"];
export const LOCKED: Status[] = ["overridden", "applied"];

export type ReasonCode = "model_failed" | "jev_failed" | "jev_invalid" | "jev_low_conf" | "order_missing" | "truncated" | "bundle_incomplete" | "math_external";
export const REASON_CODES: ReasonCode[] = ["model_failed", "jev_failed", "jev_invalid", "jev_low_conf", "order_missing", "truncated", "bundle_incomplete", "math_external"];
// 사람 확인이 필요한 사유(나머지는 정보용)
export const BLOCKING_REASONS: ReasonCode[] = ["model_failed", "jev_failed", "jev_invalid", "jev_low_conf"];

export type DecisionSource = "agreement" | "jev" | "manual";

// i2c.index_result 한 행
export interface IndexResult {
  indexId: number;
  status: Status;
  geminiPrimary: string | null;
  geminiSecondary: string[] | null; // null = 호출 실패·미실행
  claudePrimary: string | null;
  claudeSecondary: string[] | null;
  primaryAgree: boolean | null;
  jevOptionMap: { A: Extractor; B: Extractor } | null;
  jevChoice: string | null;
  jevConfidence: number | null;
  jevProbabilities: Record<string, number> | null;
  decisionSource: DecisionSource | null;
  primaryConceptId: string | null;
  secondaryConceptIds: string[];
  unbound: boolean;
  reviewReasons: ReasonCode[];
  retryCount: number;
  candidateSetHash: string | null;
  orderSnapshotId: string | null;
  inputHash: string | null;
  lastJobRunId: string | null;
}

export const emptyResult = (indexId: number): IndexResult => ({
  indexId, status: "pending", geminiPrimary: null, geminiSecondary: null, claudePrimary: null, claudeSecondary: null, primaryAgree: null,
  jevOptionMap: null, jevChoice: null, jevConfidence: null, jevProbabilities: null, decisionSource: null, primaryConceptId: null,
  secondaryConceptIds: [], unbound: false, reviewReasons: [], retryCount: 0, candidateSetHash: null, orderSnapshotId: null, inputHash: null, lastJobRunId: null,
});
