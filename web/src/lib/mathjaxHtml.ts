import { mathjax } from "@mathjax/src/mjs/mathjax.js";
import { STATE } from "@mathjax/src/mjs/core/MathItem.js";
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
// 아래는 브라우저 MathJax 가 명령을 만나면 자동으로 불러오는(autoload) 패키지다. 빠지면 화면에서는 멀쩡한 수식을 오류로 잡는다.
import "@mathjax/src/mjs/input/tex/action/ActionConfiguration.js";
import "@mathjax/src/mjs/input/tex/amscd/AmsCdConfiguration.js";
import "@mathjax/src/mjs/input/tex/bbox/BboxConfiguration.js";
import "@mathjax/src/mjs/input/tex/braket/BraketConfiguration.js";
import "@mathjax/src/mjs/input/tex/bussproofs/BussproofsConfiguration.js";
import "@mathjax/src/mjs/input/tex/extpfeil/ExtpfeilConfiguration.js";
import "@mathjax/src/mjs/input/tex/html/HtmlConfiguration.js";
import "@mathjax/src/mjs/input/tex/mhchem/MhchemConfiguration.js";
import "@mathjax/src/mjs/input/tex/unicode/UnicodeConfiguration.js";
import "@mathjax/src/mjs/input/tex/verb/VerbConfiguration.js";
import {
  markdownInlineToMathJaxHtml,
  markdownToMathJaxHtml,
  type MathJaxHtmlOptions,
} from "./mathjaxHtmlConvert.ts";

export {
  BLOCK_IMAGE_WIDTH_PX,
  applyNonInlineImageWidths,
  encodeMarkdownImageUrls,
  markdownInlineToMathJaxHtml,
  markdownToMathJaxHtml,
  preprocessMarkdownForMathJax,
  replaceRawMarkdownImagesInHtml,
  sanitizeTexForMathJax,
  type ImageWidthRole,
  type MathJaxHtmlOptions,
} from "./mathjaxHtmlConvert.ts";

// Markdown + LaTeX → MathJaxWrapper 호환 HTML 변환 및 실제 MathJax 엔진 렌더링 오류 0건 검증 모듈.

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

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

let activeErrors: MathJaxValidationError[] = [];

const validatorTex = new TeX({
  packages: ["base", "ams", "newcommand", "boldsymbol", "color", "cancel", "enclose",
    "action", "amscd", "bbox", "braket", "bussproofs", "extpfeil", "html", "mhchem", "unicode", "verb"],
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

/** 조판 결과의 오류 노드에 남은 TeX 오류 설명 */
function texErrorOf(root: { walkTree?: (fn: (node: unknown) => void) => void } | null | undefined): string | null {
  let message: string | null = null;
  root?.walkTree?.((node) => {
    const n = node as { attributes?: { get?: (name: string) => unknown } };
    const found = n.attributes?.get?.("data-mjx-error");
    if (typeof found === "string") message ??= found;
  });
  return message;
}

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
    });
    // 오류는 compile 에서 모두 드러난다. typeset 은 글꼴 조각을 동적으로 불러오는데 Next 서버 번들에서는
    // 그 파일을 찾지 못해 \mathbb 같은 정상 수식까지 실패하므로, 빈 컨테이너로 바꿔 끼워 본문만 검사한다.
    for (const item of doc.math) {
      item.typesetRoot = adaptor.node("mjx-container");
      item.state(STATE.TYPESET);
    }
    doc.updateDocument();

    for (const item of doc.math) {
      mathCount++;
      const rootStr = item.root ? String(item.root) : "";
      if (rootStr.includes("merror")) {
        const already = activeErrors.some((e) => e.snippet === String(item.math ?? "").slice(0, 160));
        if (!already) {
          errors.push({
            kind: "merror",
            message: texErrorOf(item.root) ?? "MathJax merror 노드 생성됨",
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
  inline = false,
  opts: MathJaxHtmlOptions = {}
): Promise<{ html: string; mathCount: number }> {
  const html = inline ? markdownInlineToMathJaxHtml(md, opts) : markdownToMathJaxHtml(md, opts);
  const res = await validateMathJaxHtml(html);
  if (!res.ok) {
    const detail = res.errors.map((e) => `[${e.kind}] ${e.message} (${e.snippet})`).join("; ");
    throw new Error(`MathJaxWrapper 검증 실패 (${label}): ${detail}`);
  }
  return { html, mathCount: res.mathCount };
}
