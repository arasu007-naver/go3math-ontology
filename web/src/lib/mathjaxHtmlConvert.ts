import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";

// 클라이언트/서버 공용 Markdown + LaTeX → MathJaxWrapper 호환 HTML 변환기
// (@mathjax/src 및 react-dom/server 비의존 — unified/remark/hast 직접 직렬화).
// 비인라인(블록) 이미지 크기 규칙:
//   - 본문(개념 내용 / 문제 내용): width:960px
//   - 해답(문제 풀이 / 해답 / 답안): width:420px
//   - 인라인 이미지(문장 중간 삽입): 강제 너비 미적용

export type ImageWidthRole = "body" | "solution";

export const BLOCK_IMAGE_WIDTH_PX: Record<ImageWidthRole, number> = {
  body: 960,
  solution: 420,
};

export type MathJaxHtmlOptions = {
  imageRole?: ImageWidthRole;
};

// 중괄호 균형을 맞춰 \cmd{...} 를 치환한다 (중첩 중괄호 안전)
function replaceUnaryMacro(src: string, macro: string, build: (arg: string) => string): string {
  const token = `\\${macro}`;
  let out = "";
  let i = 0;
  while (i < src.length) {
    const idx = src.indexOf(token, i);
    if (idx === -1) {
      out += src.slice(i);
      break;
    }
    const nextChar = src[idx + token.length];
    if (nextChar && /[a-zA-Z]/.test(nextChar)) {
      out += src.slice(i, idx + token.length);
      i = idx + token.length;
      continue;
    }
    out += src.slice(i, idx);
    let j = idx + token.length;
    while (j < src.length && /\s/.test(src[j])) j++;
    if (src[j] !== "{") {
      out += token;
      i = idx + token.length;
      continue;
    }
    let depth = 0;
    const start = j + 1;
    let end = -1;
    for (let k = j; k < src.length; k++) {
      if (src[k] === "\\" && k + 1 < src.length) {
        k++;
        continue;
      }
      if (src[k] === "{") depth++;
      else if (src[k] === "}") {
        depth--;
        if (depth === 0) {
          end = k;
          break;
        }
      }
    }
    if (end === -1) {
      out += src.slice(idx);
      break;
    }
    out += build(src.slice(start, end));
    i = end + 1;
  }
  return out;
}

// Markdown 이미지 URL 안의 미인코딩 괄호 ( ) → %28 %29 로 변환
export function encodeMarkdownImageUrls(md: string): string {
  let out = "";
  let i = 0;
  while (i < md.length) {
    const bang = md.indexOf("![", i);
    if (bang === -1) {
      out += md.slice(i);
      break;
    }
    const closeBracket = md.indexOf("]", bang + 2);
    if (closeBracket === -1 || md[closeBracket + 1] !== "(") {
      out += md.slice(i, bang + 2);
      i = bang + 2;
      continue;
    }
    const urlStart = closeBracket + 2;
    if (!/^https?:\/\//i.test(md.slice(urlStart, urlStart + 10))) {
      out += md.slice(i, urlStart);
      i = urlStart;
      continue;
    }
    let depth = 1;
    let k = urlStart;
    let urlEnd = -1;
    while (k < md.length) {
      const ch = md[k];
      if (ch === "\n" || ch === "\r") break;
      if (ch === "(") depth++;
      else if (ch === ")") {
        depth--;
        if (depth === 0) {
          urlEnd = k;
          break;
        }
      }
      k++;
    }
    if (urlEnd === -1) {
      out += md.slice(i, urlStart);
      i = urlStart;
      continue;
    }
    const rawUrl = md.slice(urlStart, urlEnd);
    const encodedUrl = rawUrl.replace(/\(/g, "%28").replace(/\)/g, "%29");
    out += md.slice(i, urlStart) + encodedUrl + ")";
    i = urlEnd + 1;
  }
  return out;
}

// MathJax TeX 수식 내부 정규화
export function sanitizeTexForMathJax(tex: string): string {
  let s = tex;
  s = replaceUnaryMacro(s, "lcm", (arg) => `\\underline{\\big|\\,${arg}}`);
  s = s.replace(/\\left\s*</g, "\\left\\langle ").replace(/\\right\s*>/g, "\\right\\rangle ");
  s = s.replace(/</g, "\\lt ").replace(/>/g, "\\gt ");
  return s;
}

function normalizeDisplayMathBlocks(src: string): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf("$$", i);
    if (open === -1) {
      out += src.slice(i);
      break;
    }
    const close = src.indexOf("$$", open + 2);
    if (close === -1) {
      out += src.slice(i);
      break;
    }
    const before = src.slice(i, open);
    const body = src
      .slice(open + 2, close)
      .replace(/\n[ \t]*\n+/g, "\n")
      .trim();
    const trimmedBefore = before.replace(/[ \t]+$/, "");
    const prefixSep =
      trimmedBefore.length === 0 || trimmedBefore.endsWith("\n\n")
        ? ""
        : trimmedBefore.endsWith("\n")
          ? "\n"
          : "\n\n";
    out += `${trimmedBefore}${prefixSep}$$\n${body}\n$$`;
    const afterChar = src[close + 2];
    if (afterChar !== undefined && afterChar !== "\n") {
      out += "\n\n";
    } else if (afterChar === "\n" && src[close + 3] !== "\n" && src[close + 3] !== undefined) {
      out += "\n";
    }
    i = close + 2;
  }
  return out;
}

// Markdown 원문 전처리
export function preprocessMarkdownForMathJax(md: string): string {
  let s = (md ?? "").replace(/\r\n/g, "\n");
  s = s.replace(/^\s*\\begin\{figure\}(?:\[[^\]]*\])?\s*$/gm, "");
  s = s.replace(/^\s*\\end\{figure\}\s*$/gm, "");
  s = s.replace(/\\begin\{figure\}(?:\[[^\]]*\])?/g, "").replace(/\\end\{figure\}/g, "");
  s = encodeMarkdownImageUrls(s);
  s = s
    .split("\n")
    .map((line) => {
      if (/^[ \t]{4,}(?![-*+]\s|\d+\.\s)/.test(line)) {
        return line.replace(/^[ \t]+/, "");
      }
      return line;
    })
    .join("\n");
  // 단독 줄에 놓인 Markdown 이미지를 독립 문단으로 분리하여 비인라인(블록) <img> 로 일관 변환
  s = s.replace(/^[ \t]*(!\[[^\]]*\]\(https?:\/\/[^)\s]+\))[ \t]*$/gm, "\n\n$1\n\n");
  s = replaceUnaryMacro(s, "lcm", (arg) => `\\underline{\\big|\\,${arg}}`);
  s = normalizeDisplayMathBlocks(s);
  return s.trim();
}

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  position?: { start: { offset?: number } };
  ordered?: boolean;
  start?: number | null;
};

function mathToText() {
  return (tree: MdNode, file: { value: unknown }) => {
    const src = String(file.value);
    const walk = (n: MdNode) => {
      n.children = n.children?.map((c) => {
        if (c.type === "math") {
          return { type: "paragraph", children: [{ type: "text", value: `$$${sanitizeTexForMathJax(c.value ?? "")}$$` }] };
        }
        if (c.type === "inlineMath") {
          const d = src.startsWith("$$", c.position?.start.offset ?? 0) ? "$$" : "$";
          return { type: "text", value: `${d}${sanitizeTexForMathJax(c.value ?? "")}${d}` };
        }
        walk(c);
        return c;
      });
    };
    walk(tree);
  };
}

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
const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const TABLE_STRUCTURAL_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr"]);

function escapeHtmlText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeHtmlAttr(text: string): string {
  return escapeHtmlText(text).replace(/"/g, "&quot;");
}

function serializeHastAttrs(properties?: Record<string, unknown>): string {
  if (!properties) return "";
  let out = "";
  for (const [rawKey, val] of Object.entries(properties)) {
    if (val === undefined || val === null || val === false) continue;
    const key = rawKey === "className" ? "class" : rawKey.toLowerCase();
    if (val === true) {
      out += ` ${key}`;
    } else if (Array.isArray(val)) {
      out += ` ${key}="${escapeHtmlAttr(val.join(" "))}"`;
    } else {
      out += ` ${key}="${escapeHtmlAttr(String(val))}"`;
    }
  }
  return out;
}

function serializeHastNode(node: HastNode, headingsAsBold: boolean): string {
  if (node.type === "root") {
    return (node.children ?? []).map((c) => serializeHastNode(c, headingsAsBold)).join("");
  }
  if (node.type === "text") {
    return escapeHtmlText(node.value ?? "");
  }
  if (node.type !== "element" || !node.tagName) {
    return "";
  }

  const tag = node.tagName.toLowerCase();
  const children = TABLE_STRUCTURAL_TAGS.has(tag)
    ? (node.children ?? []).filter((c) => !(c.type === "text" && /^\s*$/.test(c.value ?? "")))
    : (node.children ?? []);
  const inner = children.map((c) => serializeHastNode(c, headingsAsBold)).join("");

  if (tag === "p" || tag === "ul" || tag === "ol") {
    return `<div>${inner}</div>`;
  }
  if (headingsAsBold && HEADING_TAGS.has(tag)) {
    return `<div><strong>${inner}</strong></div>`;
  }
  if (tag === "li") {
    return `<div style="margin-left:1em">${inner}</div>`;
  }
  if (tag === "td" || tag === "th") {
    return `<${tag}>${inner} </${tag}>`;
  }
  if (tag === "img") {
    const src = String(node.properties?.src ?? "");
    const alt = String(node.properties?.alt ?? "");
    return `<img src="${escapeHtmlAttr(src)}" alt="${escapeHtmlAttr(alt)}"/>`;
  }
  const attrs = serializeHastAttrs(node.properties);
  if (VOID_TAGS.has(tag)) {
    return `<${tag}${attrs}/>`;
  }
  return `<${tag}${attrs}>${inner}</${tag}>`;
}

const mathJaxMdProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(mathToText)
  .use(markListItems)
  .use(remarkRehype);

function renderMarkdownViaHast(md: string, headingsAsBold = true): string {
  const mdast = mathJaxMdProcessor.parse(md);
  const hast = mathJaxMdProcessor.runSync(mdast, { value: md } as never) as HastNode;
  return serializeHastNode(hast, headingsAsBold);
}

function fixResidualBoldOutsideMath(html: string): string {
  const parts = html.split(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}

function sanitizeResidualHtmlMath(html: string): string {
  return html.replace(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$)/g, (m) => {
    const isDisplay = m.startsWith("$$");
    const delim = isDisplay ? "$$" : "$";
    const inner = m.slice(delim.length, -delim.length);
    if (/<\/?[a-zA-Z][^>]*>/.test(inner)) return m;
    const decoded = inner
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&#x27;/g, "'");
    const safe = sanitizeTexForMathJax(decoded).replace(/&/g, "&amp;");
    return `${delim}${safe}${delim}`;
  });
}

// <img> 태그가 문장 중간의 인라인 이미지인지 판별한다.
// 앞뒤 모두 같은 줄에 공백 아닌 일반 텍스트가 직접 붙어 있으면 인라인 이미지로 본다.
function isInlineImgInHtml(html: string, matchStart: number, matchEnd: number, tag: string): boolean {
  if (/\bdata-inline\s*=\s*["']?true["']?/i.test(tag)) return true;
  if (/\bclass\s*=\s*["'][^"']*\binline\b[^"']*["']/i.test(tag)) return true;

  const before = html.slice(Math.max(0, matchStart - 120), matchStart);
  const after = html.slice(matchEnd, Math.min(html.length, matchEnd + 120));

  // 앞쪽이 블록 경계(문자열 시작, 줄바꿈, <div>, </div>, <p>, </p>, <br>, <hr>, <td>, <th>, <li>, <figure>)인지 확인
  const beforeTrim = before.replace(/[ \t]+$/, "");
  const hasBlockBefore =
    beforeTrim.length === 0 ||
    /\n$/.test(beforeTrim) ||
    /<\/?(?:div|p|br|hr|figure|section|article|td|th|li)\b[^>]*>$/i.test(beforeTrim);

  // 뒤쪽이 블록 경계(문자열 끝, 줄바꿈, </div>, </p>, <br>, <hr>, </td>, </th>, </li>, </figure>)인지 확인
  const afterTrim = after.replace(/^[ \t]+/, "");
  const hasBlockAfter =
    afterTrim.length === 0 ||
    /^\n/.test(afterTrim) ||
    /^<\/?(?:div|p|br|hr|figure|section|article|td|th|li)\b[^>]*>/i.test(afterTrim);

  // 앞쪽과 뒤쪽 모두 같은 줄의 일반 문장 텍스트가 있으면 인라인 이미지
  return !hasBlockBefore && !hasBlockAfter;
}

function setImgBlockWidth(tag: string, widthPx: number): string {
  const widthDecl = `width:${widthPx}px;max-width:100%;height:auto;`;
  if (/\bstyle\s*=\s*"([^"]*)"/i.test(tag)) {
    return tag.replace(/\bstyle\s*=\s*"([^"]*)"/i, (_m, existing: string) => {
      const cleaned = existing
        .replace(/\b(?:max-)?width\s*:[^;"]*;?/gi, "")
        .replace(/\bheight\s*:[^;"]*;?/gi, "")
        .trim();
      const merged = cleaned ? `${widthDecl}${cleaned.endsWith(";") ? cleaned : `${cleaned};`}` : widthDecl;
      return `style="${merged}"`;
    });
  }
  if (/\bstyle\s*=\s*'([^']*)'/i.test(tag)) {
    return tag.replace(/\bstyle\s*=\s*'([^']*)'/i, (_m, existing: string) => {
      const cleaned = existing
        .replace(/\b(?:max-)?width\s*:[^;']*;?/gi, "")
        .replace(/\bheight\s*:[^;']*;?/gi, "")
        .trim();
      const merged = cleaned ? `${widthDecl}${cleaned.endsWith(";") ? cleaned : `${cleaned};`}` : widthDecl;
      return `style="${merged}"`;
    });
  }
  return tag.replace(/\/?>$/, (end) => ` style="${widthDecl}"${end}`);
}

/**
 * HTML 내 비인라인 <img> 태그에 역할별 표준 너비를 적용한다.
 * - body(개념·문제 본문): width:960px;max-width:100%;height:auto;
 * - solution(해답·풀이): width:420px;max-width:100%;height:auto;
 * - 문장 중간에 삽입된 인라인 이미지는 변경하지 않는다.
 */
export function applyNonInlineImageWidths(html: string, role: ImageWidthRole = "body"): string {
  if (!html || !/<img\b/i.test(html)) return html;
  const widthPx = BLOCK_IMAGE_WIDTH_PX[role];
  const imgRe = /<img\b[^>]*>/gi;
  let out = "";
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = imgRe.exec(html)) !== null) {
    out += html.slice(lastIndex, m.index);
    const tag = m[0];
    const end = m.index + tag.length;
    if (isInlineImgInHtml(html, m.index, end, tag)) {
      out += tag;
    } else {
      out += setImgBlockWidth(tag, widthPx);
    }
    lastIndex = end;
  }
  out += html.slice(lastIndex);
  return out;
}

/**
 * 기존 HTML 문자열 안에 섞여 남아 있는 Markdown 이미지 문법(![alt](url))을 <img> 태그로 치환하고
 * 비인라인 이미지 너비 규칙(body 960px / solution 420px)을 적용한다.
 */
export function replaceRawMarkdownImagesInHtml(html: string, role: ImageWidthRole = "body"): string {
  if (!html) return html;
  const encoded = encodeMarkdownImageUrls(html);
  const replaced = encoded.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, (_m, alt: string, url: string) => {
    const safeAlt = alt.replace(/"/g, "&quot;");
    return `<img src="${url}" alt="${safeAlt}" />`;
  });
  return applyNonInlineImageWidths(replaced, role);
}

/**
 * Markdown + LaTeX 텍스트를 MathJaxWrapper 호환 HTML + MathJax LaTeX 문자열로 변환한다.
 */
export function markdownToMathJaxHtml(md: string, opts: MathJaxHtmlOptions = {}): string {
  const pre = preprocessMarkdownForMathJax(md);
  if (!pre) return "";
  let html = renderMarkdownViaHast(pre, true);
  html = html.replace(/<link\s+rel="preload"\s+as="image"[^>]*\/?>/gi, "");
  html = html.replaceAll("&#x27;", "'");
  html = fixResidualBoldOutsideMath(html);
  html = sanitizeResidualHtmlMath(html);
  html = html.replace(/(<code\b[^>]*>[\s\S]*?<\/code>|<pre\b[^>]*>[\s\S]*?<\/pre>)|`/gi, (m, codeBlock) =>
    codeBlock ? codeBlock : "&#96;"
  );
  html = applyNonInlineImageWidths(html, opts.imageRole ?? "body");
  return html.trim();
}

/**
 * 한 줄 제목/단답용 경량 HTML 변환(바깥 <div> 래퍼 없이 인라인 HTML 반환).
 */
export function markdownInlineToMathJaxHtml(md: string, opts: MathJaxHtmlOptions = {}): string {
  const block = markdownToMathJaxHtml(md, opts);
  if (/^<div>[\s\S]*<\/div>$/.test(block) && !block.slice(5, -6).includes("<div>")) {
    return block.slice(5, -6);
  }
  return block;
}
