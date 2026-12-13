import { test } from "node:test";
import assert from "node:assert/strict";
import { buildManuscript } from "./manuscript.ts";

const cs = [{ title: "A", statement: "a내용\n둘째줄" }, { title: "B", statement: "b" }, { title: "C", statement: "" }];

test("steps 형식과 학생 교대, 빈 내용", () => {
  const t = buildManuscript("steps", cs).split("\n");
  assert.equal(t[0], "[템플릿] 순서");
  assert.ok(t.includes("1단계: A") && t.includes("3단계: C"));
  const i = t.indexOf("[진행]");
  assert.equal(t[i + 1], "서연: 1단계 'A'은(는) 무엇인가요?");
  assert.equal(t[i + 2], "선생님: a내용");
  assert.equal(t[i + 3], "둘째줄");
  assert.equal(t[i + 4], "민준: 2단계 'B'은(는) 무엇인가요?");
  assert.equal(t[i + 6], "서연: 3단계 'C'은(는) 무엇인가요?");
  assert.equal(t[i + 7], "선생님: (개념 내용 없음)");
});

test("list 형식", () => {
  const t = buildManuscript("list", cs).split("\n");
  assert.equal(t[0], "[템플릿] 열거");
  assert.deepEqual(t.slice(t.indexOf("[칠판 내용]") + 1, t.indexOf("[칠판 내용]") + 4), ["- A", "- B", "- C"]);
  assert.ok(t.includes("서연: 'A'은(는) 무엇인가요?"));
});
