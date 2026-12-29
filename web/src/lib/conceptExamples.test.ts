import test from "node:test";
import assert from "node:assert/strict";
import {
  buildConceptExamplesPrompt,
  filterConceptsByOwner,
  importedTextToHtml,
  parseImportedExamplesJson,
  toPlainConceptText,
  togglePicked,
} from "./conceptExamples.ts";

const cs = [{ exampleCount: 0 }, { exampleCount: 2 }];

test("filterConceptsByOwner", () => {
  assert.equal(filterConceptsByOwner(cs, "all").length, 2);
  assert.deepEqual(filterConceptsByOwner(cs, "with"), [{ exampleCount: 2 }]);
  assert.deepEqual(filterConceptsByOwner(cs, "without"), [{ exampleCount: 0 }]);
});

test("togglePicked: 추가·중복 방지·빼기는 개념별", () => {
  const p = { id: 1 };
  let m = togglePicked<{ id: number }>({}, 10, p, "add");
  m = togglePicked(m, 10, p, "add");
  assert.equal(m[10].length, 1);
  assert.equal((m[11] ?? []).length, 0);
  m = togglePicked(m, 10, p, "remove");
  assert.equal(m[10].length, 0);
});

test("buildConceptExamplesPrompt", () => {
  const out = buildConceptExamplesPrompt({
    conceptId: 63,
    subjectName: "수학Ⅰ",
    chapterName: "지수함수",
    title: "<b>지수법칙</b>",
    statementHtml: '<p>$a^m a^n = a^{m+n}$</p><img src="x.png">',
  });
  assert.equal(
    out,
    [
      "아래 개념에 알맞은 예제 문제를 첨부된 소스(md 파일)에서 찾아 JSON으로 작성하시오.",
      "",
      "- 개념 ID: 63",
      "- 단원: 수학Ⅰ>지수함수",
      "- 개념 제목: 지수법칙",
      "- 개념 내용: $a^m a^n = a^{m+n}$",
      "",
      "[추출 조건]",
      "1. 반드시 첨부된 소스에 있는 문제만 원문 그대로 추출하고, 없는 문제를 새로 만들지 마시오.",
      "2. 위 개념의 핵심 원리/공식을 직접 연습할 수 있는 문제만 선별하시오.",
      "3. 결과는 파일명 63.json 형식의 유효한 JSON으로만 출력하시오:",
      '{"conceptId": 63, "examples": [{"문제": "...", "풀이": "...", "정답": "..."}]}',
    ].join("\n")
  );
  const long = buildConceptExamplesPrompt({
    conceptId: 1, subjectName: "a", chapterName: "b", title: "t",
    statementHtml: "<p>" + "가".repeat(700) + "</p>",
  });
  assert.ok(long.includes("- 개념 내용: " + "가".repeat(600) + "\n"));
  const dirty = buildConceptExamplesPrompt({
    conceptId: 2, subjectName: "a", chapterName: "b", title: "t",
    statementHtml: '<div>x&nbsp;y</div><IMG src="a"/>![그림](a.png)<br>z',
  });
  assert.ok(!/<[a-zA-Z/]|!\[/.test(dirty));
});

test("toPlainConceptText", () => {
  assert.equal(toPlainConceptText("<div>A&nbsp;&lt;B</div><br/>C"), "A <B C");
  assert.equal(toPlainConceptText(null), "");
  assert.equal(toPlainConceptText(undefined), "");
  assert.equal(toPlainConceptText("<style>a{}</style>x <script>1</script>y"), "x y");
});

test("importedTextToHtml escapes plain text/LaTeX safely and preserves HTML", () => {
  assert.equal(
    importedTextToHtml("부등식 $a<b$에서\n값을 구하시오."),
    "부등식 $a&lt;b$에서<br />값을 구하시오."
  );
  assert.equal(
    importedTextToHtml("<div><p>이미 HTML</p></div>"),
    "<div><p>이미 HTML</p></div>"
  );
});

test("parseImportedExamplesJson parses {conceptId, examples}, skips empty items, and handles code fences", () => {
  const raw = '```json\n{"conceptId": 63, "examples": [{"문제": "$x+1=2$를 풀어라.", "풀이": "$x=1$"}, {}, {"문제": "두 번째 문제", "풀이": "두 번째 풀이", "정답": "3"}]}\n```';
  const res = parseImportedExamplesJson(raw, "63.json");
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.data.conceptId, 63);
  assert.equal(res.data.fileName, "63.json");
  assert.equal(res.data.problems.length, 2);
  assert.equal(res.data.problems[0].id, -1);
  assert.equal(res.data.problems[0].externalId, "IMPORT-#1");
  assert.equal(res.data.problems[0].problemHtml, "$x+1=2$를 풀어라.");
  assert.equal(res.data.problems[0].solutionHtml, "$x=1$");
  assert.equal(res.data.problems[1].id, -2);
  assert.equal(res.data.problems[1].answerHtml, "3");
});

test("parseImportedExamplesJson rejects invalid JSON, missing conceptId, or empty examples", () => {
  assert.equal(parseImportedExamplesJson("not json").ok, false);
  assert.equal(parseImportedExamplesJson('{"examples":[]}').ok, false);
  assert.equal(parseImportedExamplesJson('{"conceptId": 0, "examples":[{"문제":"a"}]}').ok, false);
  assert.equal(parseImportedExamplesJson('{"conceptId": 63, "examples":[{}]}').ok, false);
});
