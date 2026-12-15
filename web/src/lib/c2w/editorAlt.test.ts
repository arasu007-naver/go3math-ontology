import { test } from "node:test";
import assert from "node:assert/strict";
import { altFromCanvas } from "./editorAlt.ts";

test("altFromCanvas: 글상자·수식 그림의 원래 글을 위에서 아래로 잇는다, 없으면 '그림'", () => {
  const json = { objects: [
    { type: "image", top: 300, data: { text: "근의 공식 $x=\\frac{-b}{2a}$" } },
    { type: "textbox", top: 100, text: "1단계:\n  키워드" },
    { type: "path", top: 50 },
    { type: "textbox", top: 400, text: "   " },
  ] };
  assert.equal(altFromCanvas(json, "판서"), "판서: 1단계: 키워드 / 근의 공식 x=\\frac{-b}{2a}");
  assert.equal(altFromCanvas({ objects: [{ type: "path" }] }, "노트"), "노트: 그림");
  assert.equal(altFromCanvas(null, "노트"), "노트: 그림");
});
