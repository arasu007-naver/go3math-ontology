import {
  LEGACY_AUTO_CONCEPT_SOURCE,
  OUT_OF_CURRICULUM,
  PROTECTED_EDGE_SOURCES,
  type ApplyPlan,
  type ApprovedReviewRow,
  type CurrentProblemEdges,
} from "./types.ts";

function isChapterUnitId(unitId: string): boolean {
  return unitId.startsWith("L4-H") || unitId.startsWith("L3-MID");
}

function hasProtectedEdges(current: CurrentProblemEdges): boolean {
  if (current.handEdited) return true;
  if (current.unitEdges.some((e) => PROTECTED_EDGE_SOURCES.has(e.source))) return true;
  if (current.conceptEdges.some((e) => PROTECTED_EDGE_SOURCES.has(e.source))) return true;
  return false;
}

export function planApply(
  row: ApprovedReviewRow,
  current: CurrentProblemEdges,
  validUnitIds: Set<string>,
  opts?: { ignoreProtection?: boolean; ignoreInactive?: boolean }
): ApplyPlan {
  if (!opts?.ignoreInactive && !current.isActive) return { skip: "inactive" };
  if (!opts?.ignoreProtection && hasProtectedEdges(current)) return { skip: "conflict" };

  const targetUnitId = (row.overrideUnitId || row.proposedUnitId).trim();
  if (!targetUnitId || (targetUnitId !== OUT_OF_CURRICULUM && !validUnitIds.has(targetUnitId))) {
    return { skip: "unknown_unit" };
  }

  if (targetUnitId === OUT_OF_CURRICULUM) {
    const retireUnitEdgeIds = current.unitEdges
      .filter((e) => isChapterUnitId(e.unitId))
      .map((e) => e.id);
    const retireConceptEdgeIds = current.conceptEdges
      .filter((e) => e.source === LEGACY_AUTO_CONCEPT_SOURCE)
      .map((e) => e.id);
    return {
      problemId: row.problemId,
      targetUnitId,
      edgeAction: "out_of_curriculum",
      keepUnitEdgeId: null,
      insertUnitId: null,
      retireUnitEdgeIds,
      retireConceptEdgeIds,
    };
  }

  const existingTarget = current.unitEdges.find((e) => e.unitId === targetUnitId) ?? null;
  const retireUnitEdgeIds = current.unitEdges
    .filter((e) => isChapterUnitId(e.unitId) && e.unitId !== targetUnitId)
    .map((e) => e.id);
  const retireConceptEdgeIds = current.conceptEdges
    .filter((e) => e.source === LEGACY_AUTO_CONCEPT_SOURCE && e.unitId !== targetUnitId)
    .map((e) => e.id);

  return {
    problemId: row.problemId,
    targetUnitId,
    edgeAction: existingTarget ? "merged" : "moved",
    keepUnitEdgeId: existingTarget ? existingTarget.id : null,
    insertUnitId: existingTarget ? null : targetUnitId,
    retireUnitEdgeIds,
    retireConceptEdgeIds,
  };
}
