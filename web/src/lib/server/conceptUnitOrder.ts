import { applySavedOrder, swapWithUpper } from "../conceptUnitOrder.ts";
import type { OntologyTrackId } from "../mathOntology.ts";
import { orderConcepts } from "../planner/plan.ts";
import { pool } from "./l2oPool.ts";
import { getChapterConcepts } from "./mathOntologyQueries.ts";

// 개념 예제 화면의 단원 안 개념 순서: 선수 개념 먼저, 사람이 바꾼 순서(kg.concept_unit_orders)가 있으면 그 순서.
// 선수관계와 수동 순서를 저장해도 KG 캐시를 비우지 않으므로, 캐시 밖에서 매번 계산한다.

type Db = Pick<typeof pool, "query">;

export class ConceptOrderError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function sortByPrerequisites<T extends { id: number }>(db: Db, concepts: T[]): Promise<T[]> {
  const { rows } = await db.query(
    `SELECT src_concept_id::int AS before, dst_concept_id::int AS after FROM kg.concept_prerequisites
      WHERE src_concept_id = ANY($1::bigint[]) AND dst_concept_id = ANY($1::bigint[])`,
    [concepts.map((c) => c.id)]
  );
  return orderConcepts(concepts, rows);
}

async function savedOrder(db: Db, unitId: string): Promise<number[]> {
  const { rows } = await db.query("SELECT concept_ids FROM kg.concept_unit_orders WHERE unit_id = $1", [unitId]);
  return (rows[0]?.concept_ids ?? []).map(Number); // BIGINT[] 는 문자열로 온다
}

// 순서는 보조 정보라서 읽지 못한 것은 건너뛰고 목록은 돌려준다.
export async function orderUnitConcepts<T extends { id: number }>(unitId: string, concepts: T[], db: Db = pool): Promise<T[]> {
  if (concepts.length < 2) return concepts;
  const skip = (what: string) => (e: unknown) => {
    console.warn(`[concept-unit-order] ${unitId} ${what}를 읽지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  };
  const [base, saved] = await Promise.all([
    sortByPrerequisites(db, concepts).catch(skip("선수관계")),
    savedOrder(db, unitId).catch(skip("저장한 순서")),
  ]);
  return applySavedOrder(base ?? concepts, saved ?? []);
}

// 단원 안에서 개념을 위에 있는 개념과 바꾸고, 바뀐 전체 순서를 돌려준다.
export async function swapConceptWithUpper(input: {
  unitId: string;
  track: OntologyTrackId;
  conceptId: number;
  upperId: number;
  actor: string;
}): Promise<number[]> {
  const { unitId, track, conceptId, upperId, actor } = input;
  const concepts = await getChapterConcepts(unitId, track);
  if (![conceptId, upperId].every((id) => concepts.some((c) => c.id === id)))
    throw new ConceptOrderError(400, "같은 단원에 있는 개념끼리만 순서를 바꿀 수 있습니다.");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // 같은 단원의 순서를 동시에 바꾸면 한쪽이 사라지므로 차례로 처리한다
    await client.query("SELECT pg_advisory_xact_lock(hashtext('kg.concept_unit_orders'), hashtext($1))", [unitId]);
    const base = await sortByPrerequisites(client, concepts);
    const current = applySavedOrder(base, await savedOrder(client, unitId)).map((c) => c.id);
    const next = swapWithUpper(current, conceptId, upperId);
    if (!next) throw new ConceptOrderError(409, "그사이 순서가 바뀌었습니다. 새 순서를 확인하고 다시 눌러 주세요.");
    if (base.every((c, i) => c.id === next[i])) {
      // 선수관계 순서로 되돌아왔으면 고정을 푼다
      await client.query("DELETE FROM kg.concept_unit_orders WHERE unit_id = $1", [unitId]);
    } else {
      await client.query(
        `INSERT INTO kg.concept_unit_orders (unit_id, concept_ids, updated_by) VALUES ($1, $2::bigint[], $3)
         ON CONFLICT (unit_id) DO UPDATE SET concept_ids = EXCLUDED.concept_ids, updated_by = EXCLUDED.updated_by, updated_at = now()`,
        [unitId, next, actor]
      );
    }
    await client.query("COMMIT");
    return next;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
