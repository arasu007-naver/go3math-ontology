import { pool } from "./l2oPool.ts";
import { stripHtml } from "./legacyDb.ts";

export type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

export type TransactionalClient = Queryable & {
  release: () => void;
};

export type TransactionalPool = {
  connect: () => Promise<TransactionalClient>;
};

export class ProblemTransferError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ProblemTransferError";
    this.status = status;
  }
}

export interface ProblemTransferEdgeInput {
  problemId: number;
  fromConceptId: number;
  toConceptId: number;
  reason?: string | null;
  actor: string;
}

export interface ProblemTransferEdgeResult {
  edgeAction: "moved" | "merged";
  newEdgeId: number;
  retiredEdgeId: number;
}

export interface ProblemTransferInput {
  problemId: number;
  fromConceptId: number;
  toConceptId: number;
  reason?: string | null;
  actor: string;
}

export interface ProblemTransferResult {
  ok: true;
  problemId: number;
  externalId: string;
  fromConceptId: number;
  fromConceptTitle: string;
  toConceptId: number;
  toConceptTitle: string;
  edgeAction: "moved" | "merged";
  newEdgeId: number;
  retiredEdgeId: number;
  fromConceptExampleCount: number;
  toConceptExampleCount: number;
}

export interface TransferWorkLogPayload {
  category: "problem";
  action: "migrate";
  summary: string;
  itemCount: number;
  bookStem: string | null;
  actor: string;
  detail: Record<string, unknown>;
}

export interface TransferProblemConceptDeps {
  db?: TransactionalPool;
  writeLog?: (entry: TransferWorkLogPayload) => Promise<void>;
}

// kg.problem_concept_edges 소프트-슈퍼시드(soft-supersede) 핵심 SQL (트랜잭션 안에서 호출).
// 기존 주 엣지(fromEdge)를 먼저 비활성화한 뒤 대상 엣지를 INSERT/승격해야
// 유니크 인덱스 problem_concept_primary_active_uidx 가 충돌하지 않는다.
export async function transferProblemConceptEdge(
  client: Queryable,
  input: ProblemTransferEdgeInput
): Promise<ProblemTransferEdgeResult> {
  const { problemId, fromConceptId, toConceptId, actor } = input;
  if (fromConceptId === toConceptId) {
    throw new ProblemTransferError("같은 개념으로는 전이할 수 없습니다.", 400);
  }

  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const judgedBy = `human:${actor}`;

  const active = await client.query(
    `SELECT id, concept_id, is_primary, relation_kind, display_order
       FROM kg.problem_concept_edges
      WHERE problem_id = $1 AND is_active = true
      ORDER BY id
      FOR UPDATE`,
    [problemId]
  );

  const fromEdge = active.rows.find((r) => Number(r.concept_id) === fromConceptId);
  if (!fromEdge) {
    throw new ProblemTransferError("현재 개념에 연결된 예제를 찾을 수 없습니다.", 404);
  }

  const existingTarget = active.rows.find((r) => Number(r.concept_id) === toConceptId);
  const retiredEdgeId = Number(fromEdge.id);
  const fromIsPrimary = Boolean(fromEdge.is_primary);
  const fromRelationKind =
    typeof fromEdge.relation_kind === "string" && fromEdge.relation_kind
      ? fromEdge.relation_kind
      : fromIsPrimary
        ? "primary_concept"
        : "secondary_concept";

  // 1. 기존 (problemId, fromConceptId) 엣지를 먼저 비활성화한다.
  await client.query(
    `UPDATE kg.problem_concept_edges
        SET is_active = false,
            superseded_at = now(),
            updated_at = now()
      WHERE id = $1`,
    [retiredEdgeId]
  );

  // 2. 대상 개념 엣지를 활성화·승격·병합한다.
  let newEdgeId: number;
  let edgeAction: "moved" | "merged";

  if (existingTarget) {
    newEdgeId = Number(existingTarget.id);
    edgeAction = "merged";
    const targetIsPrimary = Boolean(existingTarget.is_primary);

    if (fromIsPrimary && !targetIsPrimary) {
      await client.query(
        `UPDATE kg.problem_concept_edges
            SET is_primary = true,
                relation_kind = 'primary_concept',
                judged_by = $2,
                confidence = NULL,
                rationale = $3,
                source = 'problem-transfer',
                updated_at = now()
          WHERE id = $1`,
        [newEdgeId, judgedBy, normalizedReason]
      );
    } else if (normalizedReason) {
      await client.query(
        `UPDATE kg.problem_concept_edges
            SET rationale = $2,
                judged_by = $3,
                updated_at = now()
          WHERE id = $1`,
        [newEdgeId, normalizedReason, judgedBy]
      );
    }
  } else {
    const orderRes = await client.query(
      `SELECT COALESCE(MAX(display_order), 0)::int + 1 AS next_order
         FROM kg.problem_concept_edges
        WHERE concept_id = $1 AND is_active = true`,
      [toConceptId]
    );
    const nextOrder = Number(orderRes.rows[0]?.next_order ?? 1);

    const ins = await client.query(
      `INSERT INTO kg.problem_concept_edges (
         problem_id,
         concept_id,
         is_primary,
         relation_kind,
         display_order,
         confidence,
         judged_by,
         rationale,
         source
       )
       VALUES ($1, $2, $3, $4, $5, NULL, $6, $7, 'problem-transfer')
       RETURNING id::int AS id`,
      [problemId, toConceptId, fromIsPrimary, fromRelationKind, nextOrder, judgedBy, normalizedReason]
    );
    newEdgeId = Number(ins.rows[0].id);
    edgeAction = "moved";
  }

  // 3. 비활성화된 기존 엣지에 superseded_by 연결
  await client.query(
    `UPDATE kg.problem_concept_edges
        SET superseded_by = $2
      WHERE id = $1`,
    [retiredEdgeId, newEdgeId]
  );

  return { edgeAction, newEdgeId, retiredEdgeId };
}

export function normalizeConceptTitle(title: unknown, sourceId: unknown, conceptId: number): string {
  const cleaned = stripHtml(title == null ? null : String(title)).trim();
  if (cleaned) return cleaned;
  if (sourceId != null && String(sourceId).trim()) return `개념 #${sourceId}`;
  return `개념 #${conceptId}`;
}

// 오배정된 개념 예제를 다른 개념으로 전이한다(트랜잭션 + 사후 작업 이력 기록).
export async function transferProblemConcept(
  input: ProblemTransferInput,
  deps?: TransferProblemConceptDeps
): Promise<ProblemTransferResult> {
  const { problemId, fromConceptId, toConceptId, actor } = input;
  if (fromConceptId === toConceptId) {
    throw new ProblemTransferError("같은 개념으로는 전이할 수 없습니다.", 400);
  }

  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);
  const client = await db.connect();

  let result: ProblemTransferResult;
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
      throw new ProblemTransferError("해당 예제를 찾을 수 없습니다.", 404);
    }
    const externalId = String(problem.external_id);
    sourceBook = problem.source_book == null ? null : String(problem.source_book);

    const conceptsRes = await client.query(
      `SELECT id::int AS id, source_id, title
         FROM kg.math_concepts
        WHERE id = ANY($1::bigint[])`,
      [[fromConceptId, toConceptId]]
    );
    const conceptById = new Map<number, Record<string, unknown>>(
      conceptsRes.rows.map((r) => [Number(r.id), r])
    );

    const fromConceptRow = conceptById.get(fromConceptId);
    const toConceptRow = conceptById.get(toConceptId);
    if (!toConceptRow) {
      throw new ProblemTransferError("전이할 대상 개념을 찾을 수 없습니다.", 404);
    }
    if (!fromConceptRow) {
      throw new ProblemTransferError("현재 개념에 연결된 예제를 찾을 수 없습니다.", 404);
    }

    const fromConceptTitle = normalizeConceptTitle(fromConceptRow.title, fromConceptRow.source_id, fromConceptId);
    const toConceptTitle = normalizeConceptTitle(toConceptRow.title, toConceptRow.source_id, toConceptId);

    const edgeRes = await transferProblemConceptEdge(client, {
      problemId,
      fromConceptId,
      toConceptId,
      reason: normalizedReason,
      actor,
    });

    const countsRes = await client.query(
      `SELECT pce.concept_id::int AS concept_id,
              COUNT(DISTINCT pce.problem_id)::int AS example_count
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.is_active = true
          AND pce.concept_id = ANY($1::bigint[])
        GROUP BY pce.concept_id`,
      [[fromConceptId, toConceptId]]
    );
    const countById = new Map<number, number>(
      countsRes.rows.map((r) => [Number(r.concept_id), Number(r.example_count ?? 0)])
    );

    await client.query("COMMIT");

    result = {
      ok: true,
      problemId,
      externalId,
      fromConceptId,
      fromConceptTitle,
      toConceptId,
      toConceptTitle,
      edgeAction: edgeRes.edgeAction,
      newEdgeId: edgeRes.newEdgeId,
      retiredEdgeId: edgeRes.retiredEdgeId,
      fromConceptExampleCount: countById.get(fromConceptId) ?? 0,
      toConceptExampleCount: countById.get(toConceptId) ?? 0,
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  if (deps?.writeLog) {
    const baseSummary = `예제 개념 전이 (${result.externalId}): '${result.fromConceptTitle}' → '${result.toConceptTitle}'${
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
        detail: {
          problemId: result.problemId,
          externalId: result.externalId,
          fromConceptId: result.fromConceptId,
          fromConceptTitle: result.fromConceptTitle,
          toConceptId: result.toConceptId,
          toConceptTitle: result.toConceptTitle,
          edgeAction: result.edgeAction,
          newEdgeId: result.newEdgeId,
          retiredEdgeId: result.retiredEdgeId,
          fromConceptExampleCount: result.fromConceptExampleCount,
          toConceptExampleCount: result.toConceptExampleCount,
          reason: normalizedReason,
        },
      });
    } catch (e) {
      console.error("[problem-transfer] work_log 기록 실패", e);
    }
  }

  return result;
}
