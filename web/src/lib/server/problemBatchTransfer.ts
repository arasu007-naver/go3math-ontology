import { pool } from "./l2oPool.ts";
import { CANDIDATE_TRANSFER_SOURCE } from "./conceptExampleRegister.ts";
import {
  ProblemTransferError,
  normalizeConceptTitle,
  transferProblemConceptEdge,
  type TransactionalPool,
  type TransferWorkLogPayload,
} from "./problemConceptTransfer.ts";
import {
  ProblemConceptToUnitTransferError,
  transferProblemConceptToUnitEdge,
} from "./problemConceptToUnitTransfer.ts";
import {
  ProblemUnitTransferError,
  TRANSFER_UNIT_NODES_SQL,
  buildResolvedUnitMeta,
  countChapterProblems,
  parseTransferUnitId,
  transferProblemUnitEdge,
} from "./problemUnitTransfer.ts";

export class BatchProblemTransferError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BatchProblemTransferError";
    this.status = status;
  }
}

export type BatchTransferTarget =
  | { kind: "concept"; conceptId: number }
  | { kind: "unit"; unitId: string };

export interface BatchProblemTransferInput {
  exampleProblemIds?: number[];
  candidateProblemIds?: number[];
  fromConceptId?: number | null;
  fromUnitId?: string | null;
  target: BatchTransferTarget;
  reason?: string | null;
  actor: string;
}

export type BatchProblemTransferTargetResult =
  | {
      kind: "concept";
      conceptId: number;
      conceptTitle: string;
      exampleCount: number;
    }
  | {
      kind: "unit";
      unitId: string;
      unitName: string;
      subjectName: string;
      problemCount: number;
    };

export interface BatchProblemTransferResult {
  ok: true;
  totalCount: number;
  movedCount: number;
  mergedCount: number;
  transferredExampleIds: number[];
  transferredCandidateIds: number[];
  target: BatchProblemTransferTargetResult;
  fromConceptId: number | null;
  fromConceptExampleCount: number | null;
  fromUnitId: string | null;
}

export interface BatchProblemTransferDeps {
  db?: TransactionalPool;
  writeLog?: (entry: TransferWorkLogPayload) => Promise<void>;
}

function wrapTransferError(err: unknown): never {
  if (err instanceof BatchProblemTransferError) throw err;
  if (
    err instanceof ProblemTransferError ||
    err instanceof ProblemUnitTransferError ||
    err instanceof ProblemConceptToUnitTransferError
  ) {
    throw new BatchProblemTransferError(err.message, err.status);
  }
  throw err;
}

/**
 * 선택한 여러 문제(개념의 기존 예제 + 후보 목록의 단원 문제 모두 포함)를
 * 하나의 대상 개념 또는 하나의 대상 단원으로 단일 트랜잭션에서 일괄 전이한다.
 */
export async function transferProblemsBatch(
  input: BatchProblemTransferInput,
  deps?: BatchProblemTransferDeps
): Promise<BatchProblemTransferResult> {
  const exampleProblemIds = [...new Set(input.exampleProblemIds ?? [])];
  const exampleSet = new Set(exampleProblemIds);
  // 같은 문제가 예제·후보 양쪽에서 선택된 경우 예제 전이(기존 개념 엣지 해제 포함)를 우선한다.
  const candidateProblemIds = [...new Set(input.candidateProblemIds ?? [])].filter(
    (id) => !exampleSet.has(id)
  );
  const allProblemIds = [...exampleProblemIds, ...candidateProblemIds];

  if (allProblemIds.length === 0) {
    throw new BatchProblemTransferError("전이할 문제를 1개 이상 선택해 주세요.", 400);
  }
  if (allProblemIds.length > 200) {
    throw new BatchProblemTransferError("한 번에 최대 200개까지 일괄 전이할 수 있습니다.", 400);
  }

  const fromConceptId =
    input.fromConceptId != null && Number.isInteger(input.fromConceptId) && input.fromConceptId > 0
      ? input.fromConceptId
      : null;
  const fromUnitId = input.fromUnitId?.trim() || null;

  if (exampleProblemIds.length > 0 && fromConceptId == null) {
    throw new BatchProblemTransferError("기존 예제를 전이하려면 현재 개념 ID(fromConceptId)가 필요합니다.", 400);
  }

  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const judgedBy = `human:${input.actor}`;

  // 대상 사전 검증
  if (input.target.kind === "concept") {
    if (exampleProblemIds.length > 0 && input.target.conceptId === fromConceptId) {
      throw new BatchProblemTransferError(
        "현재 개념에 속한 예제는 같은 개념으로 전이할 수 없습니다.",
        400
      );
    }
  } else {
    const parsedTo = parseTransferUnitId(input.target.unitId);
    if (!parsedTo) {
      throw new BatchProblemTransferError(
        `지원하지 않는 대상 단원 ID입니다: ${input.target.unitId}`,
        400
      );
    }
    if (candidateProblemIds.length > 0) {
      if (!fromUnitId) {
        throw new BatchProblemTransferError(
          "후보 문제를 단원으로 전이하려면 현재 단원 ID(fromUnitId)가 필요합니다.",
          400
        );
      }
      const parsedFrom = parseTransferUnitId(fromUnitId);
      if (!parsedFrom) {
        throw new BatchProblemTransferError(
          `지원하지 않는 원본 단원 ID입니다: ${fromUnitId}`,
          400
        );
      }
      if (parsedFrom.unitId === parsedTo.unitId) {
        throw new BatchProblemTransferError(
          "후보 문제는 현재 단원과 같은 단원으로 전이할 수 없습니다.",
          400
        );
      }
    }
  }

  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);
  const client = await db.connect();

  let result: BatchProblemTransferResult;
  let sourceBook: string | null = null;
  let fromConceptTitle: string | null = null;

  try {
    await client.query("BEGIN");

    // 1. 모든 대상 문제 존재 확인
    const probRes = await client.query(
      `SELECT id::int AS id, external_id, source_book
         FROM kg.problems
        WHERE id = ANY($1::bigint[]) AND is_active = true`,
      [allProblemIds]
    );
    const foundProblemIds = new Set(probRes.rows.map((r) => Number(r.id)));
    const missing = allProblemIds.filter((id) => !foundProblemIds.has(id));
    if (missing.length > 0) {
      throw new BatchProblemTransferError(`문제를 찾을 수 없습니다: ${missing.join(",")}`, 404);
    }
    const firstBook = probRes.rows.find((r) => r.source_book != null)?.source_book;
    sourceBook = firstBook == null ? null : String(firstBook);

    let movedCount = 0;
    let mergedCount = 0;

    if (input.target.kind === "concept") {
      const toConceptId = input.target.conceptId;
      const conceptQueryIds =
        fromConceptId != null && fromConceptId !== toConceptId
          ? [fromConceptId, toConceptId]
          : [toConceptId];

      const conceptsRes = await client.query(
        `SELECT id::int AS id, source_id, title
           FROM kg.math_concepts
          WHERE id = ANY($1::bigint[])`,
        [conceptQueryIds]
      );
      const conceptById = new Map<number, Record<string, unknown>>(
        conceptsRes.rows.map((r) => [Number(r.id), r])
      );

      const toConceptRow = conceptById.get(toConceptId);
      if (!toConceptRow) {
        throw new BatchProblemTransferError("전이할 대상 개념을 찾을 수 없습니다.", 404);
      }
      const toConceptTitle = normalizeConceptTitle(
        toConceptRow.title,
        toConceptRow.source_id,
        toConceptId
      );

      if (exampleProblemIds.length > 0) {
        const fromConceptRow = conceptById.get(fromConceptId!);
        if (!fromConceptRow) {
          throw new BatchProblemTransferError("현재 개념을 찾을 수 없습니다.", 404);
        }
        fromConceptTitle = normalizeConceptTitle(
          fromConceptRow.title,
          fromConceptRow.source_id,
          fromConceptId!
        );
      }

      // 2A. 기존 예제 → 대상 개념 (soft-supersede)
      for (const problemId of exampleProblemIds) {
        const edgeRes = await transferProblemConceptEdge(client, {
          problemId,
          fromConceptId: fromConceptId!,
          toConceptId,
          reason: normalizedReason,
          actor: input.actor,
        });
        if (edgeRes.edgeAction === "merged") mergedCount += 1;
        else movedCount += 1;
      }

      // 2B. 후보 문제 → 대상 개념 (candidate-transfer 엣지 등록/갱신)
      if (candidateProblemIds.length > 0) {
        const orderRes = await client.query(
          `SELECT COALESCE(MAX(display_order), 0)::int AS max_order
             FROM kg.problem_concept_edges
            WHERE concept_id = $1 AND is_active = true`,
          [toConceptId]
        );
        let nextOrder = Number(orderRes.rows[0]?.max_order ?? 0) + 1;

        for (const problemId of candidateProblemIds) {
          const edges = await client.query(
            `SELECT concept_id::int AS concept_id, is_primary
               FROM kg.problem_concept_edges
              WHERE problem_id = $1 AND is_active = true
              FOR UPDATE`,
            [problemId]
          );
          if (edges.rows.some((r) => Number(r.concept_id) === toConceptId)) {
            await client.query(
              `UPDATE kg.problem_concept_edges
                  SET source = '${CANDIDATE_TRANSFER_SOURCE}',
                      judged_by = $3,
                      rationale = COALESCE($4, rationale),
                      updated_at = now()
                WHERE problem_id = $1 AND concept_id = $2 AND is_active = true`,
              [problemId, toConceptId, judgedBy, normalizedReason]
            );
            mergedCount += 1;
            continue;
          }
          const hasPrimary = edges.rows.some((r) => Boolean(r.is_primary));
          await client.query(
            `INSERT INTO kg.problem_concept_edges (
               problem_id, concept_id, is_primary, relation_kind, display_order,
               confidence, judged_by, rationale, source
             )
             VALUES (
               $1, $2, $3,
               ${hasPrimary ? "'secondary_concept'" : "'primary_concept'"},
               $4, NULL, $5, $6, '${CANDIDATE_TRANSFER_SOURCE}'
             )`,
            [problemId, toConceptId, !hasPrimary, nextOrder, judgedBy, normalizedReason]
          );
          nextOrder += 1;
          movedCount += 1;
        }
      }

      const countsRes = await client.query(
        `SELECT pce.concept_id::int AS concept_id,
                COUNT(DISTINCT pce.problem_id)::int AS example_count
           FROM kg.problem_concept_edges pce
           JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
          WHERE pce.is_active = true
            AND pce.concept_id = ANY($1::bigint[])
          GROUP BY pce.concept_id`,
        [conceptQueryIds]
      );
      const countById = new Map<number, number>(
        countsRes.rows.map((r) => [Number(r.concept_id), Number(r.example_count ?? 0)])
      );

      await client.query("COMMIT");

      result = {
        ok: true,
        totalCount: allProblemIds.length,
        movedCount,
        mergedCount,
        transferredExampleIds: exampleProblemIds,
        transferredCandidateIds: candidateProblemIds,
        target: {
          kind: "concept",
          conceptId: toConceptId,
          conceptTitle: toConceptTitle,
          exampleCount: countById.get(toConceptId) ?? 0,
        },
        fromConceptId,
        fromConceptExampleCount:
          fromConceptId != null ? (countById.get(fromConceptId) ?? 0) : null,
        fromUnitId,
      };
    } else {
      // 대상 = 단원
      const parsedTo = parseTransferUnitId(input.target.unitId)!;
      const parsedFrom =
        candidateProblemIds.length > 0 && fromUnitId ? parseTransferUnitId(fromUnitId)! : null;

      if (exampleProblemIds.length > 0) {
        const conceptRes = await client.query(
          `SELECT id::int AS id, source_id, title
             FROM kg.math_concepts
            WHERE id = $1`,
          [fromConceptId!]
        );
        const conceptRow = conceptRes.rows[0];
        if (!conceptRow) {
          throw new BatchProblemTransferError("현재 개념을 찾을 수 없습니다.", 404);
        }
        fromConceptTitle = normalizeConceptTitle(
          conceptRow.title,
          conceptRow.source_id,
          fromConceptId!
        );
      }

      const dbUnitIds =
        parsedFrom && parsedFrom.dbUnitId !== parsedTo.dbUnitId
          ? [parsedFrom.dbUnitId, parsedTo.dbUnitId]
          : [parsedTo.dbUnitId];
      const unitsRes = await client.query(TRANSFER_UNIT_NODES_SQL, [dbUnitIds]);
      const nodeById = new Map<string, Record<string, unknown>>(
        unitsRes.rows.map((r) => [String(r.id), r])
      );

      const toNodeRow = nodeById.get(parsedTo.dbUnitId);
      if (!toNodeRow) {
        throw new BatchProblemTransferError("전이할 대상 단원을 찾을 수 없습니다.", 404);
      }
      const toMeta = buildResolvedUnitMeta(parsedTo, toNodeRow);

      let fromMeta: ReturnType<typeof buildResolvedUnitMeta> | null = null;
      if (parsedFrom) {
        const fromNodeRow = nodeById.get(parsedFrom.dbUnitId);
        if (!fromNodeRow) {
          throw new BatchProblemTransferError("현재 단원을 찾을 수 없습니다.", 404);
        }
        fromMeta = buildResolvedUnitMeta(parsedFrom, fromNodeRow);
      }

      // 2A. 기존 예제 → 대상 단원
      for (const problemId of exampleProblemIds) {
        const edgeRes = await transferProblemConceptToUnitEdge(client, {
          problemId,
          fromConceptId: fromConceptId!,
          to: parsedTo,
          reason: normalizedReason,
          actor: input.actor,
        });
        if (edgeRes.edgeAction === "merged") mergedCount += 1;
        else movedCount += 1;
      }

      // 2B. 후보 문제 → 대상 단원
      for (const problemId of candidateProblemIds) {
        const edgeRes = await transferProblemUnitEdge(client, {
          problemId,
          fromUnitId: parsedFrom!.unitId,
          toUnitId: parsedTo.unitId,
          fromSubjectId: fromMeta?.subjectId ?? null,
          toSubjectId: toMeta.subjectId,
          reason: normalizedReason,
          actor: input.actor,
        });
        if (edgeRes.edgeAction === "merged") mergedCount += 1;
        else movedCount += 1;
      }

      let fromConceptExampleCount: number | null = null;
      if (fromConceptId != null) {
        const countRes = await client.query(
          `SELECT COUNT(DISTINCT pce.problem_id)::int AS example_count
             FROM kg.problem_concept_edges pce
             JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
            WHERE pce.is_active = true
              AND pce.concept_id = $1`,
          [fromConceptId]
        );
        fromConceptExampleCount = Number(countRes.rows[0]?.example_count ?? 0);
      }
      const toUnitProblemCount = await countChapterProblems(client, parsedTo.unitId);

      await client.query("COMMIT");

      result = {
        ok: true,
        totalCount: allProblemIds.length,
        movedCount,
        mergedCount,
        transferredExampleIds: exampleProblemIds,
        transferredCandidateIds: candidateProblemIds,
        target: {
          kind: "unit",
          unitId: toMeta.unitId,
          unitName: toMeta.unitName,
          subjectName: toMeta.subjectName,
          problemCount: toUnitProblemCount,
        },
        fromConceptId,
        fromConceptExampleCount,
        fromUnitId,
      };
    }
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    wrapTransferError(e);
  } finally {
    client.release();
  }

  if (deps?.writeLog) {
    const targetLabel =
      result.target.kind === "concept"
        ? `'${result.target.conceptTitle}' 개념`
        : `${result.target.subjectName} ${result.target.unitName} 단원`;
    const parts: string[] = [];
    if (result.transferredExampleIds.length > 0) {
      parts.push(`예제 ${result.transferredExampleIds.length}`);
    }
    if (result.transferredCandidateIds.length > 0) {
      parts.push(`후보 ${result.transferredCandidateIds.length}`);
    }
    const originPrefix = fromConceptTitle ? `'${fromConceptTitle}' → ` : "";
    const baseSummary = `일괄 개념 전이 (${parts.join(" · ")}): ${originPrefix}${targetLabel}`;
    const summary = normalizedReason
      ? `${baseSummary} — ${normalizedReason.slice(0, 80)}`
      : baseSummary;

    try {
      await deps.writeLog({
        category: "problem",
        action: "migrate",
        summary,
        itemCount: result.totalCount,
        bookStem: sourceBook,
        actor: input.actor,
        detail: {
          totalCount: result.totalCount,
          movedCount: result.movedCount,
          mergedCount: result.mergedCount,
          transferredExampleIds: result.transferredExampleIds,
          transferredCandidateIds: result.transferredCandidateIds,
          fromConceptId: result.fromConceptId,
          fromUnitId: result.fromUnitId,
          target: result.target,
          reason: normalizedReason,
        },
      });
    } catch (e) {
      console.error("[problem-batch-transfer] work_log 기록 실패", e);
    }
  }

  return result;
}
