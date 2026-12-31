import { pool } from "./l2oPool.ts";
import { normalizeConceptTitle } from "./problemConceptTransfer.ts";
import {
  TRANSFER_UNIT_NODES_SQL,
  buildResolvedUnitMeta,
  countChapterProblems,
  parseTransferUnitId,
  type TransactionalPool,
  type UnitTransferWorkLogPayload,
} from "./problemUnitTransfer.ts";

export class ProblemConceptToUnitTransferError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ProblemConceptToUnitTransferError";
    this.status = status;
  }
}

export interface ProblemConceptToUnitTransferInput {
  problemId: number;
  fromConceptId: number;
  toUnitId: string;
  reason?: string | null;
  actor: string;
}

export interface ProblemConceptToUnitTransferResult {
  ok: true;
  problemId: number;
  externalId: string;
  fromConceptId: number;
  fromConceptTitle: string;
  fromConceptExampleCount: number;
  toUnitId: string;
  toUnitName: string;
  toSubjectName: string;
  edgeAction: "moved" | "merged";
  newUnitEdgeId: number;
  retiredConceptEdgeId: number;
  retiredUnitEdgeIds: number[];
  toUnitProblemCount: number;
}

export interface TransferProblemConceptToUnitDeps {
  db?: TransactionalPool;
  writeLog?: (entry: UnitTransferWorkLogPayload) => Promise<void>;
}

export interface ProblemConceptToUnitEdgeInput {
  problemId: number;
  fromConceptId: number;
  to: NonNullable<ReturnType<typeof parseTransferUnitId>>;
  reason?: string | null;
  actor: string;
}

export interface ProblemConceptToUnitEdgeResult {
  edgeAction: "moved" | "merged";
  newUnitEdgeId: number;
  retiredConceptEdgeId: number;
  retiredUnitEdgeIds: number[];
}

// 개념 엣지 soft-supersede + 단원 엣지 이동/병합 핵심 SQL (트랜잭션 안에서 호출).
export async function transferProblemConceptToUnitEdge(
  client: import("./problemUnitTransfer.ts").Queryable,
  input: ProblemConceptToUnitEdgeInput
): Promise<ProblemConceptToUnitEdgeResult> {
  const { problemId, fromConceptId, to, actor } = input;
  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const judgedBy = `human:${actor}`;

  // 개념 엣지 정리
  const conceptEdgeRes = await client.query(
    `SELECT id::int AS id
       FROM kg.problem_concept_edges
      WHERE problem_id = $1 AND concept_id = $2 AND is_active = true
      ORDER BY id
      FOR UPDATE`,
    [problemId, fromConceptId]
  );
  const conceptEdge = conceptEdgeRes.rows[0];
  if (!conceptEdge) {
    throw new ProblemConceptToUnitTransferError("현재 개념에 연결된 예제를 찾을 수 없습니다.", 404);
  }
  const retiredConceptEdgeId = Number(conceptEdge.id);
  await client.query(
    `UPDATE kg.problem_concept_edges
        SET is_active = false,
            superseded_at = now(),
            updated_at = now()
      WHERE problem_id = $1 AND concept_id = $2 AND is_active = true`,
    [problemId, fromConceptId]
  );

  // 단원 엣지 정리
  const active = await client.query(
    `SELECT id, unit_id, relation_kind, display_order
       FROM kg.problem_unit_edges
      WHERE problem_id = $1 AND is_active = true
      ORDER BY id
      FOR UPDATE`,
    [problemId]
  );
  const toDbUnitId = to.dbUnitId;
  const retireIds: number[] = [];
  for (const row of active.rows) {
    const uid = String(row.unit_id);
    let retire = false;
    if ((uid.startsWith("L3-MID") || uid.startsWith("L4-H")) && uid !== toDbUnitId) retire = true;
    else if (to.kind === "high-chapter" && uid.startsWith("L1-")) retire = true;
    else if (to.kind === "extra" && uid.startsWith("L1-") && uid !== toDbUnitId) retire = true;
    if (retire) retireIds.push(Number(row.id));
  }
  const existingTarget = active.rows.find(
    (r) => String(r.unit_id) === toDbUnitId && !retireIds.includes(Number(r.id))
  );

  if (retireIds.length > 0) {
    await client.query(
      `UPDATE kg.problem_unit_edges
          SET is_active = false,
              superseded_at = now(),
              updated_at = now()
        WHERE id = ANY($1::bigint[])`,
      [retireIds]
    );
  }

  let newUnitEdgeId: number;
  let edgeAction: "moved" | "merged";
  if (existingTarget) {
    newUnitEdgeId = Number(existingTarget.id);
    edgeAction = "merged";
    await client.query(
      `UPDATE kg.problem_unit_edges
          SET judged_by = $2,
              rationale = COALESCE($3, rationale),
              source = 'concept-to-unit-transfer',
              updated_at = now()
        WHERE id = $1`,
      [newUnitEdgeId, judgedBy, normalizedReason]
    );
  } else {
    const orderRes = await client.query(
      `SELECT COALESCE(MAX(display_order), 0)::int + 1 AS next_order
         FROM kg.problem_unit_edges
        WHERE unit_id = $1 AND is_active = true`,
      [toDbUnitId]
    );
    const nextOrder = Number(orderRes.rows[0]?.next_order ?? 1);
    const ins = await client.query(
      `INSERT INTO kg.problem_unit_edges (
         problem_id, unit_id, relation_kind, display_order, judged_by, rationale, source
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'concept-to-unit-transfer')
       RETURNING id::int AS id`,
      [
        problemId,
        toDbUnitId,
        to.extraL1 ? "essential_type" : "chapter_problem",
        nextOrder,
        judgedBy,
        normalizedReason,
      ]
    );
    newUnitEdgeId = Number(ins.rows[0].id);
    edgeAction = "moved";
  }

  if (retireIds.length > 0) {
    await client.query(
      `UPDATE kg.problem_unit_edges
          SET superseded_by = $2
        WHERE id = ANY($1::bigint[])`,
      [retireIds, newUnitEdgeId]
    );
  }

  return {
    edgeAction,
    newUnitEdgeId,
    retiredConceptEdgeId,
    retiredUnitEdgeIds: retireIds,
  };
}

// 개념 예제를 단원 문제로 옮긴다 (개념 엣지 soft-supersede + 단원 엣지 이동/병합).
export async function transferProblemConceptToUnit(
  input: ProblemConceptToUnitTransferInput,
  deps?: TransferProblemConceptToUnitDeps
): Promise<ProblemConceptToUnitTransferResult> {
  const { problemId, fromConceptId, actor } = input;
  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);
  const client = await db.connect();

  let result: ProblemConceptToUnitTransferResult;
  let sourceBook: string | null = null;

  try {
    await client.query("BEGIN");

    const probRes = await client.query(
      `SELECT id::int AS id, external_id, source_book
         FROM kg.problems
        WHERE id = $1 AND is_active = true`,
      [problemId]
    );
    const problem = probRes.rows[0];
    if (!problem) {
      throw new ProblemConceptToUnitTransferError("해당 예제를 찾을 수 없습니다.", 404);
    }
    const externalId = String(problem.external_id);
    sourceBook = problem.source_book == null ? null : String(problem.source_book);

    const conceptRes = await client.query(
      `SELECT id::int AS id, source_id, title
         FROM kg.math_concepts
        WHERE id = $1`,
      [fromConceptId]
    );
    const conceptRow = conceptRes.rows[0];
    if (!conceptRow) {
      throw new ProblemConceptToUnitTransferError("현재 개념을 찾을 수 없습니다.", 404);
    }
    const fromConceptTitle = normalizeConceptTitle(conceptRow.title, conceptRow.source_id, fromConceptId);

    const to = parseTransferUnitId(input.toUnitId);
    if (!to) {
      throw new ProblemConceptToUnitTransferError(
        `지원하지 않는 대상 단원 ID입니다: ${input.toUnitId}`,
        400
      );
    }
    const unitsRes = await client.query(TRANSFER_UNIT_NODES_SQL, [[to.dbUnitId]]);
    const toNodeRow = unitsRes.rows.find((r) => String(r.id) === to.dbUnitId);
    if (!toNodeRow) {
      throw new ProblemConceptToUnitTransferError("전이할 대상 단원을 찾을 수 없습니다.", 404);
    }
    const toMeta = buildResolvedUnitMeta(to, toNodeRow);

    const edgeRes = await transferProblemConceptToUnitEdge(client, {
      problemId,
      fromConceptId,
      to,
      reason: normalizedReason,
      actor,
    });
    const { edgeAction, newUnitEdgeId, retiredConceptEdgeId, retiredUnitEdgeIds: retireIds } = edgeRes;

    const countRes = await client.query(
      `SELECT COUNT(DISTINCT pce.problem_id)::int AS example_count
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.is_active = true
          AND pce.concept_id = $1`,
      [fromConceptId]
    );
    const fromConceptExampleCount = Number(countRes.rows[0]?.example_count ?? 0);
    const toUnitProblemCount = await countChapterProblems(client, to.unitId);

    await client.query("COMMIT");

    result = {
      ok: true,
      problemId,
      externalId,
      fromConceptId,
      fromConceptTitle,
      fromConceptExampleCount,
      toUnitId: toMeta.unitId,
      toUnitName: toMeta.unitName,
      toSubjectName: toMeta.subjectName,
      edgeAction,
      newUnitEdgeId,
      retiredConceptEdgeId,
      retiredUnitEdgeIds: retireIds,
      toUnitProblemCount,
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  if (deps?.writeLog) {
    const baseSummary = `예제 단원 전이 (${result.externalId}): '${result.fromConceptTitle}' → ${result.toSubjectName} ${result.toUnitName}${
      result.edgeAction === "merged" ? " (병합)" : ""
    }`;
    const summary = normalizedReason ? `${baseSummary} — ${normalizedReason.slice(0, 80)}` : baseSummary;
    try {
      await deps.writeLog({
        category: "problem",
        action: "migrate",
        summary,
        itemCount: 1,
        bookStem: sourceBook,
        actor,
        detail: { ...result, reason: normalizedReason },
      });
    } catch (e) {
      console.error("[problem-concept-unit-transfer] work_log 기록 실패", e);
    }
  }

  return result;
}
