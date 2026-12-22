import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { handleInstagramTokenDelete, handleInstagramTokenGet } from "@/lib/server/instagramAuthHandlers";

export async function GET(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const r = await handleInstagramTokenGet({ userId: s.user.id, request });
  return NextResponse.json(r.body, { status: r.status });
}

export async function DELETE() {
  const s = await requireSession();
  if (s instanceof Response) return s;
  const r = await handleInstagramTokenDelete({ userId: s.user.id });
  const res = NextResponse.json(r.body, { status: r.status });
  for (const name of r.deleteCookies) res.cookies.delete(name);
  return res;
}
