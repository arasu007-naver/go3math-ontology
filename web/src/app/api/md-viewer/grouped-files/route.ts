import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseGroupedMd } from "@/lib/md2cartoon/groupedPipeline";

const GROUPED_DIR = path.resolve(process.cwd(), "..", "docs", "ontology", "qa-groups");

function safeGroupedPath(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed || trimmed.includes("/") || trimmed.includes("\\") || trimmed.includes("..")) return null;
  if (!/\.md$/i.test(trimmed)) return null;
  const full = path.resolve(GROUPED_DIR, trimmed);
  if (!full.startsWith(GROUPED_DIR + path.sep)) return null;
  return full;
}

// GET /api/md-viewer/grouped-files (목록) 또는 ?name=... (단일 파일 본문)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");

  if (name) {
    const full = safeGroupedPath(name);
    if (!full) return NextResponse.json({ error: "잘못된 파일명입니다." }, { status: 400 });
    try {
      const content = await fs.readFile(full, "utf8");
      const parsed = parseGroupedMd(content, name);
      return NextResponse.json({
        name,
        content,
        docTitle: parsed.docTitle,
        episodeCount: parsed.episodes.length,
      });
    } catch {
      return NextResponse.json({ error: `파일을 찾을 수 없습니다: ${name}` }, { status: 404 });
    }
  }

  try {
    const entries = await fs.readdir(GROUPED_DIR, { withFileTypes: true });
    const mdFiles = entries
      .filter((e) => e.isFile() && /-grouped\.md$/i.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "ko"));

    const files = await Promise.all(
      mdFiles.map(async (fileName) => {
        const full = path.join(GROUPED_DIR, fileName);
        const [stat, content] = await Promise.all([fs.stat(full), fs.readFile(full, "utf8")]);
        const parsed = parseGroupedMd(content, fileName);
        return {
          name: fileName,
          docTitle: parsed.docTitle,
          sizeBytes: stat.size,
          episodeCount: parsed.episodes.length,
          questionCount: parsed.episodes.reduce((acc, e) => acc + e.questionCount, 0),
          updatedAt: stat.mtime.toISOString(),
        };
      }),
    );

    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ files: [] });
  }
}

const PutBody = z.object({
  name: z.string().min(1).max(200),
  content: z.string().min(1).max(2_000_000),
});

// PUT /api/md-viewer/grouped-files — 원문편집기에서 수정한 grouped.md 저장
export async function PUT(request: Request) {
  const parsed = PutBody.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "name 과 content 가 필요합니다." }, { status: 400 });
  }
  const full = safeGroupedPath(parsed.data.name);
  if (!full) return NextResponse.json({ error: "잘못된 파일명입니다." }, { status: 400 });
  try {
    await fs.mkdir(GROUPED_DIR, { recursive: true });
    await fs.writeFile(full, parsed.data.content, "utf8");
    const info = parseGroupedMd(parsed.data.content, parsed.data.name);
    return NextResponse.json({
      ok: true,
      name: parsed.data.name,
      episodeCount: info.episodes.length,
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "저장 실패" }, { status: 500 });
  }
}
