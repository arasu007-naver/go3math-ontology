import assert from "node:assert/strict";
import { test } from "node:test";
import { boardTextImage } from "./raster.ts";
import { EDITOR_FONTS, EDITOR_FONT_VALUES, DEFAULT_EDITOR_FONT, isEditorFont, buildFontFaceCss, serverFamilyOf, valueOfCss, cssFamilyOf, setHandwritingFamily } from "./editorFonts.ts";
import { BoardTextSchema, type BoardText } from "./boardText.ts";

const T: BoardText = { text: "가나다 abc 한글 글꼴", x: 10, y: 10, fontSize: 48, color: "#ffffff" };

test("EDITOR_FONTS: student-web 9종 + 나눔손글씨 펜", () => {
  assert.deepEqual(EDITOR_FONTS.slice(0, 9).map((f) => f.label), ["구글 폰트", "안동 이육사체", "학교 받아쓰기체", "교보 2019", "독립체", "조선궁서체", "칠판지우개", "강원교육모두체", "가평 한석봉체"]);
  assert.equal(EDITOR_FONTS[0].value, DEFAULT_EDITOR_FONT);
  assert.equal(EDITOR_FONTS[8].faces[0].url, "/fonts/GapyeongHanseokbong.woff2");
  assert.equal(EDITOR_FONTS[9].label, "나눔손글씨 펜");
  assert.equal(EDITOR_FONTS[9].faces.length, 0);
  assert.ok(isEditorFont("ChosunGs") && !isEditorFont("Comic Sans"));
  assert.equal(EDITOR_FONT_VALUES.length, 10);
  assert.match(buildFontFaceCss(), /font-family:"Dokrip"/);
});

test("나눔손글씨 펜: 브라우저 family 와 선택 값을 오간다", () => {
  setHandwritingFamily("'__Nanum_abc', cursive");
  assert.equal(cssFamilyOf("NanumPenScript"), "'__Nanum_abc', cursive");
  assert.equal(valueOfCss("'__Nanum_abc', cursive"), "NanumPenScript");
  assert.equal(valueOfCss('"Noto Sans KR", "Apple SD Gothic Neo", sans-serif'), DEFAULT_EDITOR_FONT);
  assert.equal(serverFamilyOf("NanumPenScript"), "NanumPenScript");
  assert.equal(serverFamilyOf(undefined), null);
});

test("BoardTextSchema: 글꼴은 목록 안의 값만", () => {
  assert.ok(BoardTextSchema.safeParse({ ...T, fontFamily: "ChosunGs" }).success);
  assert.ok(BoardTextSchema.safeParse(T).success);
  assert.ok(!BoardTextSchema.safeParse({ ...T, fontFamily: "Nope" }).success);
});

// macOS 의 sharp 는 CoreText 로 글꼴을 찾아 fontconfig 로 등록한 글꼴을 쓰지 못한다(배포·CI 는 Linux/fontconfig)
test("boardTextImage: 서버에 등록된 글꼴마다 기본 글꼴과 다른 그림(Noto 는 시스템 글꼴이라 제외)", { skip: process.platform === "darwin" && "macOS(CoreText)에서는 fontconfig 글꼴 등록이 적용되지 않음" }, async () => {
  const base = Buffer.from((await boardTextImage(T, 800)).png);
  for (const f of EDITOR_FONTS.slice(1, 9)) {
    const r = Buffer.from((await boardTextImage({ ...T, fontFamily: f.value }, 800)).png);
    assert.ok(!r.equals(base), `${f.label} 이(가) 기본 글꼴과 같은 그림입니다(서버에 글꼴이 등록되지 않음)`);
  }
  // 나눔손글씨 펜: 시스템 글꼴이 없는 환경에서는 기본 글꼴 대체가 이 글꼴이 될 수 있어 다른 등록 글꼴과 비교한다
  const nanum = Buffer.from((await boardTextImage({ ...T, fontFamily: "NanumPenScript" }, 800)).png);
  const chosun = Buffer.from((await boardTextImage({ ...T, fontFamily: "ChosunGs" }, 800)).png);
  assert.ok(!nanum.equals(chosun));
});

test("말풍선: fontFamily·color 가 toPlaced·placeEditBubble·bubbleSvg 로 이어지고, 없으면 기존 그대로", async () => {
  const { toPlaced, placeEditBubble } = await import("./editRaster.ts");
  const { bubbleSvg, FONT_FAMILY } = await import("./raster.ts");
  const b = { speaker: null, kind: "speech" as const, text: "안녕", rect: { x: 10, y: 10, w: 300, h: 100 } };
  const styled = placeEditBubble({ ...b, fontFamily: "Dokrip", color: "#e53935" });
  assert.equal(styled.fontFamily, "Dokrip");
  assert.equal(styled.color, "#e53935");
  const placed = toPlaced({ ...b, lines: ["안녕"], fontSize: 36, latex: [], fontFamily: "ChosunGs", color: "#112233" });
  assert.equal(placed.fontFamily, "ChosunGs");
  assert.equal(placed.fontSize, 36);
  const svg = await bubbleSvg(styled, 200);
  assert.match(svg, /font-family="Dokrip, /);
  assert.match(svg, /fill="#e53935"/);
  assert.match(svg, /stroke="#222222"/); // 테두리는 그대로
  const plain = await bubbleSvg(placeEditBubble(b), 200);
  assert.ok(plain.includes(`font-family="${FONT_FAMILY}"`) && plain.includes('fill="#111111"'));
  assert.ok(!("fontFamily" in placeEditBubble(b)) && !("color" in placeEditBubble(b)));
});
