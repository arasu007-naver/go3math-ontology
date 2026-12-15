// 클라이언트 번들에서도 쓰는 순수 함수(input.ts 는 node:crypto 를 끌어온다)
// NFC 정규화 + HTML 제거. backtick 수식(AsciiMath)은 그대로 둔다.
export function clean(v: unknown): string {
  if (v == null) return "";
  return String(v)
    .normalize("NFC")
    .replace(/<br\s*\/?>|<\/(div|p|li|tr)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .split("\n").map((l) => l.trim()).filter(Boolean).join("\n")
    .trim();
}
