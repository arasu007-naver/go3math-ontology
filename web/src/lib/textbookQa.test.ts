import test from "node:test";
import assert from "node:assert/strict";
import { checkPlan, parseTextbookQa, qaHtml, type QaItem, type TextbookConcept } from "./textbookQa.ts";
import { stripHtml } from "./server/legacyDb.ts";

const md = `# 제목
> 안내문

---

## 01 첫 절

### Q1. 첫째 질문은?
답 하나.

> **[그림] 설명**
>
> ![그림](https://s3.qoolla.com/a.png)

---

## 02 둘째 절

### Q. 둘째 질문은?
\`[교과서 미수록 / 참고]\` 답 둘.

**Q. $x$란 무엇일까?**
* **A.** 답 셋. (교과서 p. 1)
  $$x = 1$$
`;

test("세 가지 질문 형식을 순번·절과 함께 나눈다", () => {
  const r = parseTextbookQa(md, "대수");
  assert.deepEqual(r.map((q) => [q.book, q.seq, q.section, q.question]), [
    ["대수", 1, "01 첫 절", "첫째 질문은?"],
    ["대수", 2, "02 둘째 절", "둘째 질문은?"],
    ["대수", 3, "02 둘째 절", "$x$란 무엇일까?"],
  ]);
  assert.match(r[0].answer, /a\.png\)$/); // 뒤의 구분선(---)은 빠진다
  assert.deepEqual(r.map((q) => q.offTextbook), [false, true, false]);
  assert.equal(r[2].answer, "답 셋. (교과서 p. 1)\n$$x = 1$$");
});

const html = (answer: string) => qaHtml([{ question: "질문?", answer }]);

test("굵은 글씨 뒤에 한글이 붙어도 ** 가 남지 않는다", () => {
  const h = html("**기준(한 문자)**을 정한다. **밑**, **$n$제곱근**이라고 한다.");
  assert.ok(!h.includes("**"), h);
  assert.match(h, /<strong>기준\(한 문자\)<\/strong>을/);
  assert.match(h, /<strong>\$n\$제곱근<\/strong>이라고/);
});

test("수식 안의 < > 는 \\lt \\gt 로 바뀌고 나머지는 그대로 남는다", () => {
  const src = "값 $a<b \\; \\& \\; f'(x)_1 * g_2 * |x|$ 이다.\n$$\\begin{cases} 1 & x<0 \\\\ 2 & x>0 \\end{cases}$$";
  const h = html(src);
  assert.ok(!/&[lg]t;/.test(h), h);
  const t = stripHtml(h);
  assert.ok(t.includes("$a\\lt b \\; \\& \\; f'(x)_1 * g_2 * |x|$"), t);
  assert.ok(t.includes("$$\\begin{cases} 1 & x\\lt 0 \\\\ 2 & x\\gt 0 \\end{cases}$$"), t);
});

test("태그를 걷어낸 글에도 목록 번호와 표 칸이 남는다", () => {
  const t = stripHtml(html("1. 하나\n2. 둘\n   - 셋\n\n| 가 | 나 |\n| :--- | :---: |\n| 1 | 2 |"));
  assert.match(t, /^1\. 하나$/m);
  assert.match(t, /^2\. 둘$/m);
  assert.match(t, /^• 셋$/m);
  assert.match(t, /^가 나$/m);
  assert.match(t, /^1 2$/m);
});

test("그림은 주소를 유지하고 질문은 제목으로 들어간다", () => {
  const h = html("답\n\n> **[그림] 이름**\n>\n> ![$x$ 그림](https://s3.qoolla.com/%EB%8C%80/q1.png)");
  assert.match(h, /<img src="https:\/\/s3\.qoolla\.com\/%EB%8C%80\/q1\.png"/);
  assert.match(h, /^<div><strong>질문\?<\/strong><\/div>/);
});

const item = (seq: number): QaItem => ({ book: "대수", seq, section: "s", question: "q", answer: "a", offTextbook: false });
const concept = (p: Partial<TextbookConcept>): TextbookConcept => ({
  key: "k", conceptId: 1, sourceId: null, unit: "L4-HALG-01", conceptType: "TERM", title: "t", note: "", qa: ["대수:1"], ...p,
});

test("checkPlan: 바르면 빈 배열", () => {
  assert.deepEqual(checkPlan([item(1), item(2)], [concept({}), concept({ key: "n", conceptId: null, sourceId: -200001, qa: ["대수:2"] })]), []);
});

test("checkPlan: 누락·중복·모르는 문답·겹친 번호를 잡는다", () => {
  const qa = [item(1), item(2)];
  assert.match(checkPlan(qa, [concept({})]).join(), /누락.*대수:2/);
  assert.match(checkPlan(qa, [concept({ qa: ["대수:1", "대수:2", "대수:1"] })]).join(), /중복.*대수:1/);
  assert.match(checkPlan(qa, [concept({ qa: ["대수:1", "대수:2", "대수:9"] })]).join(), /모르는.*대수:9/);
  assert.match(checkPlan(qa, [concept({}), concept({ key: "b", qa: ["대수:2"] })]).join(), /conceptId.*1/);
  assert.match(checkPlan(qa, [concept({ conceptId: null, sourceId: -5, qa: ["대수:1", "대수:2"] })]).join(), /sourceId/);
  assert.match(checkPlan(qa, [concept({ sourceId: -200001, qa: ["대수:1", "대수:2"] })]).join(), /하나만/);
});
