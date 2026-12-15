"use client";

// 수식·글 입력 → 그림(PNG data URL)으로 캔버스에 넣기. tutor-web components/math/form.tsx(MathInputBox)에서
// 입력·미리보기·toPng 캡처만 옮겼다(업로드 없음). 미리보기는 이 앱의 MathJax(MathView)를 쓴다.
import { toPng } from "html-to-image";
import { useId, useRef, useState } from "react";
import MathView from "@/components/MathView";

const SIZES = [36, 48, 60, 72];

export default function MathInput({ color, previewBg = "#ffffff", fontFamily, onInsert }: { color: string; previewBg?: string; fontFamily?: string; onInsert: (dataUrl: string, width: number, height: number, text: string) => void }) {
  const [text, setText] = useState("");
  const [size, setSize] = useState(48);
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
      await document.fonts?.ready;
      await new Promise((r) => setTimeout(r, 150)); // MathJax 조판이 끝나기를 잠깐 기다린다
      const rect = el.getBoundingClientRect();
      const url = await toPng(el, { pixelRatio: 1, width: Math.ceil(rect.width), height: Math.ceil(rect.height), style: { margin: "0", transform: "none", background: "transparent" } });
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
            {SIZES.map((s) => (
              <option key={s} value={s}>{s}px</option>
            ))}
          </select>
          <button type="button" className="rounded bg-gray-800 px-3 py-1 text-sm text-white disabled:opacity-40" disabled={busy || !text.trim()} onClick={insert}>
            {busy ? "넣는 중…" : "넣기"}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto rounded p-1" style={{ background: previewBg }} aria-label="미리보기">
        <div ref={boxRef} id={`math-preview-${id}`} style={{ display: "inline-block", padding: 6, color, fontSize: size, fontFamily, lineHeight: 1.35, whiteSpace: "pre-wrap" }}>
          <MathView text={text} inline />
        </div>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
