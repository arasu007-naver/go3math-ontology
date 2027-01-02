export const FIVE_BOOKS = [
  "수학독본",
  "이론수학대전",
  "증명수학",
  "알파테크닉 I",
  "알파테크닉 II",
  "특작_수학_10가나",
  "특작수학",
] as const;

export const OUT_OF_CURRICULUM = "OUT_OF_CURRICULUM" as const;

export const P2U_SOURCE = "p2u-v1" as const;

export const LEGACY_AUTO_CONCEPT_SOURCE = "suhak-dokbon-v1" as const;

export const PROTECTED_EDGE_SOURCES = new Set<string>([
  "problem-transfer",
  "concept-to-unit-transfer",
  "candidate-transfer",
  "unit-transfer",
]);

export type CurriculumFit = "standard" | "advanced" | "out_of_curriculum";
export type ReviewBucket = "auto_ready" | "needs_review";
export type ReviewStatus = "pending" | "approved" | "rejected" | "applied" | "on_hold";
export type JudgedBy = "agree" | "jev" | "manual";

export interface TargetUnitOption {
  unitId: string;
  subjectName: string;
  unitName: string;
  conceptPreview: string;
}

export interface P2uProblemInput {
  problemId: number;
  externalId: string;
  sourceBook: string;
  sectionLabel: string;
  problemMd: string;
  solutionMd: string;
  currentUnitIds: string[];
}

export interface ModelVote {
  unitId: string;
  confidence: number;
  curriculumFit: CurriculumFit;
  outReason: string | null;
  reason: string;
}

export interface JevVote {
  choice: "A" | "B" | null;
  confidence: number;
  error?: string;
}

export interface DecidedRow {
  proposedUnitId: string;
  curriculumFit: CurriculumFit;
  outReason: string | null;
  confidence: number;
  geminiUnitId: string | null;
  claudeUnitId: string | null;
  judgedBy: JudgedBy;
  reason: string;
  reviewBucket: ReviewBucket;
}

export type ConsensusResult =
  | { kind: "decided"; row: DecidedRow }
  | { kind: "disagree"; gemini: ModelVote; claude: ModelVote }
  | { kind: "incomplete"; failed: ("gemini" | "claude")[] };

export interface ApprovedReviewRow {
  problemId: number;
  proposedUnitId: string;
  overrideUnitId: string | null;
  curriculumFit: CurriculumFit;
  judgedBy: JudgedBy;
  reason: string;
}

export interface CurrentUnitEdge {
  id: number;
  unitId: string;
  source: string;
}

export interface CurrentConceptEdge {
  id: number;
  conceptId: number;
  unitId: string | null;
  source: string;
}

export interface CurrentProblemEdges {
  problemId: number;
  isActive: boolean;
  handEdited: boolean;
  unitEdges: CurrentUnitEdge[];
  conceptEdges: CurrentConceptEdge[];
}

export type ApplySkipReason = "inactive" | "conflict" | "unknown_unit";

export type ApplyPlan =
  | { skip: ApplySkipReason }
  | {
      problemId: number;
      targetUnitId: string;
      edgeAction: "moved" | "merged" | "out_of_curriculum";
      keepUnitEdgeId: number | null;
      insertUnitId: string | null;
      retireUnitEdgeIds: number[];
      retireConceptEdgeIds: number[];
    };

export interface ApplySummary {
  dryRun: boolean;
  targets: number;
  moved: number;
  merged: number;
  outOfCurriculum: number;
  skipped: Partial<Record<ApplySkipReason, number[]>>;
}
