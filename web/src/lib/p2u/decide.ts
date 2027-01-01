import {
  OUT_OF_CURRICULUM,
  type ConsensusResult,
  type CurriculumFit,
  type DecidedRow,
  type JevVote,
  type ModelVote,
} from "./types.ts";

export const DEFAULT_MIN_AUTO_CONFIDENCE = 0.85;

function isValidVote(v: ModelVote | null, allowedIds: Set<string>): v is ModelVote {
  return !!v && typeof v.unitId === "string" && allowedIds.has(v.unitId) && Number.isFinite(v.confidence);
}

function normalizeFit(unitId: string, fit: CurriculumFit): CurriculumFit {
  return unitId === OUT_OF_CURRICULUM ? "out_of_curriculum" : fit;
}

export function decideConsensus(
  g: ModelVote | null,
  c: ModelVote | null,
  allowedIds: Set<string>,
  minAutoConf = DEFAULT_MIN_AUTO_CONFIDENCE
): ConsensusResult {
  const failed: ("gemini" | "claude")[] = [];
  if (!isValidVote(g, allowedIds)) failed.push("gemini");
  if (!isValidVote(c, allowedIds)) failed.push("claude");
  if (failed.length > 0) return { kind: "incomplete", failed };

  const gv = g!;
  const cv = c!;
  if (gv.unitId === cv.unitId) {
    const avgConf = Math.round(((gv.confidence + cv.confidence) / 2) * 1000) / 1000;
    const fit: CurriculumFit =
      gv.unitId === OUT_OF_CURRICULUM
        ? "out_of_curriculum"
        : gv.curriculumFit === "advanced" || cv.curriculumFit === "advanced"
          ? "advanced"
          : "standard";
    const isAutoReady = fit !== "out_of_curriculum" && gv.unitId !== OUT_OF_CURRICULUM && avgConf >= minAutoConf;
    return {
      kind: "decided",
      row: {
        proposedUnitId: gv.unitId,
        curriculumFit: fit,
        outReason: fit === "out_of_curriculum" ? gv.outReason ?? cv.outReason ?? "legacy_only" : null,
        confidence: avgConf,
        geminiUnitId: gv.unitId,
        claudeUnitId: cv.unitId,
        judgedBy: "agree",
        reason: cv.reason || gv.reason || "",
        reviewBucket: isAutoReady ? "auto_ready" : "needs_review",
      },
    };
  }

  return { kind: "disagree", gemini: gv, claude: cv };
}

export function resolveJevVote(jev: JevVote, g: ModelVote, c: ModelVote): DecidedRow {
  const chosen = jev.choice === "B" ? c : g;
  const fit = normalizeFit(chosen.unitId, chosen.curriculumFit);
  const conf = Number.isFinite(jev.confidence) && jev.confidence > 0 ? jev.confidence : chosen.confidence;
  return {
    proposedUnitId: chosen.unitId,
    curriculumFit: fit,
    outReason: fit === "out_of_curriculum" ? chosen.outReason ?? "legacy_only" : null,
    confidence: Math.round(conf * 1000) / 1000,
    geminiUnitId: g.unitId,
    claudeUnitId: c.unitId,
    judgedBy: "jev",
    reason: chosen.reason || "",
    reviewBucket: "needs_review",
  };
}
