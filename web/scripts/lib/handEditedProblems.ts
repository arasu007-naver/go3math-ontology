import type pg from "pg";

// 개념 예제를 단원 문제로 옮긴 연결의 source (src/lib/server/problemConceptToUnitTransfer.ts)
const CONCEPT_TO_UNIT = "concept-to-unit-transfer";

// 사람이 화면에서 연결을 고친 문제의 id. 교재 적재는 이 문제의 연결을 통째로 건너뛰어, 끊은 옛 연결을 되살리지 않는다.
// - 사람이 만들거나 고친 연결(judged_by 'human:…')이 비활성 이력까지 포함해 하나라도 있는 문제
// - 다른 연결로 대체된(superseded_by) 연결이 있는 문제. 중등·수학독본 적재는 이 값을 쓰지 않으므로 화면이나 다른 작업이 바꾼 것이다
// - 개념: 단원 문제로 옮긴 문제. 개념 쪽에는 대신할 연결이 없어 단원 연결의 source 로만 알 수 있다
export async function handEditedProblems(
  client: Pick<pg.Client, "query">,
  kind: "concept" | "unit",
  problemIds: (string | number)[]
): Promise<Set<string>> {
  const table = kind === "concept" ? "kg.problem_concept_edges" : "kg.problem_unit_edges";
  const { rows } = await client.query<{ id: string }>(
    `SELECT problem_id::text AS id FROM ${table}
      WHERE problem_id = ANY($1::bigint[]) AND (judged_by LIKE 'human:%' OR superseded_by IS NOT NULL)
     UNION
     SELECT problem_id::text FROM kg.problem_unit_edges
      WHERE problem_id = ANY($1::bigint[]) AND source = '${CONCEPT_TO_UNIT}'`,
    [problemIds]
  );
  return new Set(rows.map((r) => r.id));
}
