import {
  markdownInlineToMathJaxHtml,
  markdownToMathJaxHtml,
  validateMathJaxHtml,
  type MathJaxHtmlOptions,
  type MathJaxValidationError,
  type MathJaxValidationResult,
} from "./mathjaxHtml.ts";

// 수학독본_통합본.md 전용 파서 + Markdown/LaTeX 전처리기 + MathJaxWrapper 0-오류 검증 래퍼.
// 기존 web/src/lib/mathjaxHtml.ts 의 export 와 동작은 변경하지 않고 재사용한다.

export type ParsedChapterMeta = {
  chapterNum: number;
  chapterTitle: string;
};

export type ParsedConceptSection = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  parentSectionTitle: string | null;
  bodyMd: string;
  startLine: number;
  endLine: number;
};

export type ParsedExampleItem = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  sourceTag: string;
  problemMd: string;
  solutionMd: string;
  solutionKind: "풀이" | "테크닉 및 풀이";
  startLine: number;
  endLine: number;
};

export type ParsedProblemItem = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  indexInChapter: number;
  title: string;
  containerTitle: string | null;
  sourceTag: string;
  problemMd: string;
  techniqueMd: string | null;
  solutionMd: string;
  startLine: number;
  endLine: number;
};

export type ParsedSuhakDokbon = {
  chapters: ParsedChapterMeta[];
  concepts: ParsedConceptSection[];
  examples: ParsedExampleItem[];
  problems: ParsedProblemItem[];
};

const BR_PLACEHOLDER = "SUHAKDOKBONBRPLACEHOLDER";
const DOUBLE_STAR_PLACEHOLDER = "SUHAKDOKBONDOUBLESTAR";

// 중괄호 균형을 맞춰 \cmd{...} 치환 (공백 허용, 중첩 중괄호 안전)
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

// Markdown 이미지 URL 안의 미인코딩 괄호 ( ) → %28 %29 로 변환하여 ReactMarkdown URL 잘림 방지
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
    // 괄호 균형을 추적하며 공백/줄바꿈 전까지의 닫는 ')' 찾기
    let depth = 1;
    let k = urlStart;
    let urlEnd = -1;
    while (k < md.length) {
      const ch = md[k];
      if (ch === "\n" || ch === "\r") break;
      if (ch === "(") {
        depth++;
      } else if (ch === ")") {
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

// raw <img ... src="..." ...> → Markdown ![](url)
function convertRawImgTags(md: string): string {
  return md.replace(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*\/?>/gi, (_m, src: string) => {
    const encoded = src.trim().replace(/\(/g, "%28").replace(/\)/g, "%29");
    return `![](${encoded})`;
  });
}

// 한 줄 안에서 $$...$$ 및 \$ 를 제외한 단일 '$' 개수 계산
function countSingleDollars(line: string): number {
  const withoutDisplay = line.replace(/\$\$[\s\S]*?\$\$/g, "");
  const withoutEscaped = withoutDisplay.replace(/\\\$/g, "");
  let count = 0;
  for (let i = 0; i < withoutEscaped.length; i++) {
    if (withoutEscaped[i] === "$") count++;
  }
  return count;
}

// 줄 시작의 여는 '$' 가 누락된 OCR 오류 라인 복구 (예: "a \geqq 2, b \geqq 2$ 일때...")
function repairOddDollarLines(md: string): string {
  const lines = md.split("\n");
  let inDisplay = false;
  let inFence = false;

  for (let idx = 0; idx < lines.length; idx++) {
    let line = lines[idx];
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (trimmed === "$$") {
      inDisplay = !inDisplay;
      continue;
    }

    // 한 줄에 '$$' 가 1번만 나오면 display 블록 열림/닫힘 토글
    const ddMatches = line.match(/\$\$/g);
    if (ddMatches && ddMatches.length % 2 === 1) {
      inDisplay = !inDisplay;
      continue;
    }
    if (inDisplay) continue;

    if (countSingleDollars(line) % 2 === 1) {
      // 선행 목록 번호/기호 유지 후 여는 '$' 삽입
      const m = /^(\s*(?:(?:\(\d+\)|\[\d+\]|\d+\.|[-*+])\s+)?)(.+)$/.exec(line);
      if (m) {
        const prefix = m[1];
        const rest = m[2];
        const firstDollar = rest.indexOf("$");
        if (firstDollar > 0 && !rest.startsWith("$")) {
          // 줄 앞부분에 닫는 '$' 만 있는 전형적 OCR 누락 패턴
          line = `${prefix}$${rest}`;
          lines[idx] = line;
        }
      }
    }
  }

  return lines.join("\n");
}

// OCR 로 본문에 누출된 # / ## 헤딩을 본문 텍스트로 강등
function demoteLeakedTopHeadings(md: string): string {
  return md
    .split("\n")
    .map((line) => {
      if (/^#{1,2}\s+/.test(line)) {
        return line.replace(/^#{1,2}\s+/, "");
      }
      return line;
    })
    .join("\n");
}

// 본문 밖으로 누출된 \begin{itemize} / \item / \begin{figure} 정리
function cleanLeakedLatexEnvs(md: string): string {
  let s = md;
  s = s.replace(/\[\^\d+\]\s*\\begin\{itemize\}/g, "");
  s = s.replace(/\\begin\{itemize\}/g, "");
  s = s.replace(/\\end\{itemize\}/g, "");
  s = s.replace(/^\s*\\item\[([^\]]+)\]\s*/gm, "$1 ");
  s = s.replace(/^\s*\\item\s+/gm, "- ");
  return s;
}

// MathJax v3 & v4 공통 호환 TeX 매크로 정규화
// (주의: \lcm{...} 은 수학독본 내 4건 모두 ㄴ자 나눗셈이므로 mathjaxHtml.ts 의 기존 치환을 그대로 사용한다)
export function normalizeSuhakDokbonMacros(md: string): string {
  let s = md;
  // \overparen{...} → \overset{\frown}{...}
  s = replaceUnaryMacro(s, "overparen", (arg) => `\\overset{\\frown}{${arg}}`);
  // \longdiv{...} → \overline{\smash{)}\,{...}} (MathJax v3/v4 base 패키지만으로 안전 조판)
  s = replaceUnaryMacro(s, "longdiv", (arg) => `\\overline{\\smash{)}\\,{${arg}}}`);
  // \xlongequal{...} → \overset{...}{=} (extpfeil 미로드 환경 호환)
  s = replaceUnaryMacro(s, "xlongequal", (arg) => `\\overset{${arg}}{=}`);
  // \Perp → \perp (뒤에 알파벳이 붙지 않은 경우만)
  s = s.replace(/\\Perp(?![a-zA-Z])/g, "\\perp");
  // OCR 오류: \binom{\hline ...} → \binom{...}
  s = s.replace(/\\binom\{\s*\\hline\s*/g, "\\binom{");
  return s;
}

// 수식 영역($...$, $$...$$) 내부의 직선 큰따옴표(")가 HTML 엔티티(&quot;)로 바뀌어
// MathJax TeX 정렬 문자(&) 오류(Misplaced &)를 유발하는 현상을 방지한다.
function sanitizeQuotesInMath(md: string): string {
  return md.replace(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$)/g, (m) => m.replace(/"/g, "''"));
}

// 수식 영역($...$, $$...$$) 내부의 짝이 맞지 않는 \left / \right 보정 (OCR 누락 방어)
function balanceLeftRightInTex(tex: string): string {
  let depth = 0;
  let out = "";
  let i = 0;
  while (i < tex.length) {
    if (tex.startsWith("\\left", i) && !/[a-zA-Z]/.test(tex[i + 5] ?? "")) {
      depth++;
      out += "\\left";
      i += 5;
      continue;
    }
    if (tex.startsWith("\\right", i) && !/[a-zA-Z]/.test(tex[i + 6] ?? "")) {
      if (depth > 0) {
        depth--;
        out += "\\right";
        i += 6;
      } else {
        // 짝 없는 \right 제거 (뒤에 '.' 이 오면 함께 제거, 그 외 구분자는 유지)
        i += 6;
        while (i < tex.length && tex[i] === " ") i++;
        if (tex[i] === ".") i++;
      }
      continue;
    }
    out += tex[i];
    i++;
  }
  while (depth > 0) {
    out += "\\right.";
    depth--;
  }
  return out;
}

function balanceLeftRightInMath(md: string): string {
  return md.replace(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$)/g, (m) => {
    const delim = m.startsWith("$$") ? "$$" : "$";
    const inner = m.slice(delim.length, -delim.length);
    return `${delim}${balanceLeftRightInTex(inner)}${delim}`;
  });
}

// OCR 오류: $$ display 블록 내부에 Markdown 이미지 줄이 끼어든 경우,
// 블록을 안전하게 닫고 이미지를 바깥으로 꺼낸 뒤 남은 수식이 있으면 다시 $$ 를 연다.
function extractImagesFromDisplayMath(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inDisplay = false;
  let dispBuf: string[] = [];

  const flushDisplay = () => {
    const body = dispBuf.join("\n").trim();
    if (body) {
      out.push("", "$$", body, "$$", "");
    }
    dispBuf = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    // "2. $$" 처럼 줄 끝에 display $$ 가 열리는 경우도 추적
    const opensInline = !inDisplay && trimmed !== "$$" && /\$\$$/.test(trimmed);

    if (!inDisplay && trimmed === "$$") {
      inDisplay = true;
      dispBuf = [];
      continue;
    }
    if (opensInline) {
      const prefix = lines[i].replace(/\$\$\s*$/, "").trimEnd();
      if (prefix) out.push(prefix);
      inDisplay = true;
      dispBuf = [];
      continue;
    }
    if (inDisplay && trimmed === "$$") {
      flushDisplay();
      inDisplay = false;
      continue;
    }
    if (inDisplay && /^!\[[^\]]*\]\(https?:\/\/[^)\s]+\)$/.test(trimmed)) {
      flushDisplay();
      out.push("", trimmed, "");
      continue;
    }
    if (inDisplay) {
      dispBuf.push(lines[i]);
    } else {
      out.push(lines[i]);
    }
  }
  if (inDisplay) {
    // 닫히지 않은 $$ 잔여분 안전 마감
    flushDisplay();
  }
  return out.join("\n");
}

// 인접한 두 인라인 수식($...$$...$)이 공백 없이 붙어 '$$' 로 오인되는 경우를 '$ $' 로 분리한다.
function separateAdjacentInlineMath(md: string): string {
  const lines = md.split("\n");
  let inDisplay = false;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === "$$") {
      inDisplay = !inDisplay;
      continue;
    }
    if (inDisplay) continue;
    // 줄 시작·끝이 $$ 가 아닌 일반 줄 중간에 '$$' 가 있고 앞뒤 모두 단일 '$' 가 있으면 인접 인라인 수식 충돌
    if (lines[i].includes("$$") && !trimmed.startsWith("$$") && !trimmed.endsWith("$$")) {
      const idx = lines[i].indexOf("$$");
      const before = lines[i].slice(0, idx);
      const after = lines[i].slice(idx + 2);
      if (before.includes("$") && after.includes("$")) {
        lines[i] = lines[i].replace(/(?<!\$)\$\$(?!\$)/g, "$ $");
      }
    }
  }
  return lines.join("\n");
}

// 수식 바깥의 리터럴 "(**)" 표기(예: "그림(**)")가 <strong> 태그로 오파싱되어 블록 경계를 깨는 현상 방지
function escapeLiteralDoubleStarParens(md: string): string {
  const parts = md.split(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$)/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : part.replace(/\(\*\*\)/g, `(${DOUBLE_STAR_PLACEHOLDER})`)))
    .join("");
}

/**
 * 수학독본_통합본.md 전용 전처리.
 * 이후 web/src/lib/mathjaxHtml.ts 의 markdownToMathJaxHtml 로 넘긴다.
 */
export function preprocessSuhakDokbonMarkdown(md: string): string {
  let s = (md ?? "").replace(/\r\n/g, "\n");
  // OCR 오류: 수학 교재 본문의 코드 펜스(```) 제거 (내부 이미지·수식이 <pre><code> 로 깨지는 현상 방지)
  s = s.replace(/^[ \t]*```[^\n]*$/gm, "");
  // OCR 오류: 4칸 이상 들여쓰기된 이미지 줄은 목록/코드블록 오파싱 방지를 위해 들여쓰기 제거
  s = s.replace(/^[ \t]{4,}(?=.*!\[)/gm, "");
  s = demoteLeakedTopHeadings(s);
  s = cleanLeakedLatexEnvs(s);
  s = convertRawImgTags(s);
  s = encodeMarkdownImageUrls(s);
  s = extractImagesFromDisplayMath(s);
  // OCR 오류: 줄 맨 앞의 이스케이프된 \$ 노이즈 제거 (예: "\$ $2 \sin x \cos x$")
  s = s.replace(/^[ \t]*\\\$\s*/gm, "");
  s = normalizeSuhakDokbonMacros(s);
  // raw <br> / <br/> 를 플레이스홀더로 치환해 ReactMarkdown 의 HTML 이스케이프를 우회
  s = s.replace(/<br\s*\/?>/gi, ` ${BR_PLACEHOLDER} `);
  // \( ... \) → $...$ (줄바꿈을 공백으로 접어 문단 분할 방지), \[ ... \] → $$...$$
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner: string) => {
    const flat = inner.replace(new RegExp(`\\s*${BR_PLACEHOLDER}\\s*`, "g"), " \\\\ ").replace(/\n+/g, " ").trim();
    return `$${flat}$`;
  });
  s = s.replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner: string) => `\n$$\n${inner.trim()}\n$$\n`);
  s = separateAdjacentInlineMath(s);
  s = repairOddDollarLines(s);
  s = sanitizeQuotesInMath(s);
  s = balanceLeftRightInMath(s);
  s = escapeLiteralDoubleStarParens(s);
  return s.trim();
}

export function suhakDokbonMdToMathJaxHtml(md: string, inline = false, opts: MathJaxHtmlOptions = {}): string {
  const pre = preprocessSuhakDokbonMarkdown(md);
  if (!pre) return "";
  let html = inline ? markdownInlineToMathJaxHtml(pre, opts) : markdownToMathJaxHtml(pre, opts);
  html = html.replaceAll(BR_PLACEHOLDER, "<br />");
  html = html.replaceAll(DOUBLE_STAR_PLACEHOLDER, "&#42;&#42;");
  // 최종 백틱 가드: <code>/<pre> 바깥의 잔여 백틱을 &#96; 로 이스케이프 (브라우저 AsciiMath 충돌 방지)
  html = html.replace(/(<code\b[^>]*>[\s\S]*?<\/code>|<pre\b[^>]*>[\s\S]*?<\/pre>)|`/gi, (m, codeBlock) =>
    codeBlock ? codeBlock : "&#96;"
  );
  return html.trim();
}

// 초대형 HTML(예: 198KB 단원 본문)은 liteAdaptor 단일 문서 파싱 한계를 피하기 위해
// 최상위 블록 경계(</div>\n) 기준으로 청크 분할하여 전량 순차 검증한다.
function splitHtmlIntoChunks(html: string, maxChunkLen = 30_000): string[] {
  if (html.length <= maxChunkLen) return [html];
  const parts = html.split(/(?<=<\/div>)\n/);
  const chunks: string[] = [];
  let cur = "";
  for (const part of parts) {
    if (cur.length + part.length + 1 > maxChunkLen && cur.length > 0) {
      chunks.push(cur);
      cur = part;
    } else {
      cur = cur ? `${cur}\n${part}` : part;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/**
 * 변환된 HTML 이 MathJaxWrapper(브라우저 MathJax v3 + 서버 @mathjax/src v4)에서
 * 오류 없이 렌더링되는지 검증한다.
 * 주의: mathjaxHtml.ts 의 validateMathJaxHtml 은 모듈 전역 activeErrors 를 쓰므로 반드시 순차 호출할 것.
 */
export async function validateSuhakDokbonHtml(html: string): Promise<MathJaxValidationResult> {
  const chunks = splitHtmlIntoChunks(html);
  let totalMath = 0;
  const allErrors: MathJaxValidationError[] = [];
  for (const chunk of chunks) {
    const res = await validateMathJaxHtml(chunk);
    totalMath += res.mathCount;
    allErrors.push(...res.errors);
  }

  if (html) {
    // 브라우저 RootLayout 의 asciimath 구분자(`) 충돌 방지 확인
    const withoutCode = html
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "")
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, "");
    const backtickIdx = withoutCode.indexOf("`");
    if (backtickIdx !== -1) {
      allErrors.push({
        kind: "delimiter",
        message: "<code>/<pre> 바깥에 이스케이프되지 않은 백틱(`)이 남아 있습니다 (AsciiMath 충돌 위험)",
        snippet: withoutCode.slice(Math.max(0, backtickIdx - 25), backtickIdx + 45).trim(),
      });
    }

    // raw Markdown 이미지 문법 잔존 여부 (괄호 포함 URL 잘림 등)
    const rawMdImg = html.match(/!\[[^\]]*\]\([^)]+/);
    if (rawMdImg && !allErrors.some((e) => e.kind === "markdown" && e.snippet.startsWith(rawMdImg[0].slice(0, 40)))) {
      allErrors.push({
        kind: "markdown",
        message: "변환되지 않은 Markdown 이미지 문법이 남아 있습니다",
        snippet: rawMdImg[0].slice(0, 120),
      });
    }
  }

  return {
    ok: allErrors.length === 0,
    mathCount: totalMath,
    errors: allErrors,
  };
}

export async function convertAndValidateSuhakDokbonHtml(
  md: string,
  label: string,
  inline = false,
  opts: MathJaxHtmlOptions = {}
): Promise<{ html: string; mathCount: number }> {
  const html = suhakDokbonMdToMathJaxHtml(md, inline, opts);
  const res = await validateSuhakDokbonHtml(html);
  if (!res.ok) {
    const detail = res.errors.map((e) => `[${e.kind}] ${e.message} (${e.snippet})`).join("; ");
    throw new Error(`MathJaxWrapper 검증 실패 (${label}): ${detail}`);
  }
  return { html, mathCount: res.mathCount };
}

// --- 수학독본_통합본.md 구조 파서 (#5 구조 가드 적용) ---

function detectSourceTag(title: string): string {
  if (title.startsWith("[보충 예제") || title.startsWith("[보충 문제")) return "이론수학대전";
  if (title.startsWith("[알파테크닉 I ")) return "알파테크닉 I";
  if (title.startsWith("[알파테크닉 II ") || title.startsWith("[알파테크닉 ")) return "알파테크닉 II";
  if (title.includes("증명수학") || /`?JMN-/.test(title)) return "증명수학";
  return "수학독본";
}

function trimTrailingRule(lines: string[]): string {
  let end = lines.length;
  while (end > 0 && (lines[end - 1].trim() === "" || lines[end - 1].trim() === "---")) {
    end--;
  }
  let start = 0;
  while (start < end && lines[start].trim() === "") {
    start++;
  }
  return lines.slice(start, end).join("\n").trim();
}

function splitH4Blocks(bodyLines: string[]): Array<{ heading: string; content: string }> {
  const blocks: Array<{ heading: string; lines: string[] }> = [];
  let cur: { heading: string; lines: string[] } | null = null;
  for (const line of bodyLines) {
    if (line.startsWith("#### ")) {
      if (cur) blocks.push(cur);
      cur = { heading: line.slice(5).trim(), lines: [] };
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  if (cur) blocks.push(cur);
  return blocks.map((b) => ({ heading: b.heading, content: trimTrailingRule(b.lines) }));
}

export function parseSuhakDokbonMarkdown(md: string): ParsedSuhakDokbon {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const chapters: ParsedChapterMeta[] = [];
  const concepts: ParsedConceptSection[] = [];
  const examples: ParsedExampleItem[] = [];
  const problems: ParsedProblemItem[] = [];

  let chapterNum = 0;
  let chapterTitle = "";
  let section: 0 | 1 | 2 | 3 = 0;
  let conceptIdx = 0;
  let exampleIdx = 0;
  let problemIdx = 0;
  let currentParentSection: string | null = null;
  let currentProblemContainer: string | null = null;

  type OpenItem = {
    section: 1 | 2 | 3;
    chapterNum: number;
    chapterTitle: string;
    title: string;
    parentSectionTitle: string | null;
    containerTitle: string | null;
    startLine: number;
    lines: string[];
  };
  let open: OpenItem | null = null;

  const flush = (endLine: number) => {
    if (!open) return;
    if (open.section === 1) {
      conceptIdx++;
      concepts.push({
        id: `SD-CH${String(open.chapterNum).padStart(2, "0")}-C${String(conceptIdx).padStart(3, "0")}`,
        chapterNum: open.chapterNum,
        chapterTitle: open.chapterTitle,
        indexInChapter: conceptIdx,
        title: open.title,
        parentSectionTitle: open.parentSectionTitle,
        bodyMd: trimTrailingRule(open.lines),
        startLine: open.startLine,
        endLine,
      });
    } else if (open.section === 2) {
      exampleIdx++;
      const blocks = splitH4Blocks(open.lines);
      const exBlock = blocks.find((b) => b.heading === "예제");
      const techSolBlock = blocks.find((b) => b.heading === "테크닉 및 풀이");
      const solBlock = blocks.find((b) => b.heading === "풀이");
      const solutionKind: "풀이" | "테크닉 및 풀이" = techSolBlock ? "테크닉 및 풀이" : "풀이";
      const solutionMd = techSolBlock?.content ?? solBlock?.content ?? "";
      examples.push({
        id: `SD-CH${String(open.chapterNum).padStart(2, "0")}-E${String(exampleIdx).padStart(3, "0")}`,
        chapterNum: open.chapterNum,
        chapterTitle: open.chapterTitle,
        indexInChapter: exampleIdx,
        title: open.title,
        sourceTag: detectSourceTag(open.title),
        problemMd: exBlock?.content ?? trimTrailingRule(open.lines),
        solutionMd,
        solutionKind,
        startLine: open.startLine,
        endLine,
      });
    } else if (open.section === 3) {
      problemIdx++;
      const blocks = splitH4Blocks(open.lines);
      const probBlock = blocks.find((b) => b.heading === "문제");
      const techBlock = blocks.find((b) => b.heading === "테크닉");
      const solBlock = blocks.find((b) => b.heading === "풀이");
      problems.push({
        id: `SD-CH${String(open.chapterNum).padStart(2, "0")}-P${String(problemIdx).padStart(3, "0")}`,
        chapterNum: open.chapterNum,
        chapterTitle: open.chapterTitle,
        indexInChapter: problemIdx,
        title: open.title,
        containerTitle: open.containerTitle,
        sourceTag: detectSourceTag(open.title),
        problemMd: probBlock?.content ?? trimTrailingRule(open.lines),
        techniqueMd: techBlock?.content ?? null,
        solutionMd: solBlock?.content ?? "",
        startLine: open.startLine,
        endLine,
      });
    }
    open = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];

    // 1. 엄격한 장 H1 매칭 (^# 제\d+장\.)
    const chMatch = /^# 제(\d+)장\.\s*(.+)$/.exec(line);
    if (chMatch) {
      flush(lineNo - 1);
      chapterNum = Number(chMatch[1]);
      chapterTitle = chMatch[2].trim();
      chapters.push({ chapterNum, chapterTitle });
      section = 0;
      conceptIdx = 0;
      exampleIdx = 0;
      problemIdx = 0;
      currentParentSection = null;
      currentProblemContainer = null;
      continue;
    }

    if (chapterNum === 0) continue;

    // 2. 엄격한 절 H2 매칭 (3개 고정 섹션만 인식; 누출된 ## 은 본문으로 유지)
    if (line === "## 1. 개념(설명)") {
      flush(lineNo - 1);
      section = 1;
      continue;
    }
    if (line === "## 2. 예제와 풀이") {
      flush(lineNo - 1);
      section = 2;
      continue;
    }
    if (line === "## 3. 문제와 풀이") {
      flush(lineNo - 1);
      section = 3;
      currentProblemContainer = null;
      continue;
    }

    // 3. 항목 H3 매칭
    if (section !== 0 && line.startsWith("### ")) {
      const h3Title = line.slice(4).trim();
      if (section === 3 && h3Title.startsWith("[보충 문제]")) {
        flush(lineNo - 1);
        currentProblemContainer = h3Title;
        continue;
      }
      flush(lineNo - 1);
      if (section === 1) {
        if (/^\d+\.\d+\s/.test(h3Title) || h3Title.startsWith("[보충 개념]") || h3Title.includes("Fundamentals")) {
          currentParentSection = h3Title;
        }
      }
      open = {
        section,
        chapterNum,
        chapterTitle,
        title: h3Title,
        parentSectionTitle: section === 1 ? currentParentSection : null,
        containerTitle: section === 3 ? currentProblemContainer : null,
        startLine: lineNo,
        lines: [],
      };
      continue;
    }

    if (open) {
      open.lines.push(line);
    }
  }

  flush(lines.length);
  return { chapters, concepts, examples, problems };
}
