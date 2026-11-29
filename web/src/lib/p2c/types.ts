// p2c(problem2concepts) 공용 타입. 스펙: 카드 #207, docs/p2c-schema.md
export type Extractor = "gemini" | "claude";
export const EXTRACTORS: Extractor[] = ["gemini", "claude"];
export type ModelName = Extractor | "jev";

export interface Option {
  id: string;
  text: string;
}
export interface Pick {
  id: string;
  prob: number;
  evidenceSteps: string[];
  reason?: string;
}

export interface ProblemInput {
  problemId: number;
  meta: { year?: number; exam?: string; month?: number; subject?: string; number?: number; points?: number };
  problemText: string; // 원문, AsciiMath backtick 유지
  solutionText: string;
  steps: string[]; // 해답 S1..Sn (코드 분할). 잘렸으면 중략 표시 한 줄이 끼어 있다
  legacyHints: { conceptId: string; name: string }[];
  truncated: boolean;
  inputHash: string;
}

export interface Usage {
  inputTokens?: number;
  outputTokens?: number;
  cachedInputTokens?: number;
  cacheWriteTokens?: number;
  costUsd?: number;
}
export interface CallMeta {
  raw: unknown;
  model: string;
  latencyMs: number;
  error?: string; // not_configured | invalid_output:* | HTTP … | jev_invalid
  usage?: Usage;
  attempt?: number;
}

export interface ExtractInput {
  problem: ProblemInput;
  candidates: Option[];
  promptVersion: string;
}
export interface ExtractOutput extends CallMeta {
  concepts: Pick[]; // 1~3개, 순서 무의미
}

export interface Proposal {
  primary: Option;
  secondary: Option[];
}
export interface JevInput {
  problem: ProblemInput;
  proposals: { A: Proposal; B: Proposal };
  promptVersion: string;
}
export interface JevOutput extends CallMeta {
  choice: "A" | "B" | null;
  confidence: number;
  probabilities: Record<string, number>;
}

export interface ExtractorAdapter {
  name: Extractor;
  model: string;
  extract(i: ExtractInput, signal?: AbortSignal): Promise<ExtractOutput>;
}
export interface JevAdapter {
  model: string;
  choose(i: JevInput, signal?: AbortSignal): Promise<JevOutput>;
}

// 개념 id → 교육과정 순서 키 [학교급, 학년, 학기, 과목순서, 단원번호, 단원 내 개념 순서]. 키가 없으면 순서 누락.
export type OrderKey = number[];
export type OrderMap = Map<string, OrderKey>;

export type Status =
  | "pending"
  | "auto_confirmed"
  | "needs_review"
  | "reviewed"
  | "human_review"
  | "overridden"
  | "applied"
  | "skipped_no_text"
  | "skipped_no_solution";
export const LOCKED: Status[] = ["overridden", "applied"];

export type ReasonCode =
  | "model_failed"
  | "jev_failed"
  | "jev_invalid"
  | "jev_low_conf"
  | "order_missing"
  | "truncated"
  | "order_tie"
  | "candidate_fallback"
  | "hint_conflict";
// 사람 확인이 필요한 사유(나머지는 정보용)
export const BLOCKING_REASONS: ReasonCode[] = ["model_failed", "jev_failed", "jev_invalid", "jev_low_conf", "order_missing"];

export type DecisionSource = "agreement" | "jev" | "manual";

// p2c.problem_result 한 행
export interface ProblemResult {
  problemId: number;
  status: Status;
  geminiConcepts: string[] | null; // 코드가 교육과정 역순으로 정렬한 결과
  geminiPrimary: string | null;
  claudeConcepts: string[] | null;
  claudePrimary: string | null;
  primaryAgree: boolean | null;
  jevOptionMap: { A: Extractor; B: Extractor } | null;
  jevChoice: string | null;
  jevConfidence: number | null;
  jevProbabilities: Record<string, number> | null;
  decisionSource: DecisionSource | null;
  primaryConceptId: string | null;
  secondaryConceptIds: string[];
  finalUnitId: string | null;
  reviewReasons: ReasonCode[];
  retryCount: number;
  candidateSetHash: string | null;
  orderSnapshotId: string | null;
  inputHash: string | null;
  lastJobRunId: string | null;
}
