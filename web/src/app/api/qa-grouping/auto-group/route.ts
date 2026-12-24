import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { heuristicGroupSection, sanitizeProposedGroups, type QaDocItem } from "@/lib/qaGrouping";

const ItemSchema = z.object({
  id: z.string().min(1),
  seq: z.number().int().min(1),
  section: z.string().min(1),
  question: z.string().min(1),
  answer: z.string(),
  hasImages: z.boolean().optional().default(false),
});

const BodySchema = z.object({
  section: z.string().min(1),
  items: z.array(ItemSchema).min(1).max(200),
  targetSize: z.number().int().min(2).max(8).optional().default(3),
  instruction: z.string().max(1000).optional(),
});

const ProposedSchema = z.object({
  groups: z.array(
    z.object({
      title: z.string().min(1),
      rationale: z.string().optional().default(""),
      itemIds: z.array(z.string().min(1)).min(1),
    }),
  ),
});

function summarizeAnswer(answer: string): string {
  return answer
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "[그림]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function extractJsonObject(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  const raw = (fenced ? fenced[1] : text).trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("JSON 응답을 찾을 수 없습니다.");
  return JSON.parse(raw.slice(start, end + 1));
}

// POST /api/qa-grouping/auto-group
export async function POST(req: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "단원명(section)과 Q&A 목록(items)이 필요합니다." }, { status: 400 });
  }

  const { section, items, targetSize, instruction } = parsed.data;
  const qaItems: QaDocItem[] = items.map((it) => ({ ...it, hasImages: Boolean(it.hasImages) }));
  const idPrefix = `ai-${Date.now().toString(36)}`;

  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    const groups = heuristicGroupSection(section, qaItems, targetSize, idPrefix);
    return NextResponse.json({
      groups,
      method: "heuristic",
      warning: "ANTHROPIC_API_KEY가 설정되지 않아 키워드 기반 초안으로 묶었습니다.",
    });
  }

  try {
    const client = new Anthropic({ apiKey });
    const model = process.env.QA_GROUPING_MODEL?.trim() || "claude-haiku-4-5";

    const listText = qaItems
      .map((it) => `- id: "${it.id}" | Q${it.seq}. ${it.question}\n  요약: ${summarizeAnswer(it.answer)}`)
      .join("\n");

    const prompt = [
      `당신은 대한민국 고등학교 수학 개념 만화(웹툰) 기획 편집자입니다.`,
      `아래 단원「${section}」의 Q&A들을 **서로 밀접한 관련이 있는 질문들끼리** 묶어, 만화 에피소드 단위로 그룹핑하세요.`,
      ``,
      `규칙:`,
      `1. 모든 문항(id)을 **빠짐없이, 중복 없이** 정확히 한 그룹에만 배정하세요.`,
      `2. 한 그룹은 보통 ${Math.max(2, targetSize - 1)}~${Math.min(6, targetSize + 2)}문항(권장 약 ${targetSize}문항)으로, 개념 정의→성질→적용/주의점처럼 하나의 만화 이야기로 자연스럽게 이어지는 질문끼리 묶으세요.`,
      `3. 가능한 한 단원의 학습 흐름(문항 번호 순서)을 크게 뒤섞지 마세요.`,
      `4. 각 그룹에는 만화 편 제목으로 쓸 수 있는 간결한 한국어 \`title\`과, 왜 이 질문들을 함께 묶었는지 1문장 \`rationale\`을 쓰세요.`,
      instruction?.trim() ? `5. 추가 지시사항: ${instruction.trim()}` : "",
      ``,
      `반드시 아래 형식의 JSON만 출력하세요:`,
      `{"groups":[{"title":"묶음 제목","rationale":"묶은 이유 한 문장","itemIds":["id1","id2"]}]}`,
      ``,
      `문항 목록:`,
      listText,
    ]
      .filter(Boolean)
      .join("\n");

    const msg = await client.messages.create({
      model,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });

    const text = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    const rawJson = extractJsonObject(text);
    const validated = ProposedSchema.parse(rawJson);
    const groups = sanitizeProposedGroups(section, qaItems, validated.groups, "ai", idPrefix);

    return NextResponse.json({ groups, method: "ai", model });
  } catch (e) {
    console.error("[API /api/qa-grouping/auto-group] AI fallback to heuristic:", e);
    const groups = heuristicGroupSection(section, qaItems, targetSize, idPrefix);
    return NextResponse.json({
      groups,
      method: "heuristic",
      warning: `AI 호출에 실패하여 규칙 기반 초안으로 묶었습니다 (${e instanceof Error ? e.message : "unknown"}).`,
    });
  }
}
