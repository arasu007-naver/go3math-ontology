import test from "node:test";
import assert from "node:assert/strict";
import {
  convertAndValidateMathJaxHtml,
  markdownInlineToMathJaxHtml,
  validateMathJaxHtml,
} from "./mathjaxHtml.ts";

test("수식 안의 < > 와 \\lcm 매크로가 MathJax 호환 HTML 로 안전하게 변환·검증된다", async () => {
  const md = `**최소공배수**는 $a < b$ 이고 $c > 0$ 일 때:

$$
\\begin{aligned}
& 2 \\lcm{4 \\quad 6 \\quad 20} \\\\
& 2 \\lcm{2 \\quad 3 \\quad 10} \\\\
& \\hline 1 \\quad 3 \\quad 5
\\end{aligned}
$$`;
  const { html, mathCount } = await convertAndValidateMathJaxHtml(md, "test-lcm");
  assert.ok(mathCount >= 3, `expected >=3 math items, got ${mathCount}`);
  assert.ok(!html.includes("\\lcm"), html);
  assert.ok(html.includes("\\lt "), html);
  assert.ok(html.includes("\\gt "), html);
  assert.ok(html.includes("<strong>최소공배수</strong>"), html);
});

test("4칸 들여쓰기 이미지와 줄 중간 $$ 블록이 깨지지 않고 MathJax 로 검증된다", async () => {
  const md = `    (2) ![](https://example.com/img2.jpg)
    예 $$
\\begin{aligned}
a < b
\\end{aligned}
$$`;
  const { html, mathCount } = await convertAndValidateMathJaxHtml(md, "test-indent");
  assert.equal(mathCount, 1);
  assert.match(html, /<img src="https:\/\/example\.com\/img2\.jpg"/);
  assert.ok(!html.includes("<pre>"), html);
});

test("Mathpix \\begin{figure} 와 Markdown 이미지가 깔끔한 <img> 로 변환되고 preload 링크가 남지 않는다", async () => {
  const md = `\\begin{figure}
![](https://example.com/img1.jpg)
\\end{figure}`;
  const { html } = await convertAndValidateMathJaxHtml(md, "test-figure");
  assert.match(html, /<img src="https:\/\/example\.com\/img1\.jpg"/);
  assert.ok(!html.includes("figure"), html);
  assert.ok(!html.includes("preload"), html);
});

test("닫히지 않은 $ 구분자나 잘못된 TeX 매크로는 검증기가 차단한다", async () => {
  const badTex = await validateMathJaxHtml("<div>$\\unknowncmd{1}$</div>");
  assert.equal(badTex.ok, false);
  const badDelim = await validateMathJaxHtml("<div>$x + 1 = 2 인 경우</div>");
  assert.equal(badDelim.ok, false);
});

test("인라인 변환은 단일 줄에 불필요한 <div> 를 감싸지 않는다", async () => {
  const h = markdownInlineToMathJaxHtml("$x = 3$");
  assert.equal(h, "$x = 3$");
  assert.equal((await validateMathJaxHtml(h)).ok, true);
});
