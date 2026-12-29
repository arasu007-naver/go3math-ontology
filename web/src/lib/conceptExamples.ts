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
