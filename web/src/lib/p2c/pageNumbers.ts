// 쪽 번호 버튼 목록: 7쪽 이하는 전부, 넘으면 1·마지막·현재±2 와 건너뛴 구간의 "…"
export function pageNumbers(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= pages) set.add(p);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of [...set].sort((a, b) => a - b)) {
    if (prev && p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}
