import { requireSession } from "@/lib/server/auth";
import { listResults, summary } from "@/lib/server/i2cQueries";

// GET /api/i2c/items?status=&reason=&source=&book=&chapter=&domain=&page=&pageSize= → { total, items, summary }
export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const q = new URL(request.url).searchParams;
  const int = (k: string, d: number) => Math.max(1, Number.parseInt(q.get(k) ?? "", 10) || d);
  const domain = q.get("domain");
  try {
    const book = q.get("book") || undefined;
    const [list, sum] = await Promise.all([
      listResults({
        status: q.get("status") || undefined,
        reason: q.get("reason") || undefined,
        source: q.get("source") || undefined,
        book,
        chapter: q.get("chapter") || undefined,
        domain: domain === "internal" || domain === "external" ? domain : undefined,
        page: int("page", 1),
        pageSize: Math.min(int("pageSize", 20), 100),
      }),
      summary(book),
    ]);
    return Response.json({ ...list, summary: sum });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
