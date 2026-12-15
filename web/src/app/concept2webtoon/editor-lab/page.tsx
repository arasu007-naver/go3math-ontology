"use client";

// 임시 확인 페이지(Task 8 끝에 지운다): 편집기 캔버스·수식 입력
import { useRef, useState } from "react";
import FabricCanvasView, { type CanvasBackground, type FabricCanvasHandle } from "@/components/c2w/editor/FabricCanvas";
import MathInput from "@/components/c2w/editor/MathInput";
import { handwriting } from "@/app/fonts";

export default function EditorLab() {
  const ref = useRef<FabricCanvasHandle>(null);
  const [bg, setBg] = useState<CanvasBackground>({ kind: "lined" });
  const [out, setOut] = useState("");
  const font = handwriting.style.fontFamily;
  return (
    <div className={`flex-1 overflow-auto p-4 ${handwriting.variable}`} data-testid="editor-lab">
      <div className="mb-2 flex flex-wrap gap-1 text-sm">
        {(["select", "pencil", "eraser"] as const).map((t) => <button key={t} className="rounded border px-2" onClick={() => ref.current?.setTool(t)}>{t}</button>)}
        <button className="rounded border px-2" onClick={() => ref.current?.addText("손글씨 노트 가나다")}>text</button>
        <button className="rounded border px-2" onClick={() => ref.current?.addRect()}>rect</button>
        <button className="rounded border px-2" onClick={() => ref.current?.addArrow()}>arrow</button>
        <button className="rounded border px-2" onClick={() => ref.current?.undo()}>undo</button>
        <button className="rounded border px-2" onClick={() => setBg({ kind: "image", url: "/api/c2w/webtoons/board-bg?w=800&h=600" })}>board</button>
        <button className="rounded border px-2" onClick={() => setBg({ kind: "lined" })}>lined</button>
        <button className="rounded border px-2" onClick={() => setOut(ref.current?.toPNG() ?? "")}>png</button>
      </div>
      <div className="w-[800px] border"><FabricCanvasView ref={ref} width={800} height={600} background={bg} fontFamily={font} color="#333333" /></div>
      <div className="mt-2 w-[800px]"><MathInput color="#333333" fontFamily={font} onInsert={(u, w, h) => ref.current?.addImage(u, w, h)} /></div>
      {out && <img alt="export" src={out} className="mt-2 w-[400px] border" data-testid="lab-out" />}
    </div>
  );
}
