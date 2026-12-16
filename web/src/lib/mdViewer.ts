export const MD_VIEWER_PAGE_SIZE = 24;

export function isAllowedMdKey(key: string, prefix: string): boolean {
  return (
    key.startsWith(prefix) &&
    key.toLowerCase().endsWith(".md") &&
    !key.includes("\\") &&
    !key.split("/").includes("..")
  );
}

export function paginateMdKeys(keys: string[], prefix: string, page: number, pageSize = MD_VIEWER_PAGE_SIZE) {
  const nfcPrefix = prefix.normalize("NFC");
  const set = new Set<string>();
  for (const k of keys) {
    if (!(k.startsWith(prefix) && k.toLowerCase().endsWith(".md"))) continue;
    set.add(k.normalize("NFC"));
  }
  const sorted = [...set].filter((k) => k.startsWith(nfcPrefix)).sort((a, b) => a.localeCompare(b, "ko"));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  let p = Number.isInteger(page) && page >= 1 ? page : 1;
  if (p > totalPages) p = totalPages;
  const items = sorted
    .slice((p - 1) * pageSize, p * pageSize)
    .map((key) => ({ key, name: key.slice(nfcPrefix.length) }));
  return { page: p, pageSize, total, totalPages, items };
}

export function sliceLines(text: string, a: number, b: number): string {
  const lines = text.split("\n");
  const lo = Math.max(1, Math.min(a, b));
  const hi = Math.min(lines.length, Math.max(a, b));
  return lines.slice(lo - 1, hi).join("\n");
}

export function lineStartOffset(text: string, line: number): number {
  let offset = 0;
  const lines = text.split("\n");
  const target = Math.min(Math.max(1, line), lines.length);
  for (let i = 0; i < target - 1; i++) offset += lines[i].length + 1;
  return offset;
}
