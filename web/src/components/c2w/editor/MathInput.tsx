"use client";

// 수식·글 입력 → 그림(PNG data URL)으로 캔버스에 넣기. tutor-web components/math/form.tsx(MathInputBox)에서
// 입력·미리보기·toPng 캡처만 옮겼다(업로드 없음). 미리보기는 이 앱의 MathJax(MathView)를 쓴다.
import { toPng } from "html-to-image";
import { useId, useRef, useState } from "react";
import MathView from "@/components/MathView";
import { EDITOR_FONTS, cssFamilyOf, getFontEmbedCss, loadEditorFont, valueOfCss } from "@/lib/c2w/editorFonts";
import { FontSizeInput } from "./EditorParts";

const SIZES = [36, 48, 60, 72];

// color·fontFamily: 모달 기본(처음 값). 여기서 글꼴·색을 따로 고를 수 있다
export default function MathInput({ color: initialColor, previewBg = "#ffffff", fontFamily, onInsert }: { color: string; previewBg?: string; fontFamily?: string; onInsert: (dataUrl: string, width: number, height: number, text: string) => void }) {
  const [text, setText] = useState("");
  const [size, setSize] = useState(48);
  const [color, setColor] = useState(initialColor);
  const [font, setFont] = useState(valueOfCss(fontFamily));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const insert = async () => {
    const el = boxRef.current;
    if (!el || !text.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await loadEditorFont(font); // 웹폰트를 받은 뒤 캡처해야 글꼴이 빠지지 않는다
      await document.fonts?.ready;
      const fontEmbedCSS = await getFontEmbedCss(font).catch(() => "");
      await new Promise((r) => setTimeout(r, 150)); // MathJax 조판이 끝나기를 잠깐 기다린다
      const rect = el.getBoundingClientRect();
      const url = await toPng(el, { ...(fontEmbedCSS ? { fontEmbedCSS } : {}), pixelRatio: 1, width: Math.ceil(rect.width), height: Math.ceil(rect.height), style: { margin: "0", transform: "none", background: "transparent" } });
      onInsert(url, Math.ceil(rect.width), Math.ceil(rect.height), text);
      setText("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "수식을 그림으로 바꾸지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded border border-gray-200 bg-gray-50 p-2" data-testid="c2w-math-input">
      <div className="flex items-center gap-2">
        <textarea
          aria-label="수식·글 입력"
          className="min-h-[56px] flex-1 rounded border border-gray-300 bg-white p-2 font-mono text-sm"
          placeholder="예: 근의 공식 $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-col gap-1">
          <select aria-label="글자 크기" className="rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {[...new Set([...SIZES, size])].sort((a, b) => a - b).map((s) => (
              <option key={s} value={s}>{s}px</option>
            ))}
          </select>
          <FontSizeInput value={size} min={8} max={300} onChange={setSize} />
          <select aria-label="수식·글 글꼴" className="rounded border border-gray-300 bg-white px-1 py-1 text-sm" value={font} onChange={(e) => { setFont(e.target.value); void loadEditorFont(e.target.value); }}>
            {EDITOR_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <input type="color" aria-label="수식·글 색" title="수식·글 색" className="h-7 w-full cursor-pointer" value={color} onChange={(e) => setColor(e.target.value)} />
          <button type="button" className="rounded bg-gray-800 px-3 py-1 text-sm text-white disabled:opacity-40" disabled={busy || !text.trim()} onClick={insert}>
            {busy ? "넣는 중…" : "넣기"}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto rounded p-1" style={{ background: previewBg }} aria-label="미리보기">
        <div ref={boxRef} id={`math-preview-${id}`} style={{ display: "inline-block", padding: 6, color, fontSize: size, fontFamily: cssFamilyOf(font), lineHeight: 1.35, whiteSpace: "pre-wrap" }}>
          <MathView text={text} inline />
        </div>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
