export type ExampleOwnerFilter = "all" | "with" | "without";

export function filterConceptsByOwner<T extends { exampleCount: number }>(
  concepts: T[],
  filter: ExampleOwnerFilter
): T[] {
  if (filter === "with") return concepts.filter((c) => c.exampleCount > 0);
  if (filter === "without") return concepts.filter((c) => c.exampleCount === 0);
  return concepts;
}

export function togglePicked<T extends { id: number }>(
  map: Record<number, T[]>,
  conceptId: number,
  problem: T,
  op: "add" | "remove"
): Record<number, T[]> {
  const cur = map[conceptId] ?? [];
  if (op === "add") {
    if (cur.some((p) => p.id === problem.id)) return map;
    return { ...map, [conceptId]: [...cur, problem] };
  }
  return { ...map, [conceptId]: cur.filter((p) => p.id !== problem.id) };
}

export function buildConceptExamplesPrompt(conceptId: number, title: string): string {
  const id = String(conceptId);
  return `개념 #${id} ${title.trim()}에 알맞은 문제를 찾아서 {conceptId: ${id}, examples:[{문제: ..., 풀이: ...}, {},..]}의 파일명은 ${id}.json file로 작성하시오.`;
}
