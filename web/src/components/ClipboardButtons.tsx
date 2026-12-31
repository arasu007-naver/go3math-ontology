"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 자주 사용하는 HTML/수식 스니펫을 원클릭 클립보드 복사하는 버튼 모음.
 * office-manager의 clipboard.tsx를 개념/문제 편집 모달용으로 이식한 컴포넌트.
 *
 * 버튼 스타일:
 *   - 기본      : 흰 배경, 라임 테두리, 검정 글자
 *   - hover     : 오렌지 배경, 흰 글자
 *   - active    : 오렌지 배경, 검정 글자 (마우스 다운 상태)
 */

const buttonClass =
  "bg-white text-black border-2 border-lime-400 rounded-full px-2.5 py-0.5 text-xs font-medium " +
  "transition-colors select-none whitespace-nowrap " +
  "hover:bg-orange-500 hover:text-white " +
  "active:bg-orange-500 active:text-black disabled:opacity-50";

export interface ClipItem {
  label: string;
  value: string;
}

export const CLIP_ITEMS: ClipItem[] = [
  { label: "style holder div", value: '<div style="">' },
  {
    label: "중앙정렬 DIV",
    value:
      '<div style="display:flex;align-items: center;justify-content: center;">',
  },
  {
    label: "2열 indent DIV",
    value:
      '<div style="padding-left: 90px;text-indent: -90px;">',
  },
  {
    label: "Height DIV",
    value:
      '<div style="height: 18px"></div>',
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
    label: "table", value: `<table style="border: 1px solid #d1d5db; border-radius: 3px;border-collapse: collapse; width: 100%;">
                                <tr>
                                  <td style=""> <div style="display: flex; justify-content: center; align-items: center;"></div></td>
                                  <td style=""> <div style="display: flex; justify-content: center; align-items: center;"></div></td>
                                </tr>
                                <tr> 
                                  <td colspan="2" style=""><div style="display: flex; justify-content: center; align-items: center;"><p style=""></p></div></td>
                                </tr>
                            </table>`},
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

export function ClipboardButtons({ disabled = false }: { disabled?: boolean }) {
  const [open, setOpen] = useState(true);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = (item: ClipItem) => {
    try {
      const promise = navigator.clipboard?.writeText(item.value);
      if (promise && typeof promise.catch === "function") {
        promise.catch((err) => {
          console.error("클립보드 복사 실패:", err);
        });
      }
    } catch (err) {
      console.error("클립보드 복사 실패:", err);
    }

    setCopiedLabel(item.label);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopiedLabel(null);
      timerRef.current = null;
    }, 1500);
  };

  return (
    <div
      data-testid="clipboard-buttons"
      className="shrink-0 border-t border-white/10 bg-black/20 px-4 py-2 space-y-1.5"
    >
      <div className="flex items-center gap-2 text-[11px]">
        <span className="font-semibold text-gray-300">HTML/수식 클립보드</span>
        {copiedLabel && (
          <span
            data-testid="clipboard-copied"
            className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-200"
          >
            복사됨: {copiedLabel}
          </span>
        )}
        <button
          type="button"
          data-testid="clipboard-toggle"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="ml-auto rounded px-1.5 py-0.5 text-[10px] text-gray-400 hover:bg-white/10 hover:text-white"
        >
          {open ? "접기" : "펼치기"}
        </button>
      </div>

      {open && (
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
          {CLIP_ITEMS.map((item, idx) => (
            <button
              key={`clip-${idx}-${item.label}`}
              type="button"
              data-testid={`clipboard-btn-${idx}`}
              disabled={disabled}
              onClick={() => copy(item)}
              className={buttonClass}
              title={item.value}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ClipboardButtons;
