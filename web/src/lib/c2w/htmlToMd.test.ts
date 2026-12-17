import { test } from "node:test";
import assert from "node:assert/strict";
import { conceptsToMd, htmlToLatexMd } from "./htmlToMd.ts";

test("empty", () => {
  assert.equal(htmlToLatexMd(""), "");
  assert.equal(htmlToLatexMd("  "), "");
});
test("paragraphs and images", () => {
  assert.equal(htmlToLatexMd("<p>가</p><p>나</p>"), "가\n\n나");
  assert.equal(htmlToLatexMd('<p>앞</p><img src="https://x/a.png" alt="그림"><p>뒤</p>'), "앞\n\n![그림](https://x/a.png)\n\n뒤");
});
test("math", () => {
  const a = htmlToLatexMd("<p>`x^2+1`</p>");
  assert.ok(a.includes("$x^2+1$") && !a.includes("`"));
  assert.ok(htmlToLatexMd("<p>`sqrt(2)`</p>").includes("$\\sqrt{2}$"));
  assert.equal(htmlToLatexMd("<p>\\(a+b\\)</p>"), "$a+b$");
  assert.equal(htmlToLatexMd("<p>$c$ 와 $$d$$</p>"), "$c$ 와 $$d$$");
});
test("entities, bold, list, table, script", () => {
  assert.equal(htmlToLatexMd("<p>a &lt; b &amp; c&nbsp;d</p>"), "a < b & c d");
  assert.equal(htmlToLatexMd("<p><b>정의</b> 내용</p>"), "**정의** 내용");
  assert.equal(htmlToLatexMd("<ul><li>a</li><li>b</li></ul>"), "- a\n- b");
  assert.equal(
    htmlToLatexMd("<table><tr><th>x</th><th>y</th></tr><tr><td>1</td><td>2</td></tr></table>"),
    "| x | y |\n| --- | --- |\n| 1 | 2 |",
  );
  assert.ok(!htmlToLatexMd("a<script>x</script>b").includes("x"));
});
test("conceptsToMd", () => {
  assert.equal(conceptsToMd([{ title: "A", html: "<p>가</p>" }, { title: "B", html: "" }]), "## A\n\n가\n\n## B");
  assert.equal(conceptsToMd([]), "");
});
