import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/auth";
import type { QaDocItem, QaDocument, QaGroup } from "@/lib/qaGrouping";

type RawQa = {
  book: string;
  seq: number;
  section: string;
  question: string;
  answer: string;
  offTextbook?: boolean;
};

type RawConceptFile = {
  concepts: {
    key: string;
    title: string;
    note?: string;
    qa: string[];
  }[];
};

const IMG_RE = /!\[[^\]]*\]\([^)]+\)|<img\b/i;

async function loadAllQa(): Promise<RawQa[]> {
  const filePath = path.join(process.cwd(), "db", "textbook-qa.json");
  const raw = await readFile(filePath, "utf-8");
  return JSON.parse(raw) as RawQa[];
}

async function loadConceptSeeds(book: string, itemsById: Map<string, QaDocItem>): Promise<QaGroup[]> {
  try {
    const filePath = path.join(process.cwd(), "db", "concepts-textbook.json");
    const raw = await readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as RawConceptFile;
    const groups: QaGroup[] = [];
    for (const c of parsed.concepts ?? []) {
      const ids = (c.qa ?? []).filter((id) => id.startsWith(`${book}:`) && itemsById.has(id));
      if (ids.length === 0) continue;
      const section = itemsById.get(ids[0])!.section;
      groups.push({
        id: `concept-${c.key}`,
        section,
        title: c.title,
        rationale: c.note || "교과서 개념 분류 초안",
        itemIds: ids,
        status: "draft",
        source: "concepts",
      });
    }
    return groups;
  } catch {
    return [];
  }
}

// GET /api/qa-grouping/books (?book=공통수학1)
export async function GET(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  try {
    const all = await loadAllQa();
    const book = new URL(req.url).searchParams.get("book")?.trim();

    if (!book) {
      const map = new Map<string, { book: string; count: number; sections: Set<string> }>();
      for (const q of all) {
        const cur = map.get(q.book) ?? { book: q.book, count: 0, sections: new Set<string>() };
        cur.count += 1;
        cur.sections.add(q.section);
        map.set(q.book, cur);
      }
      const books = [...map.values()].map((b) => ({
        book: b.book,
        itemCount: b.count,
        sectionCount: b.sections.size,
      }));
      return NextResponse.json({ books });
    }

    const filtered = all.filter((q) => q.book === book);
    if (filtered.length === 0) {
      return NextResponse.json({ error: `'${book}' 과목 데이터를 찾을 수 없습니다.` }, { status: 404 });
    }

    const sections: string[] = [];
    const items: QaDocItem[] = filtered.map((q) => {
      if (!sections.includes(q.section)) sections.push(q.section);
      return {
        id: `${q.book}:${q.seq}`,
        seq: q.seq,
        section: q.section,
        question: q.question,
        answer: q.answer,
        hasImages: IMG_RE.test(q.answer),
      };
    });

    const doc: QaDocument = {
      docId: book,
      title: `${book} 개념 Q&A`,
      sections,
      items,
    };
    const itemsById = new Map(items.map((it) => [it.id, it]));
    const conceptGroups = await loadConceptSeeds(book, itemsById);

    return NextResponse.json({ doc, conceptGroups });
  } catch (e) {
    console.error("[API /api/qa-grouping/books]", e);
    return NextResponse.json({ error: "교과서 Q&A 목록을 읽지 못했습니다." }, { status: 500 });
  }
}
