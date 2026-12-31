import test from "node:test";
import assert from "node:assert/strict";
import { repairMathEscapes } from "./mathRepair.ts";

// 백슬래시 이스케이프가 풀린 상태: "\times" 는 탭 + imes, "\rightarrow" 는 CR + ightarrow, "\neq" 는 LF + eq
test("탭·CR·LF 로 풀린 명령을 되돌리고 개수를 센다", () => {
  const r = repairMathEscapes("1. $270 = 192 \times 1 + 78 \rightarrow \\gcd(192, 78)$ ($B \neq 0$)");
  assert.equal(r.text, "1. $270 = 192 \\times 1 + 78 \\rightarrow \\gcd(192, 78)$ ($B \\neq 0$)");
  assert.deepEqual(r.commands, ["\\times", "\\rightarrow", "\\neq"]);
});

test("\\b \\f \\v \\a 로 풀린 명령을 블록 수식에서도 되돌린다", () => {
  const r = repairMathEscapes("$$\n\frac{1}{2} + \beta + \vec{a} + \x07lpha\n$$");
  assert.equal(r.text, "$$\n\\frac{1}{2} + \\beta + \\vec{a} + \\alpha\n$$");
});

test("Windows 줄바꿈으로 저장된 \\neq 도 되돌린다", () => {
  assert.equal(repairMathEscapes("$B \r\neq 0$\r\n끝").text, "$B \\neq 0$\r\n끝");
});

test("편집기가 CR 을 LF 로 바꾼 \\rightarrow 도 되돌린다", () => {
  assert.equal(repairMathEscapes("$a \nightarrow b$").text, "$a \\rightarrow b$");
});

test("u 로 시작하는 정상 줄은 \\nu 로 바꾸지 않는다", () => {
  const s = "$$\n\\begin{aligned}\nu & \\geqq 0\n\\end{aligned}\n$$";
  assert.deepEqual(repairMathEscapes(s), { text: s, commands: [] });
});

test("정상 수식, 수식 밖, 코드 블록은 건드리지 않는다", () => {
  for (const s of [
    "$a \\times b \\neq c$",
    "$$\n\tx + 1\n$$",
    "표\times 와 \neq 는 본문",
    "가격 $5\n\n\times 다음 문단 $",
    "```\n$a \times b$\n```",
  ]) assert.deepEqual(repairMathEscapes(s), { text: s, commands: [] });
});

test("코드 블록 뒤의 수식은 고친다", () => {
  const code = "```\n$a \times b$\n```\n";
  assert.equal(repairMathEscapes(code + "$a \times b$").text, code + "$a \\times b$");
});
