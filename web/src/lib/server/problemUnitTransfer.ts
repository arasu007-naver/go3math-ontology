import { pool } from "./l2oPool.ts";
import { buildChapterProblemsWhereSql } from "./mathOntologyQueries.ts";
import {
  BASIC_SUBJECT_BY_ID,
  EXTRA_CHAPTER_NAME,
  HIGH_SUBJECT_BY_ID,
  parseExtraUnitId,
} from "../mathOntology.ts";

export type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

export type TransactionalClient = Queryable & {
  release: () => void;
};

export type TransactionalPool = {
  connect: () => Promise<TransactionalClient>;
};

export class ProblemUnitTransferError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ProblemUnitTransferError";
    this.status = status;
  }
}

export type TransferUnitKind = "basic-chapter" | "high-chapter" | "extra";

export interface ParsedTransferUnitId {
  unitId: string;
  kind: TransferUnitKind;
  dbUnitId: string;
  extraL1: string | null;
}

const L1_STYLE_RELATION_KINDS = new Set([
  "essential_type",
  "domain_review",
  "high_bridge",
  "unit_test",
  "appendix_example",
]);

export function parseTransferUnitId(rawUnitId: string): ParsedTransferUnitId | null {
  const unitId = rawUnitId.trim();
  if (!unitId) return null;

  const extraL1 = parseExtraUnitId(unitId);
  if (extraL1) {
    return {
      unitId,
      kind: "extra",
      dbUnitId: extraL1,
      extraL1,
    };
  }

  if (unitId.includes(":")) return null;

  if (unitId.startsWith("L3-MID") && unitId.length > "L3-MID".length) {
    return {
      unitId,
      kind: "basic-chapter",
      dbUnitId: unitId,
      extraL1: null,
    };
  }

  if (unitId.startsWith("L4-H") && unitId.length > "L4-H".length) {
    return {
      unitId,
      kind: "high-chapter",
      dbUnitId: unitId,
      extraL1: null,
    };
  }

  return null;
}

export interface ProblemUnitTransferEdgeInput {
  problemId: number;
  fromUnitId: string;
  toUnitId: string;
  fromSubjectId?: string | null;
  toSubjectId?: string | null;
  reason?: string | null;
  actor: string;
}

export interface ProblemUnitTransferEdgeResult {
  edgeAction: "moved" | "merged";
  newEdgeId: number;
  retiredEdgeIds: number[];
  newSubjectEdgeId?: number | null;
  retiredSubjectEdgeIds?: number[];
}

export interface ProblemUnitTransferInput {
  problemId: number;
  fromUnitId: string;
  toUnitId: string;
  reason?: string | null;
  actor: string;
}

export interface ProblemUnitTransferResult {
  ok: true;
  problemId: number;
  externalId: string;
  fromUnitId: string;
  fromUnitName: string;
  fromSubjectName: string;
  toUnitId: string;
  toUnitName: string;
  toSubjectName: string;
  edgeAction: "moved" | "merged";
  newEdgeId: number;
  retiredEdgeIds: number[];
  fromUnitProblemCount: number;
  toUnitProblemCount: number;
}

export interface UnitTransferWorkLogPayload {
  category: "problem";
  action: "migrate";
  summary: string;
  itemCount: number;
  bookStem: string | null;
  actor: string;
  detail: Record<string, unknown>;
}

export interface TransferProblemUnitDeps {
  db?: TransactionalPool;
  writeLog?: (entry: UnitTransferWorkLogPayload) => Promise<void>;
}

function validateTransferUnitPair(
  rawFromUnitId: string,
  rawToUnitId: string
): { from: ParsedTransferUnitId; to: ParsedTransferUnitId } {
  const from = parseTransferUnitId(rawFromUnitId);
  if (!from) {
    throw new ProblemUnitTransferError(`지원하지 않는 원본 단원 ID입니다: ${rawFromUnitId}`, 400);
  }
  const to = parseTransferUnitId(rawToUnitId);
  if (!to) {
    throw new ProblemUnitTransferError(`지원하지 않는 대상 단원 ID입니다: ${rawToUnitId}`, 400);
  }
  if (from.unitId === to.unitId) {
    throw new ProblemUnitTransferError("같은 단원으로는 전이할 수 없습니다.", 400);
  }
  return { from, to };
}

function resolveTargetRelationKind(
  to: ParsedTransferUnitId,
  retiredEdges: Record<string, unknown>[]
): string {
  if (!to.extraL1) {
    return "chapter_problem";
  }
  for (const edge of retiredEdges) {
    const rk = typeof edge.relation_kind === "string" ? edge.relation_kind : "";
    if (L1_STYLE_RELATION_KINDS.has(rk)) {
      return rk;
    }
  }
  return "essential_type";
}

// kg.problem_unit_edges 소프트-슈퍼시드(soft-supersede) 핵심 SQL (트랜잭션 안에서 호출).
// 기존 단원 엣지(및 :extra 누출 방지를 위한 L1 엣지)를 먼저 비활성화한 뒤
// 대상 단원 엣지를 INSERT/병합해야 problem_unit_active_uidx 충돌을 방지한다.
export async function transferProblemUnitEdge(
  client: Queryable,
  input: ProblemUnitTransferEdgeInput
): Promise<ProblemUnitTransferEdgeResult> {
  const { problemId, actor } = input;
  const { from, to } = validateTransferUnitPair(input.fromUnitId, input.toUnitId);
  const fromDbUnitId = from.dbUnitId;
  const toDbUnitId = to.dbUnitId;
  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const judgedBy = `human:${actor}`;

  const active = await client.query(
    `SELECT id, unit_id, relation_kind, display_order
       FROM kg.problem_unit_edges
      WHERE problem_id = $1 AND is_active = true
      ORDER BY id
      FOR UPDATE`,
    [problemId]
  );

  const fromEdges = active.rows.filter((r) => String(r.unit_id) === fromDbUnitId);
  if (fromEdges.length === 0) {
    throw new ProblemUnitTransferError("현재 단원에 연결된 문제를 찾을 수 없습니다.", 404);
  }

  // 비활성화 대상 엣지 수집 (+ :extra 누출 방지 규칙)
  const retireById = new Map<number, Record<string, unknown>>();
  for (const row of fromEdges) {
    retireById.set(Number(row.id), row);
  }

  if (from.kind === "basic-chapter" && to.kind === "high-chapter") {
    for (const row of active.rows) {
      if (String(row.unit_id).startsWith("L1-")) {
        retireById.set(Number(row.id), row);
      }
    }
  } else if (from.kind === "basic-chapter" && to.kind === "extra") {
    for (const row of active.rows) {
      const uid = String(row.unit_id);
      if (uid.startsWith("L1-") && uid !== toDbUnitId) {
        retireById.set(Number(row.id), row);
      }
    }
  }

  const retireEdges = [...retireById.values()];
  const primaryRetiredEdgeIds = [...retireById.keys()];
  const remainingActive = active.rows.filter((r) => !retireById.has(Number(r.id)));
  const existingTarget = remainingActive.find((r) => String(r.unit_id) === toDbUnitId);
  const targetRelationKind = resolveTargetRelationKind(to, retireEdges);

  // 1. 기존 엣지를 먼저 비활성화한다 (problem_unit_active_uidx 충돌 방지).
  await client.query(
    `UPDATE kg.problem_unit_edges
        SET is_active = false,
            superseded_at = now(),
            updated_at = now()
      WHERE id = ANY($1::bigint[])`,
    [primaryRetiredEdgeIds]
  );

  // 2. 대상 단원 엣지를 활성화·병합한다.
  let newEdgeId: number;
  let edgeAction: "moved" | "merged";

  if (existingTarget) {
    newEdgeId = Number(existingTarget.id);
    edgeAction = "merged";
    await client.query(
      `UPDATE kg.problem_unit_edges
          SET judged_by = $2,
              rationale = COALESCE($3, rationale),
              source = 'unit-transfer',
              updated_at = now()
        WHERE id = $1`,
      [newEdgeId, judgedBy, normalizedReason]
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
         problem_id,
         unit_id,
         relation_kind,
         display_order,
         judged_by,
         rationale,
         source
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'unit-transfer')
       RETURNING id::int AS id`,
      [problemId, toDbUnitId, targetRelationKind, nextOrder, judgedBy, normalizedReason]
    );
    newEdgeId = Number(ins.rows[0].id);
    edgeAction = "moved";
  }

  // 3. 비활성화된 기존 엣지에 superseded_by 연결
  await client.query(
    `UPDATE kg.problem_unit_edges
        SET superseded_by = $2
      WHERE id = ANY($1::bigint[])`,
    [primaryRetiredEdgeIds, newEdgeId]
  );

  // 4. 고등 과목 일관성 유지: L4-H* → 다른 과목 L4-H* 이동 시 subject_problem 엣지 동기화
  let newSubjectEdgeId: number | null = null;
  const retiredSubjectEdgeIds: number[] = [];

  const fromSubjectId = input.fromSubjectId ?? null;
  const toSubjectId = input.toSubjectId ?? null;
  if (
    from.kind === "high-chapter" &&
    to.kind === "high-chapter" &&
    fromSubjectId &&
    toSubjectId &&
    fromSubjectId !== toSubjectId
  ) {
    const fromSubjectEdges = remainingActive.filter(
      (r) => String(r.unit_id) === fromSubjectId && String(r.relation_kind) === "subject_problem"
    );

    if (fromSubjectEdges.length > 0) {
      const otherHighChapterIds = [
        ...new Set(
          remainingActive
            .map((r) => String(r.unit_id))
            .filter((uid) => uid.startsWith("L4-H") && uid !== toDbUnitId)
        ),
      ];

      let hasOtherUnderFromSubject = false;
      if (otherHighChapterIds.length > 0) {
        const siblingRes = await client.query(
          `SELECT 1 AS found
             FROM kg.edges
            WHERE type = 'HAS_CHILD'
              AND src = $1
              AND dst = ANY($2::text[])
            LIMIT 1`,
          [fromSubjectId, otherHighChapterIds]
        );
        hasOtherUnderFromSubject = siblingRes.rows.length > 0;
      }

      if (!hasOtherUnderFromSubject) {
        for (const r of fromSubjectEdges) {
          retiredSubjectEdgeIds.push(Number(r.id));
        }

        await client.query(
          `UPDATE kg.problem_unit_edges
              SET is_active = false,
                  superseded_at = now(),
                  updated_at = now()
            WHERE id = ANY($1::bigint[])`,
          [retiredSubjectEdgeIds]
        );

        const existingToSubject = remainingActive.find(
          (r) => String(r.unit_id) === toSubjectId && String(r.relation_kind) === "subject_problem"
        );

        if (existingToSubject) {
          newSubjectEdgeId = Number(existingToSubject.id);
          await client.query(
            `UPDATE kg.problem_unit_edges
                SET judged_by = $2,
                    rationale = COALESCE($3, rationale),
                    source = 'unit-transfer',
                    updated_at = now()
              WHERE id = $1`,
            [newSubjectEdgeId, judgedBy, normalizedReason]
          );
        } else {
          const subOrderRes = await client.query(
            `SELECT COALESCE(MAX(display_order), 0)::int + 1 AS next_order
               FROM kg.problem_unit_edges
              WHERE unit_id = $1 AND is_active = true`,
            [toSubjectId]
          );
          const nextSubOrder = Number(subOrderRes.rows[0]?.next_order ?? 1);

          const insSub = await client.query(
            `INSERT INTO kg.problem_unit_edges (
               problem_id,
               unit_id,
               relation_kind,
               display_order,
               judged_by,
               rationale,
               source
             )
             VALUES ($1, $2, 'subject_problem', $3, $4, $5, 'unit-transfer')
             RETURNING id::int AS id`,
            [problemId, toSubjectId, nextSubOrder, judgedBy, normalizedReason]
          );
          newSubjectEdgeId = Number(insSub.rows[0].id);
        }

        await client.query(
          `UPDATE kg.problem_unit_edges
              SET superseded_by = $2
            WHERE id = ANY($1::bigint[])`,
          [retiredSubjectEdgeIds, newSubjectEdgeId]
        );
      }
    }
  }

  return {
    edgeAction,
    newEdgeId,
    retiredEdgeIds: [...primaryRetiredEdgeIds, ...retiredSubjectEdgeIds],
    ...(retiredSubjectEdgeIds.length > 0 ? { newSubjectEdgeId, retiredSubjectEdgeIds } : {}),
  };
}

export interface ResolvedUnitMeta {
  unitId: string;
  unitName: string;
  subjectId: string | null;
  subjectName: string;
}

export function buildResolvedUnitMeta(
  parsed: ParsedTransferUnitId,
  nodeRow: Record<string, unknown>
): ResolvedUnitMeta {
  const rawName = String(nodeRow.name ?? parsed.dbUnitId);
  const rawSubjectId = nodeRow.subject_id == null ? null : String(nodeRow.subject_id);

  if (parsed.kind === "extra" && parsed.extraL1) {
    const subj = BASIC_SUBJECT_BY_ID.get(parsed.extraL1);
    return {
      unitId: parsed.unitId,
      unitName: EXTRA_CHAPTER_NAME,
      subjectId: subj?.id ?? parsed.extraL1,
      subjectName: subj?.name ?? rawName,
    };
  }

  if (parsed.kind === "basic-chapter") {
    const subj = rawSubjectId ? BASIC_SUBJECT_BY_ID.get(rawSubjectId) : undefined;
    return {
      unitId: parsed.unitId,
      unitName: rawName,
      subjectId: subj?.id ?? rawSubjectId,
      subjectName: subj?.name ?? rawSubjectId ?? "기본 과정",
    };
  }

  const subj = rawSubjectId ? HIGH_SUBJECT_BY_ID.get(rawSubjectId) : undefined;
  return {
    unitId: parsed.unitId,
    unitName: rawName,
    subjectId: subj?.id ?? rawSubjectId,
    subjectName: subj?.name ?? rawSubjectId ?? "고등학교 과정",
  };
}

export const TRANSFER_UNIT_NODES_SQL = `SELECT n.id,
              COALESCE(n.props->>'name', n.id) AS name,
              CASE
                WHEN n.id LIKE 'L3-MID%' THEN (
                  SELECT e1.src
                    FROM kg.edges e2
                    JOIN kg.edges e1 ON e1.dst = e2.src AND e1.type = 'HAS_CHILD'
                   WHERE e2.dst = n.id
                     AND e2.type = 'HAS_CHILD'
                     AND e2.src LIKE 'L2-%-PRE'
                     AND e1.src LIKE 'L1-%'
                   LIMIT 1
                )
                WHEN n.id LIKE 'L4-H%' THEN (
                  SELECT e.src
                    FROM kg.edges e
                   WHERE e.dst = n.id
                     AND e.type = 'HAS_CHILD'
                     AND e.src LIKE 'L3-HIGH-%'
                   LIMIT 1
                )
                ELSE n.id
              END AS subject_id
         FROM kg.nodes n
        WHERE n.id = ANY($1::text[])
          AND n.type = 'level'`;

export async function countChapterProblems(client: Queryable, unitId: string): Promise<number> {
  const { whereSql, params } = buildChapterProblemsWhereSql(unitId);
  const res = await client.query(
    `SELECT COUNT(DISTINCT p.id)::int AS problem_count
       FROM kg.problem_unit_edges pue
       JOIN kg.problems p ON p.id = pue.problem_id AND p.is_active = true
      WHERE ${whereSql}`,
    params
  );
  return Number(res.rows[0]?.problem_count ?? 0);
}

// 단원 문제를 다른 단원으로 전이한다 (트랜잭션 + 사후 작업 이력 기록).
export async function transferProblemUnit(
  input: ProblemUnitTransferInput,
  deps?: TransferProblemUnitDeps
): Promise<ProblemUnitTransferResult> {
  const { problemId, actor } = input;
  const { from, to } = validateTransferUnitPair(input.fromUnitId, input.toUnitId);

  const normalizedReason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);
  const client = await db.connect();

  let result: ProblemUnitTransferResult;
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
      throw new ProblemUnitTransferError("해당 문제를 찾을 수 없습니다.", 404);
    }
    const externalId = String(problem.external_id);
    sourceBook = problem.source_book == null ? null : String(problem.source_book);

    const dbUnitIds = from.dbUnitId === to.dbUnitId ? [from.dbUnitId] : [from.dbUnitId, to.dbUnitId];
    const unitsRes = await client.query(
      TRANSFER_UNIT_NODES_SQL,
      [dbUnitIds]
    );
    const nodeById = new Map<string, Record<string, unknown>>(
      unitsRes.rows.map((r) => [String(r.id), r])
    );

    const fromNodeRow = nodeById.get(from.dbUnitId);
    const toNodeRow = nodeById.get(to.dbUnitId);
    if (!toNodeRow) {
      throw new ProblemUnitTransferError("전이할 대상 단원을 찾을 수 없습니다.", 404);
    }
    if (!fromNodeRow) {
      throw new ProblemUnitTransferError("현재 단원을 찾을 수 없습니다.", 404);
    }

    const fromMeta = buildResolvedUnitMeta(from, fromNodeRow);
    const toMeta = buildResolvedUnitMeta(to, toNodeRow);

    const edgeRes = await transferProblemUnitEdge(client, {
      problemId,
      fromUnitId: from.unitId,
      toUnitId: to.unitId,
      fromSubjectId: fromMeta.subjectId,
      toSubjectId: toMeta.subjectId,
      reason: normalizedReason,
      actor,
    });

    const fromUnitProblemCount = await countChapterProblems(client, from.unitId);
    const toUnitProblemCount = await countChapterProblems(client, to.unitId);

    await client.query("COMMIT");

    result = {
      ok: true,
      problemId,
      externalId,
      fromUnitId: fromMeta.unitId,
      fromUnitName: fromMeta.unitName,
      fromSubjectName: fromMeta.subjectName,
      toUnitId: toMeta.unitId,
      toUnitName: toMeta.unitName,
      toSubjectName: toMeta.subjectName,
      edgeAction: edgeRes.edgeAction,
      newEdgeId: edgeRes.newEdgeId,
      retiredEdgeIds: edgeRes.retiredEdgeIds,
      fromUnitProblemCount,
      toUnitProblemCount,
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  if (deps?.writeLog) {
    const baseSummary = `단원 문제 전이 (${result.externalId}): ${result.fromSubjectName} ${result.fromUnitName} → ${result.toSubjectName} ${result.toUnitName}${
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
          fromUnitId: result.fromUnitId,
          fromUnitName: result.fromUnitName,
          fromSubjectName: result.fromSubjectName,
          toUnitId: result.toUnitId,
          toUnitName: result.toUnitName,
          toSubjectName: result.toSubjectName,
          edgeAction: result.edgeAction,
          newEdgeId: result.newEdgeId,
          retiredEdgeIds: result.retiredEdgeIds,
          fromUnitProblemCount: result.fromUnitProblemCount,
          toUnitProblemCount: result.toUnitProblemCount,
          reason: normalizedReason,
        },
      });
    } catch (e) {
      console.error("[problem-unit-transfer] work_log 기록 실패", e);
    }
  }

  return result;
}
