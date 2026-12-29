import test from "node:test";
import assert from "node:assert/strict";
import {
  buildConceptExamplesPrompt,
  filterConceptsByOwner,
  importedTextToHtml,
  parseImportedExamplesJson,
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
  assert.equal(
    buildConceptExamplesPrompt(12, "이차방정식의 근의 공식"),
    "개념 #12 이차방정식의 근의 공식에 알맞은 문제를 찾아서 {conceptId: 12, examples:[{문제: ..., 풀이: ...}, {},..]}의 파일명은 12.json file로 작성하시오."
  );
  assert.ok(buildConceptExamplesPrompt(5, "  $x^2$의 뜻 ").includes("$x^2$의 뜻에 알맞은"));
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
