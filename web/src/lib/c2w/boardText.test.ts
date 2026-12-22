import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { BoardTextsSchema, boardTextLines, boardTextRows, scaleBoardText, type BoardText } from "./boardText.ts";
import { boardTextImage } from "./raster.ts";

const t = (o: Partial<BoardText> = {}): BoardText => ({ text: "가나다", x: 100, y: 50, fontSize: 40, color: "#f4f1e8", ...o });

test("boardTextRows: 앞 공백은 들여쓰기, 감긴 줄도 같은 들여쓰기, 줄바꿈·빈 줄 유지", () => {
  assert.deepEqual(boardTextRows(t({ text: "가\n  나\n\n다" }), 800), [{ text: "가", indent: 0 }, { text: "나", indent: 24 }, { text: "", indent: 0 }, { text: "다", indent: 0 }]);
  const wrapped = boardTextRows(t({ text: "  가나다 라마바 사아자", w: 200 }), 800);
  assert.ok(wrapped.length > 1);
  assert.ok(wrapped.every((r) => r.indent === 24));
});

test("scaleBoardText: 모서리는 글자 크기(한도 안), 좌우 변은 글 폭, 배율 1 은 그대로", () => {
  assert.deepEqual(scaleBoardText(t(), 2, 2, 120), t({ fontSize: 80 }));
  assert.deepEqual(scaleBoardText(t({ w: 100 }), 2, 2, 120), t({ fontSize: 80, w: 200 }));
  assert.deepEqual(scaleBoardText(t(), 1.5, 1, 200), t({ w: 300 }));
  assert.equal(scaleBoardText(t(), 100, 100, 120).fontSize, 300);
  assert.deepEqual(scaleBoardText(t(), 1, 1, 120), t());
});

test("boardTextLines: 위에서 아래로 모은다", () => {
  assert.deepEqual(boardTextLines([t({ text: "둘\n\n  셋", y: 90 }), t({ text: "하나", y: 10 })]), ["하나", "둘", "셋"]);
});

test("BoardTextsSchema: 색·크기·빈 글·개수 한도", () => {
  assert.ok(BoardTextsSchema.safeParse([t()]).success);
  assert.ok(BoardTextsSchema.safeParse([]).success);
  for (const bad of [t({ color: 'red"/>' }), t({ fontSize: 1 }), t({ text: " " })]) assert.ok(!BoardTextsSchema.safeParse([bad]).success);
  assert.ok(!BoardTextsSchema.safeParse(Array(61).fill(t())).success);
});

test("boardTextImage: 고른 색으로 그리고 크기에 비례, 높은 수식은 위로 잘리지 않는다", async () => {
  const a = await boardTextImage(t({ color: "#ff0000" }), 800);
  const { data } = await sharp(a.png).raw().toBuffer({ resolveWithObject: true });
  let red = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i] > 200 && data[i + 1] < 40 && data[i + 3] > 200) red++;
  assert.ok(red > 50);
  const b = await boardTextImage(t({ fontSize: 80 }), 800);
  assert.ok(Math.abs(b.w / a.w - 2) < 0.15 && Math.abs(b.h / a.h - 2) < 0.1);
  const frac = await boardTextImage(t({ fontSize: 72.4 }), 800); // 소수 크기에서도 폭을 바르게 잰다
  assert.ok(Math.abs(frac.w / a.w - 1.81) < 0.15, `폭 ${frac.w}`);
  const two = await boardTextImage(t({ text: "$\\dfrac{a}{b}$\n나" }), 800);
  assert.ok(two.h > 2 * 40 * 1.35 + 10); // 높은 줄 다음은 벌어진다
  const f = await boardTextImage(t({ text: "$\\dfrac{\\dfrac{a}{b}}{\\dfrac{c}{d}}$" }), 800);
  assert.ok(f.y < 50 && f.h > a.h);
  const { data: px, info } = await sharp(f.png).raw().toBuffer({ resolveWithObject: true });
  for (const y of [0, info.height - 1]) for (let x = 0; x < info.width; x++) assert.ok(px[(y * info.width + x) * 4 + 3] < 128, "가장자리에 글자가 닿음");
});
