import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { getText, putText } from "@/lib/server/s3";
import { qaGroupStorageSlug } from "@/lib/qaGrouping";

const GroupSchema = z.object({
  id: z.string().min(1),
  section: z.string().min(1),
  title: z.string(),
  rationale: z.string().default(""),
  itemIds: z.array(z.string()),
  status: z.enum(["draft", "confirmed"]),
  source: z.enum(["ai", "heuristic", "concepts", "manual"]).optional(),
});

const PutBodySchema = z.object({
  docId: z.string().min(1).max(300),
  title: z.string().max(300).optional(),
  groups: z.array(GroupSchema),
});

function s3KeyFor(docId: string): string {
  return `direct-md-files/qa-groups/${qaGroupStorageSlug(docId)}.groups.json`;
}

function localPathFor(docId: string): string {
  return path.join(process.cwd(), "..", "docs", "ontology", "qa-groups", `${qaGroupStorageSlug(docId)}.groups.json`);
}

function hasS3Creds(): boolean {
  return Boolean(
    (process.env.S3_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY) &&
      (process.env.S3_SECRET_ACCESS_KEY || process.env.S3_SECRET_KEY),
  );
}

// GET /api/qa-grouping/state?docId=...
export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const docId = new URL(req.url).searchParams.get("docId")?.trim();
  if (!docId) return NextResponse.json({ error: "docId가 필요합니다." }, { status: 400 });

  if (hasS3Creds()) {
    try {
      const raw = await getText(s3KeyFor(docId));
      if (raw) return NextResponse.json({ found: true, storage: "s3", ...JSON.parse(raw) });
    } catch (e) {
      console.warn("[API /api/qa-grouping/state] S3 read fallback:", e);
    }
  }

  try {
    const raw = await readFile(localPathFor(docId), "utf-8");
    return NextResponse.json({ found: true, storage: "local", ...JSON.parse(raw) });
  } catch {
    return NextResponse.json({ found: false, groups: [] });
  }
}

// PUT /api/qa-grouping/state
export async function PUT(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = PutBodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "docId와 groups 배열이 필요합니다." }, { status: 400 });
  }

  const payload = {
    docId: parsed.data.docId,
    title: parsed.data.title ?? parsed.data.docId,
    groups: parsed.data.groups,
    updatedBy: s.user.email || s.user.name,
    updatedAt: new Date().toISOString(),
  };
  const jsonText = JSON.stringify(payload, null, 2);

  if (hasS3Creds()) {
    try {
      await putText(s3KeyFor(parsed.data.docId), jsonText, "application/json; charset=utf-8");
      return NextResponse.json({ ok: true, storage: "s3", updatedAt: payload.updatedAt });
    } catch (e) {
      console.warn("[API /api/qa-grouping/state] S3 write fallback to local:", e);
    }
  }

  try {
    const p = localPathFor(parsed.data.docId);
    await mkdir(path.dirname(p), { recursive: true });
    await writeFile(p, jsonText, "utf-8");
    return NextResponse.json({ ok: true, storage: "local", updatedAt: payload.updatedAt });
  } catch (e) {
    console.error("[API /api/qa-grouping/state] write failed:", e);
    return NextResponse.json({ error: "묶음 상태 저장에 실패했습니다." }, { status: 500 });
  }
}
