import katex from "katex";

// §4·§7 수식: 스크립트에는 LaTeX 로 통일해 저장한다. 변환은 코드, 실패하면 원문 유지 + formula_unconverted.

// KaTeX 로 파싱되는지(렌더 오류 = null 아님)
export function checkLatex(latex: string): string | null {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: "ignore", output: "html" });
    return null;
  } catch (e) {
    return (e instanceof Error ? e.message : String(e)).slice(0, 200);
  }
}

// 괄호로 묶인 인자를 {} 로 바꾼다: ^(..) _(..) sqrt(..)
function bracesFor(s: string, marker: RegExp, open: string, close: string): string {
  let out = "";
  let i = 0;
  while (i < s.length) {
    const m = marker.exec(s.slice(i));
    if (!m || m.index === undefined) {
      out += s.slice(i);
      break;
    }
    const start = i + m.index + m[0].length;
    out += s.slice(i, i + m.index);
    let depth = 1;
    let j = start;
    while (j < s.length && depth > 0) {
      if (s[j] === "(") depth++;
      else if (s[j] === ")") depth--;
      if (depth > 0) j++;
    }
    out += open + s.slice(start, j) + close;
    i = j + 1;
  }
  return out;
}

const WORDS: [RegExp, string][] = [
  [/->/g, " \\to "], [/<=/g, " \\le "], [/>=/g, " \\ge "], [/!=/g, " \\ne "], [/\boo\b/g, "\\infty "], [/\bxx\b/g, " \\times "],
  [/\*/g, " \\cdot "], [/\b(pi|theta|alpha|beta|gamma|delta|lambda|sigma|omega)\b/g, "\\$1 "], [/\b(sin|cos|tan|log|ln)\b/g, "\\$1 "],
  [/\b(lim|sum|int|prod)_/g, "\\$1_"], [/\b(lim|sum|int|prod)\b(?!_)/g, "\\$1 "],
];

// backtick AsciiMath(일부) → LaTeX. 이미 LaTeX(\명령)이면 그대로.
export function asciiToLatex(src: string): string {
  let s = src.trim().replace(/^`|`$/g, "").replace(/^\$+|\$+$/g, "").trim();
  if (/\\[a-zA-Z]+/.test(s)) return s;
  s = bracesFor(s, /sqrt\s*\(/, "\\sqrt{", "}");
  s = bracesFor(s, /\^\(/, "^{", "}");
  s = bracesFor(s, /_\(/, "_{", "}");
  for (const [re, to] of WORDS) s = s.replace(re, to);
  // 단순 분수 a/b (숫자·글자 토큰)
  const unwrap = (t: string) => (t.startsWith("{") ? t.slice(1, -1) : t);
  s = s.replace(/((?:\\[a-z]+)?\{[^{}]*\}|[A-Za-z0-9]+)\s*\/\s*((?:\\[a-z]+)?\{[^{}]*\}|[A-Za-z0-9]+)/g, (_, a: string, b: string) => `\\frac{${unwrap(a)}}{${unwrap(b)}}`);
  return s.replace(/\s+/g, " ").trim();
}

export function toLatex(src: string): { latex: string; converted: boolean } {
  const latex = asciiToLatex(src);
  return checkLatex(latex) ? { latex: src, converted: false } : { latex, converted: true };
}

// 대사·내레이션 안의 $...$ 수식
export const inlineFormulas = (text: string | null | undefined): string[] => (text ? [...text.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]) : []);
