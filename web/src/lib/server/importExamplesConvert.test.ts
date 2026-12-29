import test from "node:test";
import assert from "node:assert/strict";
import {
  convertImportedExamplesToMathJaxHtml,
  convertImportedMarkdownToMathJaxHtml,
  normalizeLatexDelimitersForMarkdown,
} from "./importExamplesConvert.ts";
import { validateMathJaxHtml } from "../mathjaxHtml.ts";

test("normalizeLatexDelimitersForMarkdown converts \\(...\\) and \\[...\\] while skipping code spans", () => {
  const src = "조건 \\(a<b\\)와 `\\(code\\)`에서\n\\[x^2 < 4\\]";
  const out = normalizeLatexDelimitersForMarkdown(src);
  assert.ok(out.includes("$a<b$"), out);
  assert.ok(out.includes("`\\(code\\)`"), out);
  assert.ok(out.includes("$$\nx^2 < 4\n$$"), out);
});

test("convertImportedMarkdownToMathJaxHtml converts LaTeX Markdown (<, >, \\(...\\), \\[...\\], lists, bold, images) with zero MathJax errors", async () => {
  const problemMd = `**문제.** 실수 $a, b$가 $0 < a < b$이고 \\(a<b\\)일 때, 다음 부등식을 만족시키는 $x$의 범위를 구하시오.
\\[
\\begin{aligned}
x^2 - (a+b)x + ab &< 0 \\\\
(x-a)(x-b) &< 0
\\end{aligned}
\\]
![](https://example.com/problem.png)`;

  const solutionMd = `주어진 부등식을 인수분해하면
$(x-a)(x-b)<0$이다.
$a<b$이므로 구하는 해는 $a < x < b$이다.
![](https://example.com/sol.png)`;

  const problemHtml = convertImportedMarkdownToMathJaxHtml(problemMd, { imageRole: "body" });
  const solutionHtml = convertImportedMarkdownToMathJaxHtml(solutionMd, { imageRole: "solution" });

  // Raw '<' inside math must be converted to \lt so HTML parser doesn't eat '<b' as <b>
  assert.ok(problemHtml.includes("\\lt "), problemHtml);
  assert.ok(!problemHtml.includes("<b"), problemHtml);
  assert.ok(problemHtml.includes("<strong>문제.</strong>"), problemHtml);
  assert.match(problemHtml, /<img src="https:\/\/example\.com\/problem\.png"[^>]*style="width:960px;/);

  assert.ok(solutionHtml.includes("\\lt "), solutionHtml);
  assert.ok(solutionHtml.includes("<br/>") || solutionHtml.includes("<br />"), solutionHtml);
  assert.match(solutionHtml, /<img src="https:\/\/example\.com\/sol\.png"[^>]*style="width:420px;/);

  const pCheck = await validateMathJaxHtml(problemHtml);
  const sCheck = await validateMathJaxHtml(solutionHtml);
  assert.equal(pCheck.ok, true, JSON.stringify(pCheck.errors));
  assert.equal(sCheck.ok, true, JSON.stringify(sCheck.errors));
});

test("convertImportedExamplesToMathJaxHtml converts batch and reports malformed TeX as warnings", async () => {
  const { problems, warnings } = await convertImportedExamplesToMathJaxHtml(
    [
      {
        problem: "다항식 $P(x)$에서 $a<b$이고 $c>0$이다.",
        solution: "따라서 $a+c < b+c$이다.",
        answer: "$a+c < b+c$",
        hint: "",
        label: "가져온 예제",
      },
      {
        problem: "잘못된 매크로 $\\noSuchMacro{1}$ 테스트",
        solution: "",
        answer: "",
        hint: "",
        label: "가져온 예제",
      },
    ],
    "63.json"
  );

  assert.equal(problems.length, 2);
  assert.equal(problems[0].id, -1);
  assert.ok(problems[0].problemHtml.includes("\\lt "));
  assert.ok(problems[0].problemHtml.includes("\\gt "));
  assert.ok(problems[0].solutionHtml.includes("\\lt "));
  assert.ok(problems[0].answerHtml.includes("\\lt "));

  assert.equal(warnings.filter((w) => w.index === 1).length, 0);
  assert.ok(warnings.some((w) => w.index === 2 && w.field === "problem"));
});
