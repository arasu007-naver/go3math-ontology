import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIP_ITEMS, type ClipItem } from "./ClipboardButtons.tsx";

const EXPECTED_CLIP_ITEMS: ClipItem[] = [
  { label: "style holder div", value: '<div style="">' },
  {
    label: "중앙정렬 DIV",
    value:
      '<div style="display:flex;align-items: center;justify-content: center;">',
  },
  {
    label: "2열 indent DIV",
    value: '<div style="padding-left: 90px;text-indent: -90px;">',
  },
  {
    label: "Height DIV",
    value: '<div style="height: 18px"></div>',
  },
  {
    label: "주변선 DIV",
    value:
      '<div style="border: 2px solid #808080; border-radius: 5px;padding:6px;width:100%;">',
  },
  { label: "</div>", value: "</div>" },
  {
    label: "네모 빈칸 span",
    value:
      '<span style="display: inline-block; border: 1px solid #9ca3af; border-radius: 6px; padding: 4px 8px; background-color: #f3f4f6; color: #4b5563;width: 120px;text-align: center;">㈎ ㈏</span>',
  },
  {
    label: "검은 빈칸 span",
    value:
      "<span style='display: inline-block; border: 1px solid #000; padding: 2px 8px; min-width: 48px; text-align: center;'>(가)</span>",
  },
  { label: "span with style", value: '<span style="">' },
  { label: "indent span", value: '<span style="padding-left: 120px">' },
  { label: "close span", value: "</span>" },
  { label: "<p></p>", value: '<p style=""></p>' },
  {
    label: "table",
    value: `<table style="border: 1px solid #d1d5db; border-radius: 3px;border-collapse: collapse; width: 100%;">
                                <tr>
                                  <td style=""> <div style="display: flex; justify-content: center; align-items: center;"></div></td>
                                  <td style=""> <div style="display: flex; justify-content: center; align-items: center;"></div></td>
                                </tr>
                                <tr> 
                                  <td colspan="2" style=""><div style="display: flex; justify-content: center; align-items: center;"><p style=""></p></div></td>
                                </tr>
                            </table>`,
  },
  { label: "줄바꿈(<br/>)", value: "<br/>" },
  { label: 'style=""', value: 'style=""' },
  { label: "둘째줄 인덴트", value: "padding-left: 90px;text-indent: -90px;" },
  { label: "인덴트", value: "padding-left:120px;" },
  { label: "오른쪽", value: "float: right;margin-right:12px;width:420px" },
  { label: "Orange Red", value: "color:orangered;" },
  { label: "2열 인덴트", value: "padding-left: 90px;text-indent: -90px;" },
  {
    label: "주변선",
    value:
      "border: 2px solid #808080; border-radius: 5px;padding:6px;width:100%;",
  },
  { label: "width:420px", value: "width:420px;" },
  { label: "font-size: 64px;", value: "font-size: 64px;" },
  { label: "(ⅰ) (ⅱ)", value: "(ⅰ)(ⅱ)(ⅲ)(ⅳ)(ⅴ)(ⅵ)(ⅶ)" },
  { label: "⑴⑵⑶⑷⑸", value: "⑴⑵⑶⑷⑸" },
  { label: "⒜⒝⒞⒟⒠", value: "⒜⒝⒞⒟⒠" },
  { label: "① ②", value: "① ② ③ ④ ⑤ ⑥ ⑦" },
  { label: "㉠ ㉡", value: "㉠ ㉡ ㉢ ㉣ ㉤ ㉥ ㉦" },
  { label: "㈎ ㈏", value: "㈎ ㈏ ㈐ ㈑ ㈒ ㈓ ㈔" },
  { label: "᜶", value: "᜶" },
  { label: "≒", value: "≒" },
  { label: "△", value: "△" },
  { label: "따라서", value: "therefore" },
  { label: "왜냐하면", value: "because" },
  { label: "Matrix", value: "`{:(,()),(,()):}`" },
  { label: "밑 중괄호", value: '`ubrace(1+2+3+4)_("4 terms")`' },
  { label: "위 중괄호", value: '`obrace(1+2+3+4)^("4 terms")`' },
  { label: "아래 첨자{::}", value: "{::}" },
  { label: "수식", value: "``" },
  { label: "bar{}", value: "bar{}" },
  { label: "vec{}", value: "vec{}" },
  { label: "overarc{}", value: "overarc{}" },
  { label: "양방향 화살표 모자", value: "stackrel(harr)(AB)" },
  { label: "Latex New Line", value: "$<br/>$" },
];

test("CLIP_ITEMS contains all 44 items verbatim from office-manager", () => {
  assert.equal(CLIP_ITEMS.length, 44);
  assert.deepEqual(CLIP_ITEMS, EXPECTED_CLIP_ITEMS);
});

test("CLIP_ITEMS key ordering and entries match office-manager specification", () => {
  assert.deepEqual(CLIP_ITEMS[0], {
    label: "style holder div",
    value: '<div style="">',
  });

  const squareBlankIdx = CLIP_ITEMS.findIndex((i) => i.label === "네모 빈칸 span");
  assert.ok(squareBlankIdx >= 0);
  assert.equal(CLIP_ITEMS[squareBlankIdx + 1]?.label, "검은 빈칸 span");
  assert.equal(
    CLIP_ITEMS[squareBlankIdx + 1]?.value,
    "<span style='display: inline-block; border: 1px solid #000; padding: 2px 8px; min-width: 48px; text-align: center;'>(가)</span>"
  );

  const tableItem = CLIP_ITEMS.find((i) => i.label === "table");
  assert.ok(tableItem);
  assert.match(tableItem.value, /^<table style="border: 1px solid #d1d5db;/);
  assert.match(tableItem.value, /colspan="2"/);

  assert.deepEqual(CLIP_ITEMS[CLIP_ITEMS.length - 1], {
    label: "Latex New Line",
    value: "$<br/>$",
  });
});
