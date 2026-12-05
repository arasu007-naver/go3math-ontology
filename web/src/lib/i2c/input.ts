import { sha256 } from "../e2c/hash.ts";
import { callInputHash, candidateSetHash } from "../p2c/input.ts";
import { EXTERNAL_CATEGORIES } from "./schema-names.ts";
import type { Domain, IndexInput } from "./types.ts";

export { callInputHash, candidateSetHash };

// §4.1 색인 묶음 전처리. DB 에서 읽은 원본 행(RawIndexBundle)을 받아 순수하게 IndexInput 을 만든다.
export const MAX_BUNDLE_CHARS = 6000;
export const MAX_CARDS = 5;
export const ELISION = "…(중략)";

export type RawIndexBundle = {
  index: { id: number | string; book_stem: string; book_title?: string | null; chapter_title?: string | null; term: string | null; category?: string | null; definition?: string | null; formula?: string | null; pages?: number[] | null };
  dictionary: null | {
    term?: string | null; english_term?: string | null; definition?: string | null; formula?: string | null; geometric_meaning?: string | null;
    theorems?: unknown; misconceptions?: unknown; examples?: unknown; prerequisites?: unknown; subsequent_concepts?: unknown;
  };
  flashcards: { id: number | string; front?: string | null; back?: string | null; hint?: string | null; formula?: string | null }[];
  quizzes: { id: number | string; question?: string | null; options?: unknown; correct_option_id?: number | null; explanation?: string | null; socratic_hints?: unknown }[];
};
export type Prepared = { input: IndexInput; skip: "skipped_no_term" | null };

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
const opt = (v: unknown) => clean(v) || undefined;
const clip = (s: string, n: number) => (s.length <= n ? s : n <= 0 ? ELISION : s.slice(0, n) + ELISION);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? clean(x) : clean(JSON.stringify(x)))).filter(Boolean) : []);

// §2.1: 목록에 없는 category 는 내적
const normCat = (c: string) => c.normalize("NFC").replace(/\s+/g, "").replace(/[/,，、･・]/g, "·");
const EXTERNAL = new Set(EXTERNAL_CATEGORIES.map(normCat));
export function domainOf(category: string | null | undefined): Domain {
  return category && EXTERNAL.has(normCat(category)) ? "math_external" : "math_internal";
}

const theoremText = (t: unknown, n: number): unknown => {
  if (typeof t === "string") return clip(clean(t), n);
  if (t && typeof t === "object") {
    const o = t as Record<string, unknown>;
    const name = clean(o.name ?? o.title ?? o.theorem ?? "");
    const desc = clean(o.description ?? o.statement ?? o.content ?? o.explanation ?? "");
    return clip([name, desc].filter(Boolean).join(": "), n);
  }
  return clip(clean(JSON.stringify(t)), n);
};
const exampleText = (e: unknown, n: number): unknown => (typeof e === "string" ? clip(clean(e), n) : clip(clean(JSON.stringify(e)), n));

function answerOf(q: RawIndexBundle["quizzes"][number]): { answer: string; isDescriptive: boolean } {
  const options = Array.isArray(q.options) ? q.options : [];
  const exp = clean(q.explanation);
  if (!options.length) return { answer: exp, isDescriptive: true };
  const hit = options.find((o, i) => (o && typeof o === "object" && (o as { id?: unknown }).id === q.correct_option_id) || i === q.correct_option_id);
  const text = hit == null ? "" : typeof hit === "string" ? hit : clean((hit as { text?: unknown; label?: unknown }).text ?? (hit as { label?: unknown }).label ?? "");
  return { answer: [text && `정답: ${clean(text)}`, exp].filter(Boolean).join("\n"), isDescriptive: false };
}

// 잘림 수준: 퀴즈 답안 → 플래시카드 뒷면 → 딕셔너리 부가 필드 순으로 줄인다(근거 번호 FC·Q 는 그대로).
type Limits = { answer: number; back: number; extra: number; field: number };
const LEVELS: Limits[] = [
  { answer: Infinity, back: Infinity, extra: Infinity, field: Infinity },
  { answer: 150, back: Infinity, extra: Infinity, field: Infinity },
  { answer: 60, back: 150, extra: 200, field: Infinity },
  { answer: 40, back: 60, extra: 80, field: Infinity },
  { answer: 20, back: 30, extra: 40, field: 300 },
  { answer: 0, back: 0, extra: 0, field: 100 },
];

function shape(raw: RawIndexBundle, lim: Limits, cut: boolean): Omit<IndexInput, "inputHash"> {
  const ix = raw.index;
  const d = raw.dictionary;
  const f = (s: string, n = lim.field) => clip(s, n);
  const fcAll = [...raw.flashcards].sort((a, b) => Number(a.id) - Number(b.id));
  const qzAll = [...raw.quizzes].sort((a, b) => Number(a.id) - Number(b.id));
  const cards = fcAll.slice(0, MAX_CARDS);
  const quizzes = qzAll.slice(0, MAX_CARDS);
  const cat = opt(ix.category);
  return {
    indexId: Number(ix.id),
    bookStem: clean(ix.book_stem),
    bookTitle: opt(ix.book_title),
    chapterTitle: opt(ix.chapter_title),
    term: clean(ix.term),
    category: cat,
    domain: domainOf(cat),
    indexDefinition: opt(ix.definition) && f(clean(ix.definition)),
    formula: opt(ix.formula) && f(clean(ix.formula)),
    pages: [...(ix.pages ?? [])],
    dictionary: d
      ? {
          definition: f(clean(d.definition)),
          englishTerm: opt(d.english_term),
          formula: opt(d.formula) && f(clean(d.formula)),
          geometricMeaning: opt(d.geometric_meaning) && clip(clean(d.geometric_meaning), lim.extra),
          theorems: (Array.isArray(d.theorems) ? d.theorems : []).map((t) => theoremText(t, Math.min(200, lim.extra))).filter((t) => t !== "").slice(0, cut ? 2 : 100),
          misconceptions: strs(d.misconceptions).map((s) => clip(s, lim.extra)).slice(0, cut ? 2 : 100),
          examples: (Array.isArray(d.examples) ? d.examples : []).slice(0, 2).map((e) => exampleText(e, Math.min(200, lim.extra))), // 최대 2개, 각 200자
          prerequisites: strs(d.prerequisites).slice(0, cut ? 3 : 100),
          subsequent: strs(d.subsequent_concepts).slice(0, cut ? 3 : 100),
        }
      : null,
    flashcards: cards.map((c) => ({ front: f(clean(c.front)), back: clip(clean(c.back), lim.back), hint: opt(c.hint), formula: opt(c.formula) })),
    quizzes: quizzes.map((q) => {
      const { answer, isDescriptive } = answerOf(q);
      return { question: f(clean(q.question)), answer: clip(answer, lim.answer), hints: strs(q.socratic_hints).slice(0, 3), isDescriptive };
    }),
    truncated: fcAll.length > MAX_CARDS || qzAll.length > MAX_CARDS,
    bundleIncomplete: !d && !fcAll.length && !qzAll.length,
  };
}

// 프롬프트에 들어가는 묶음 본문. 근거 위치(INDEX/DICT/FC1../Q1..)를 붙인다.
export function bundleText(p: Omit<IndexInput, "inputHash">): string {
  const L: string[] = [];
  L.push(`[메타] 도서: ${p.bookTitle ?? p.bookStem}${p.chapterTitle ? ` / 단원: ${p.chapterTitle}` : ""} / 용어: ${p.term}${p.category ? ` / 범주: ${p.category}` : ""} (${p.domain === "math_external" ? "수학 외적" : "수학 내적"})`);
  L.push(`[INDEX] ${[p.indexDefinition && `정의: ${p.indexDefinition}`, p.formula && `공식: ${p.formula}`].filter(Boolean).join(" / ") || "(정의 없음)"}`);
  const d = p.dictionary;
  if (d) {
    const parts = [
      `정의: ${d.definition}`, d.englishTerm && `영문: ${d.englishTerm}`, d.formula && `공식: ${d.formula}`, d.geometricMeaning && `기하적 의미: ${d.geometricMeaning}`,
      d.theorems.length ? `정리: ${d.theorems.map(String).join(" | ")}` : "", d.misconceptions.length ? `오개념: ${d.misconceptions.join(" | ")}` : "",
      d.examples.length ? `예: ${d.examples.map(String).join(" | ")}` : "", d.prerequisites.length ? `선수: ${d.prerequisites.join(", ")}` : "",
      d.subsequent.length ? `후속: ${d.subsequent.join(", ")}` : "",
    ].filter(Boolean);
    L.push(`[DICT] ${parts.join("\n")}`);
  }
  p.flashcards.forEach((c, i) => L.push(`[FC${i + 1}] 앞: ${c.front}\n뒤: ${c.back}${c.hint ? `\n힌트: ${c.hint}` : ""}${c.formula ? `\n공식: ${c.formula}` : ""}`));
  p.quizzes.forEach((q, i) => L.push(`[Q${i + 1}] 문제: ${q.question}\n답안: ${q.answer}${q.hints.length ? `\n힌트: ${q.hints.join(" / ")}` : ""}`));
  if (p.truncated) L.push("(일부 항목은 5개 제한 또는 길이 제한으로 잘렸습니다)");
  return L.join("\n");
}

export function buildIndexInput(raw: RawIndexBundle): Prepared {
  let body = shape(raw, LEVELS[0], false);
  let truncated = body.truncated;
  // 6,000자를 넘으면 §4.1 순서(퀴즈 답안 → 플래시카드 뒷면 → 딕셔너리 부가 필드)로 줄인다.
  if (bundleText(body).length > MAX_BUNDLE_CHARS) {
    truncated = true;
    for (let i = 1; i < LEVELS.length; i++) {
      body = shape(raw, LEVELS[i], true);
      if (bundleText(body).length <= MAX_BUNDLE_CHARS) break;
    }
  }
  body = { ...body, truncated: truncated || body.truncated };
  const input: IndexInput = { ...body, inputHash: sha256(JSON.stringify(body)) };
  return { input, skip: input.term ? null : "skipped_no_term" };
}
