import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import { FIRST_SOURCE_ID } from "./textbookSource.ts";

// 교과서 문답 Markdown(Go3Math 폴더의 <과목>-text.md) → 문답 목록 → kg.math_concepts 본문 HTML.
export type QaItem = { book: string; seq: number; section: string; question: string; answer: string; offTextbook: boolean };
export type TextbookConcept = {
  key: string;
  conceptId: number | null; // 덮어쓸 기존 개념 id. 새 개념이면 null
  sourceId: number | null; // 새 개념의 source_id(-200001 부터). 기존 개념이면 null
  unit: string;
  conceptType: string;
  title: string;
  note: string;
  qa: string[]; // "과목:순번"
};

export const EXPECTED: Record<string, number> = { 공통수학1: 130, 공통수학2: 133, 대수: 115, 확률과통계: 95, 미적분1: 112 };
export const qaKey = (q: Pick<QaItem, "book" | "seq">) => `${q.book}:${q.seq}`;

const HEADING_Q = /^### Q\d*\.\s*(.+?)\s*$/;
const BOLD_Q = /^\*\*Q\d*\.\s*(.+?)\*\*\s*$/;

export function parseTextbookQa(md: string, book: string): QaItem[] {
  const items: { section: string; question: string; lines: string[] }[] = [];
  let section = "";
  let open = false; // 질문 밖(머리말·절 제목 뒤)의 줄은 버린다
  for (const line of md.replace(/\r\n/g, "\n").split("\n")) {
    const q = HEADING_Q.exec(line) ?? BOLD_Q.exec(line);
    if (q) {
      items.push({ section, question: q[1], lines: [] });
      open = true;
    } else if (line.startsWith("## ")) {
      section = line.slice(3).trim();
      open = false;
    } else if (open) items[items.length - 1].lines.push(line);
  }
  return items.map((it, i) => {
    const raw = it.lines.join("\n").replace(/\n---\s*$/, "").trim();
    // 미적분1: 답 전체가 "* **A.** …" 목록 항목 하나라 들여쓰기 두 칸을 함께 벗긴다
    const answer = /^\* \*\*A\.\*\*/.test(raw) ? raw.replace(/^\* \*\*A\.\*\*\s*/, "").replace(/^ {2}/gm, "") : raw;
    return { book, seq: i + 1, section: it.section, question: it.question, answer, offTextbook: answer.includes("교과서 미수록") };
  });
}

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  position?: { start: { offset?: number } };
  ordered?: boolean;
  start?: number | null;
};

// 수식 안의 < > 는 HTML 이 태그로 읽어 MathJax 까지 가지 못할 수 있으므로 명령 이름으로 바꾼다.
const texSafe = (tex = "") => tex.replace(/</g, "\\lt ").replace(/>/g, "\\gt ");

// 수식 노드를 구분자($, $$)가 붙은 글자로 되돌린다. 화면의 MathJax 가 조판한다.
function mathToText() {
  return (tree: MdNode, file: { value: unknown }) => {
    const src = String(file.value);
    const walk = (n: MdNode) => {
      n.children = n.children?.map((c) => {
        if (c.type === "math") return { type: "paragraph", children: [{ type: "text", value: `$$${texSafe(c.value)}$$` }] };
        if (c.type === "inlineMath") {
          const d = src.startsWith("$$", c.position?.start.offset ?? 0) ? "$$" : "$";
          return { type: "text", value: `${d}${texSafe(c.value)}${d}` };
        }
        walk(c);
        return c;
      });
    };
    walk(tree);
  };
}

// 화면 일부는 태그를 걷어낸 글만 보여 주므로 목록 번호·글머리표를 글자로 남긴다.
function markListItems() {
  return (tree: MdNode) => {
    const walk = (n: MdNode) => {
      n.children?.forEach((c, i) => {
        if (n.type === "list") {
          const mark = { type: "text", value: n.ordered ? `${(n.start ?? 1) + i}. ` : "• " };
          if (c.children?.[0]?.type === "paragraph") c.children[0].children?.unshift(mark);
          else c.children?.unshift({ type: "paragraph", children: [mark] });
        }
        walk(c);
      });
    };
    walk(tree);
  };
}

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const TABLE_STRUCTURAL_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr"]);
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s: string) => escapeHtml(s).replace(/"/g, "&quot;");

function serializeHast(node: HastNode): string {
  if (node.type === "root") return (node.children ?? []).map(serializeHast).join("");
  if (node.type === "text") return escapeHtml(node.value ?? "");
  if (node.type !== "element" || !node.tagName) return "";
  const tag = node.tagName.toLowerCase();
  const children = TABLE_STRUCTURAL_TAGS.has(tag)
    ? (node.children ?? []).filter((c) => !(c.type === "text" && /^\s*$/.test(c.value ?? "")))
    : (node.children ?? []);
  const inner = children.map(serializeHast).join("");
  if (tag === "p" || tag === "ul" || tag === "ol") return `<div>${inner}</div>`;
  if (tag === "li") return `<div style="margin-left:1em">${inner}</div>`;
  if (tag === "td" || tag === "th") return `<${tag}>${inner} </${tag}>`;
  if (tag === "img") {
    const src = String(node.properties?.src ?? "");
    const alt = node.properties?.alt != null ? ` alt="${escapeAttr(String(node.properties.alt))}"` : "";
    return `<img src="${escapeAttr(src)}"${alt}/>`;
  }
  let attrs = "";
  for (const [k, v] of Object.entries(node.properties ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    const name = k === "className" ? "class" : k.toLowerCase();
    attrs += v === true ? ` ${name}` : ` ${name}="${escapeAttr(Array.isArray(v) ? v.join(" ") : String(v))}"`;
  }
  return VOID_TAGS.has(tag) ? `<${tag}${attrs}/>` : `<${tag}${attrs}>${inner}</${tag}>`;
}

const qaProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(mathToText).use(markListItems).use(remarkRehype);

const render = (md: string) =>
  serializeHast(qaProcessor.runSync(qaProcessor.parse(md), { value: md } as never) as HastNode)
    // CommonMark 는 "…)**을" 처럼 문장부호와 한글 사이의 ** 를 닫는 표시로 보지 않는다
    .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");

export function qaHtml(items: Pick<QaItem, "question" | "answer">[]): string {
  return items
    .map((q) => `${render(q.question).replace("<div>", "<div><strong>").replace(/<\/div>$/, "</strong></div>")}\n${render(q.answer)}`)
    .join("\n<br/>\n");
}

export function checkPlan(qa: QaItem[], concepts: TextbookConcept[]): string[] {
  const errors: string[] = [];
  const known = new Set(qa.map(qaKey));
  const used = new Set<string>();
  const seen = { key: new Set<unknown>(), conceptId: new Set<unknown>(), sourceId: new Set<unknown>() };
  for (const c of concepts) {
    if ((c.conceptId == null) === (c.sourceId == null)) errors.push(`${c.key}: conceptId 와 sourceId 중 하나만 있어야 합니다`);
    if (c.sourceId != null && c.sourceId > FIRST_SOURCE_ID) errors.push(`${c.key}: sourceId 는 ${FIRST_SOURCE_ID} 이하여야 합니다`);
    if (!c.title.trim() || !c.unit || c.qa.length === 0) errors.push(`${c.key}: title·unit·qa 가 필요합니다`);
    for (const f of ["key", "conceptId", "sourceId"] as const) {
      if (c[f] == null) continue;
      if (seen[f].has(c[f])) errors.push(`${f} 가 겹칩니다: ${c[f]}`);
      seen[f].add(c[f]);
    }
    for (const k of c.qa) {
      if (!known.has(k)) errors.push(`모르는 문답: ${k} (${c.key})`);
      if (used.has(k)) errors.push(`중복된 문답: ${k} (${c.key})`);
      used.add(k);
    }
  }
  const missing = [...known].filter((k) => !used.has(k));
  if (missing.length) errors.push(`누락된 문답: ${missing.join(", ")}`);
  return errors;
}
