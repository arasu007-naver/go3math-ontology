import { pool } from "./l2oPool.ts";
import { stripHtml } from "./legacyDb.ts";
import type {
  TransactionalPool,
  TransferWorkLogPayload,
} from "./problemConceptTransfer.ts";

export class ConceptExampleError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ConceptExampleError";
    this.status = status;
  }
}

export interface ConceptExampleInput {
  conceptId: number;
  problemIds: number[];
  actor: string;
}

export interface ConceptExampleResult {
  ok: true;
  conceptId: number;
  added: number;
  skipped: number;
  addedProblemIds: number[];
  skippedProblemIds: number[];
  exampleCount: number;
}

export interface ConceptExampleDeps {
  db?: TransactionalPool;
  writeLog?: (entry: TransferWorkLogPayload) => Promise<void>;
}

// 골라낸 문제를 개념의 예제로 등록한다(kg.problem_concept_edges 에 새 엣지만 추가).
export async function registerConceptExamples(
  input: ConceptExampleInput,
  deps?: ConceptExampleDeps
): Promise<ConceptExampleResult> {
  const { conceptId, actor } = input;
  const problemIds = [...new Set(input.problemIds)];
  const judgedBy = `human:${actor}`;
  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);
  const client = await db.connect();

  let result: ConceptExampleResult;
  let conceptTitle = "";
  let sourceBook: string | null = null;

  try {
    await client.query("BEGIN");

    const conceptRes = await client.query(
      `SELECT id::int AS id, source_id, title
         FROM kg.math_concepts
        WHERE id = $1`,
      [conceptId]
    );
    const conceptRow = conceptRes.rows[0];
    if (!conceptRow) throw new ConceptExampleError("해당 개념을 찾을 수 없습니다.", 404);
    conceptTitle =
      stripHtml(conceptRow.title == null ? null : String(conceptRow.title)).trim() ||
      `개념 #${conceptId}`;

    const probRes = await client.query(
      `SELECT id::int AS id, source_book
         FROM kg.problems
        WHERE id = ANY($1::bigint[]) AND is_active = true`,
      [problemIds]
    );
    const found = new Set(probRes.rows.map((r) => Number(r.id)));
    const missing = problemIds.filter((id) => !found.has(id));
    if (missing.length > 0) {
      throw new ConceptExampleError(`문제를 찾을 수 없습니다: ${missing.join(",")}`, 404);
    }
    const firstBook = probRes.rows.find((r) => r.source_book != null)?.source_book;
    sourceBook = firstBook == null ? null : String(firstBook);

    const orderRes = await client.query(
      `SELECT COALESCE(MAX(display_order), 0)::int AS max_order
         FROM kg.problem_concept_edges
        WHERE concept_id = $1 AND is_active = true`,
      [conceptId]
    );
    let nextOrder = Number(orderRes.rows[0]?.max_order ?? 0) + 1;

    const addedProblemIds: number[] = [];
    const skippedProblemIds: number[] = [];

    for (const problemId of problemIds) {
      const edges = await client.query(
        `SELECT concept_id::int AS concept_id, is_primary
           FROM kg.problem_concept_edges
          WHERE problem_id = $1 AND is_active = true
          FOR UPDATE`,
        [problemId]
      );
      if (edges.rows.some((r) => Number(r.concept_id) === conceptId)) {
        skippedProblemIds.push(problemId);
        continue;
      }
      const hasPrimary = edges.rows.some((r) => Boolean(r.is_primary));
      await client.query(
        `INSERT INTO kg.problem_concept_edges (
           problem_id, concept_id, is_primary, relation_kind, display_order,
           confidence, judged_by, rationale, source
         )
         VALUES ($1, $2, $3, ${hasPrimary ? "'secondary_concept'" : "'primary_concept'"}, $4, NULL, $5, NULL, 'concept-examples')`,
        [problemId, conceptId, !hasPrimary, nextOrder, judgedBy]
      );
      nextOrder += 1;
      addedProblemIds.push(problemId);
    }

    const countRes = await client.query(
      `SELECT COUNT(DISTINCT pce.problem_id)::int AS example_count
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.is_active = true AND pce.concept_id = $1`,
      [conceptId]
    );

    await client.query("COMMIT");

    result = {
      ok: true,
      conceptId,
      added: addedProblemIds.length,
      skipped: skippedProblemIds.length,
      addedProblemIds,
      skippedProblemIds,
      exampleCount: Number(countRes.rows[0]?.example_count ?? 0),
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  if (result.added > 0 && deps?.writeLog) {
    try {
      await deps.writeLog({
        category: "problem",
        action: "migrate",
        summary: `개념 예제 등록: '${conceptTitle}' +${result.added}개`,
        itemCount: result.added,
        bookStem: sourceBook,
        actor,
        detail: {
          conceptId,
          addedProblemIds: result.addedProblemIds,
          skippedProblemIds: result.skippedProblemIds,
        },
      });
    } catch (e) {
      console.error("[concept-examples] work_log 기록 실패", e);
    }
  }

  return result;
}
