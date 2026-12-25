import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { mathjax } from "@mathjax/src/mjs/mathjax.js";
import { TeX } from "@mathjax/src/mjs/input/tex.js";
import { CHTML } from "@mathjax/src/mjs/output/chtml.js";
import { liteAdaptor } from "@mathjax/src/mjs/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/mjs/handlers/html.js";
import "@mathjax/src/mjs/input/tex/base/BaseConfiguration.js";
import "@mathjax/src/mjs/input/tex/ams/AmsConfiguration.js";
import "@mathjax/src/mjs/input/tex/newcommand/NewcommandConfiguration.js";
import "@mathjax/src/mjs/input/tex/boldsymbol/BoldsymbolConfiguration.js";
import "@mathjax/src/mjs/input/tex/color/ColorConfiguration.js";
import "@mathjax/src/mjs/input/tex/cancel/CancelConfiguration.js";
import "@mathjax/src/mjs/input/tex/enclose/EncloseConfiguration.js";

// MathJax 4 동적 글꼴 청크 로드 (web/src/lib/c2w/mathSvg.ts 와 동일)
mathjax.asyncLoad = (name: string) => import(name.replace(/\/js\//, "/mjs/"));

// Markdown + LaTeX → MathJaxWrapper 호환 HTML 변환 및 실제 MathJax 엔진 렌더링 오류 0건 검증 모듈.
// web/src/lib/textbookQa.ts 의 HTML 규칙을 계승하면서, 실제 @mathjax/src(TeX + CHTML + liteAdaptor)로
// 변환된 HTML 전체를 파싱·조판해 MathJaxWrapper 렌더링 오류가 없는지 사전에 보장한다.

export type MathJaxValidationError = {
  kind: "tex" | "merror" | "html" | "markdown" | "delimiter";
  message: string;
  snippet: string;
};

export type MathJaxValidationResult = {
  ok: boolean;
  mathCount: number;
  errors: MathJaxValidationError[];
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

// MathJax TeX 수식 내부 정규화:
// 1. HTML 파서가 < > 를 태그로 오인하지 않도록 \lt / \gt (\langle / \rangle) 로 변환
// 2. Mathpix OCR 비표준 매크로(\lcm 등)를 표준 MathJax TeX 로 치환
export function sanitizeTexForMathJax(tex: string): string {
  let s = tex;
  // Mathpix ㄴ자 나눗셈 매크로 \lcm{...} → 표준 MathJax 표기
  s = replaceUnaryMacro(s, "lcm", (arg) => `\\underline{\\big|\\,${arg}}`);
  // \left< ... \right> → \left\langle ... \right\rangle
  s = s.replace(/\\left\s*</g, "\\left\\langle ").replace(/\\right\s*>/g, "\\right\\rangle ");
  // HTML 태그 오인 방지
  s = s.replace(/</g, "\\lt ").replace(/>/g, "\\gt ");
  return s;
}

// $$ ... $$ 블록을 remark-math 및 MathJaxWrapper 가 항상 단일 display 수식으로 인식하도록 정규화:
// - "ㄱ. $$", "예 $$", "(1) $$" 처럼 같은 줄에 붙은 $$ 를 독립 줄로 분리
// - $$ ... $$ 내부의 빈 줄을 제거해 HTML <div> 분할을 방지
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
    const prefixSep = trimmedBefore.length === 0 || trimmedBefore.endsWith("\n\n")
      ? ""
      : trimmedBefore.endsWith("\n")
        ? "\n"
        : "\n\n";
    out += `${trimmedBefore}${prefixSep}$$\n${body}\n$$`;
    // 닫는 $$ 뒤에도 다음 텍스트와 붙어 있으면 빈 줄로 분리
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

// Markdown 원문 전처리:
// 1. Mathpix OCR 잔여 \begin{figure}...\end{figure} 제거
// 2. CommonMark 4칸 들여쓰기 코드블록 오파싱 방지 (수학 교재 원문은 들여쓰기 코드블록을 쓰지 않음)
// 3. 비표준 \lcm{...} 매크로 치환 및 $$ ... $$ 블록 정규화
export function preprocessMarkdownForMathJax(md: string): string {
  let s = (md ?? "").replace(/\r\n/g, "\n");
  s = s.replace(/^\s*\\begin\{figure\}(?:\[[^\]]*\])?\s*$/gm, "");
  s = s.replace(/^\s*\\end\{figure\}\s*$/gm, "");
  s = s.replace(/\\begin\{figure\}(?:\[[^\]]*\])?/g, "").replace(/\\end\{figure\}/g, "");
  // CommonMark 4칸 이상 들여쓰기가 <pre><code> 로 바뀌어 이미지·수식이 깨지는 현상 방지
  // (목록 기호 -, *, 1. 앞의 2칸 들여쓰기만 유지하고 일반 문단의 4칸+ 들여쓰기는 제거)
  s = s
    .split("\n")
    .map((line) => {
      if (/^[ \t]{4,}(?![-*+]\s|\d+\.\s)/.test(line)) {
        return line.replace(/^[ \t]+/, "");
      }
      return line;
    })
    .join("\n");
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

// remark-math 가 파싱한 수식 노드를 MathJax 구분자($, $$)와 안전한 TeX 로 보존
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

// 목록 번호·글머리표를 텍스트로 남겨 stripHtml 시에도 구조가 유지되도록 한다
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

const components: Components = {
  p: ({ children }) => createElement("div", null, children),
  h1: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  h2: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  h3: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  h4: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  h5: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  h6: ({ children }) => createElement("div", null, createElement("strong", null, children)),
  ul: ({ children }) => createElement("div", null, children),
  ol: ({ children }) => createElement("div", null, children),
  li: ({ children }) => createElement("div", { style: { marginLeft: "1em" } }, children),
  td: ({ children }) => createElement("td", null, children, " "),
  th: ({ children }) => createElement("th", null, children, " "),
  img: ({ src, alt }) => createElement("img", { src, alt: alt ?? "" }),
};

// 수식 영역($...$, $$...$$) 바깥의 잔여 **...** 만 <strong>...</strong> 으로 변환한다
function fixResidualBoldOutsideMath(html: string): string {
  const parts = html.split(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // math 영역 보호
      return part.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}

// remark-math 가 놓친 인라인 수식($...$ / $$...$$)이 텍스트 노드에 남아있을 경우 내부 < > 를 이스케이프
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

/**
 * Markdown + LaTeX 텍스트를 MathJaxWrapper 호환 HTML + MathJax LaTeX 문자열로 변환한다.
 */
export function markdownToMathJaxHtml(md: string): string {
  const pre = preprocessMarkdownForMathJax(md);
  if (!pre) return "";
  let html = renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm, remarkMath, mathToText, markListItems],
        components,
      },
      pre
    )
  );
  // React 19 SSR 이 <img> 옆에 자동 삽입하는 preload 링크 제거
  html = html.replace(/<link\s+rel="preload"\s+as="image"[^>]*\/?>/gi, "");
  html = html.replaceAll("&#x27;", "'");
  html = fixResidualBoldOutsideMath(html);
  html = sanitizeResidualHtmlMath(html);
  // MathJax asciimath 구분자(`) 오작동 방지: <code>/<pre> 바깥의 잔여 백틱 이스케이프
  html = html.replace(/(<code\b[^>]*>[\s\S]*?<\/code>|<pre\b[^>]*>[\s\S]*?<\/pre>)|`/gi, (m, codeBlock) =>
    codeBlock ? codeBlock : "&#96;"
  );
  return html.trim();
}

/**
 * 한 줄 제목/단답용 경량 HTML 변환(바깥 <div> 래퍼 없이 인라인 HTML 반환).
 */
export function markdownInlineToMathJaxHtml(md: string): string {
  const block = markdownToMathJaxHtml(md);
  if (/^<div>[\s\S]*<\/div>$/.test(block) && !block.slice(5, -6).includes("<div>")) {
    return block.slice(5, -6);
  }
  return block;
}

// --- 실제 MathJax 엔진(@mathjax/src) 기반 MathJaxWrapper 검증기 ---

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

let activeErrors: MathJaxValidationError[] = [];

const validatorTex = new TeX({
  packages: ["base", "ams", "newcommand", "boldsymbol", "color", "cancel", "enclose"],
  inlineMath: [
    ["$", "$"],
    ["\\(", "\\)"],
  ],
  displayMath: [
    ["$$", "$$"],
    ["\\[", "\\]"],
  ],
  processEscapes: true,
  formatError: (jax: { math?: { math?: string }; formatError: (err: Error) => unknown }, err: Error) => {
    activeErrors.push({
      kind: "tex",
      message: err.message,
      snippet: String(jax.math?.math ?? "").slice(0, 160),
    });
    return jax.formatError(err);
  },
});

const validatorChtml = new CHTML();

/**
 * 변환된 HTML 이 브라우저의 MathJaxWrapper 에서 오류 없이 조판·렌더링되는지 비동기 검증한다.
 */
export async function validateMathJaxHtml(html: string): Promise<MathJaxValidationResult> {
  const errors: MathJaxValidationError[] = [];
  if (!html || !html.trim()) return { ok: true, mathCount: 0, errors };

  if (/!\[[^\]]*\]\(https?:\/\/[^)]+\)/.test(html)) {
    errors.push({
      kind: "markdown",
      message: "변환되지 않은 Markdown 이미지 문법이 남아 있습니다",
      snippet: html.match(/!\[[^\]]*\]\(https?:\/\/[^)]+\)/)?.[0]?.slice(0, 120) ?? "",
    });
  }
  if (/\\begin\{figure\}|\\end\{figure\}/.test(html)) {
    errors.push({
      kind: "markdown",
      message: "허용되지 않은 \\begin{figure} 환경이 남아 있습니다",
      snippet: "figure",
    });
  }
  if (/<link\s+rel="preload"/i.test(html)) {
    errors.push({
      kind: "html",
      message: 'SSR <link rel="preload"> 태그가 남아 있습니다',
      snippet: '<link rel="preload">',
    });
  }

  activeErrors = [];
  let mathCount = 0;
  try {
    const doc = mathjax.document(`<div>${html}</div>`, {
      InputJax: validatorTex,
      OutputJax: validatorChtml,
    });
    await mathjax.handleRetriesFor(() => {
      doc.findMath();
      doc.compile();
      doc.typeset();
      doc.updateDocument();
    });

    for (const item of doc.math) {
      mathCount++;
      const rootStr = item.root ? String(item.root) : "";
      if (rootStr.includes("merror")) {
        const already = activeErrors.some((e) => e.snippet === String(item.math ?? "").slice(0, 160));
        if (!already) {
          errors.push({
            kind: "merror",
            message: "MathJax merror 노드 생성됨",
            snippet: String(item.math ?? "").slice(0, 160),
          });
        }
      }
    }

    const renderedHtml = adaptor.innerHTML(adaptor.body(doc.document));
    const withoutMjx = renderedHtml
      .replace(/<mjx-container[\s\S]*?<\/mjx-container>/gi, "")
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "")
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, "")
      .replace(/<[^>]+>/g, " ");
    const strayDollar = withoutMjx.replace(/\\\$/g, "").match(/[^\\]\$|\$$|^\$/);
    if (strayDollar) {
      errors.push({
        kind: "delimiter",
        message: "닫히지 않았거나 짝이 맞지 않는 '$' 수식 구분자가 남아 있습니다",
        snippet: withoutMjx.slice(Math.max(0, (strayDollar.index ?? 0) - 30), (strayDollar.index ?? 0) + 50).trim(),
      });
    }

    doc.clear();
  } catch (err) {
    errors.push({
      kind: "tex",
      message: err instanceof Error ? err.message : String(err),
      snippet: html.slice(0, 160),
    });
  }

  errors.push(...activeErrors);
  return { ok: errors.length === 0, mathCount, errors };
}

/**
 * Markdown → HTML 변환 후 즉시 MathJax 렌더링 검증을 수행한다.
 * 오류가 1건이라도 있으면 예외를 던져 DB 반영을 차단한다.
 */
export async function convertAndValidateMathJaxHtml(
  md: string,
  label: string,
  inline = false
): Promise<{ html: string; mathCount: number }> {
  const html = inline ? markdownInlineToMathJaxHtml(md) : markdownToMathJaxHtml(md);
  const res = await validateMathJaxHtml(html);
  if (!res.ok) {
    const detail = res.errors.map((e) => `[${e.kind}] ${e.message} (${e.snippet})`).join("; ");
    throw new Error(`MathJaxWrapper 검증 실패 (${label}): ${detail}`);
  }
  return { html, mathCount: res.mathCount };
}
