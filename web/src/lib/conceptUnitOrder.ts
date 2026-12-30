// 단원 안 개념의 수동 순서. DB 없이 시험하는 순수 함수.

// 저장한 순서를 적용한다. 저장한 뒤 새로 들어온 개념은 기본 순서에서 바로 앞에 있던 개념 뒤에 놓는다.
export function applySavedOrder<T extends { id: number }>(base: T[], saved: number[]): T[] {
  const byId = new Map(base.map((c) => [c.id, c]));
  const out = [...new Set(saved)].flatMap((id) => byId.get(id) ?? []);
  const placed = new Set(out.map((c) => c.id));
  base.forEach((c, i) => {
    if (placed.has(c.id)) return;
    const at = i === 0 ? 0 : out.findIndex((x) => x.id === base[i - 1].id) + 1;
    out.splice(at, 0, c);
    placed.add(c.id);
  });
  return out;
}

// upperId 가 id 보다 앞에 있을 때만 두 자리를 바꾼다. 아니면 null.
export function swapWithUpper(ids: number[], id: number, upperId: number): number[] | null {
  const from = ids.indexOf(id);
  const to = ids.indexOf(upperId);
  if (from < 0 || to < 0 || to >= from) return null;
  const next = [...ids];
  next[to] = id;
  next[from] = upperId;
  return next;
}
