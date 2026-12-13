import { mathjax } from "@mathjax/src/mjs/mathjax.js";
import { TeX } from "@mathjax/src/mjs/input/tex.js";
import { SVG } from "@mathjax/src/mjs/output/svg.js";
import { liteAdaptor } from "@mathjax/src/mjs/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/mjs/handlers/html.js";
import "@mathjax/src/mjs/input/tex/base/BaseConfiguration.js";
import "@mathjax/src/mjs/input/tex/ams/AmsConfiguration.js";
import { MathJaxNewcmFont } from "@mathjax/mathjax-newcm-font/mjs/svg.js";

// §10 수식 → SVG. 이미지 합성(librsvg)은 HTML 을 그리지 못하므로 KaTeX(HTML) 대신 MathJax 의 경로 기반 SVG 를 쓴다.
// 수식 문법 검사는 그대로 KaTeX(latex.ts)가 한다. 글리프는 <path> 라 서버에 수학 글꼴이 없어도 된다.

// 글꼴의 일부 글리프 묶음(예: \mathbb)은 필요할 때 읽는다(Node ESM: js → mjs 경로)
mathjax.asyncLoad = (name: string) => import(name.replace(/\/js\//, "/mjs/"));

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document("", {
  InputJax: new TeX({ packages: ["base", "ams"], formatError: (_jax: unknown, err: Error) => { throw err; } }),
  OutputJax: new SVG({ fontCache: "none", fontData: MathJaxNewcmFont, linebreaks: { inline: false } }),
});

export type MathSvg = { svg: string; width: number; height: number; baseline: number }; // px. baseline = 아래로 내려가는 깊이

// fontPx 기준 크기로 수식 SVG 를 만든다(viewBox 단위 1000 = 1em). 실패하면 null(호출자가 원문 글자로 대신 그린다).
export async function mathToSvg(latex: string, fontPx: number, color = "#111111", display = false): Promise<MathSvg | null> {
  try {
    const node = await doc.convertPromise(latex, { display });
    const html = adaptor.outerHTML(node);
    const m = /<svg[^>]*viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"[^>]*>([\s\S]*)<\/svg>/.exec(html);
    if (!m) return null;
    const [, , vy, vw, vh, inner] = m;
    const k = fontPx / 1000;
    const width = Number(vw) * k;
    const height = Number(vh) * k;
    const baseline = (Number(vh) + Number(vy)) * k; // 기준선 아래 깊이
    // liteAdaptor 는 속성 값(data-latex 등)의 < > 를 이스케이프하지 않아 librsvg 파싱이 깨진다(예: "M < 1")
    const body = inner.replace(/="([^"]*)"/g, (_, v: string) => `="${v.replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`).replace(/currentColor/g, color);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(2)}" height="${height.toFixed(2)}" viewBox="${m[1]} ${vy} ${vw} ${vh}"><g fill="${color}" stroke="${color}" stroke-width="0">${body}</g></svg>`;
    return { svg, width, height, baseline };
  } catch {
    return null;
  } finally {
    doc.clear();
  }
}
