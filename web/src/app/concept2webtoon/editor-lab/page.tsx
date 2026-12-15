"use client";

// 임시 확인 페이지(Task 8 끝에 지운다): 판서·노트·패널 편집 모달. 저장은 서버로 보내지 않고 결과만 보여 준다.
import { useState } from "react";
import BoardNoteModal from "@/components/c2w/editor/BoardNoteModal";
import PanelEditModal from "@/components/c2w/editor/PanelEditModal";
import type { DraftView } from "@/lib/server/c2wEditService";

export default function EditorLab() {
  const [open, setOpen] = useState<"board" | "note" | "panel" | null>(null);
  const [view, setView] = useState<DraftView | null>(null);
  const [out, setOut] = useState<{ png?: string; info: string } | null>(null);
  const loadPanel = async () => {
    const r = await fetch("/api/c2w/webtoons/491/draft");
    setView(await r.json());
    setOpen("panel");
  };
  const p = view?.draft.panels[0];
  const im = p ? view!.images[p.id] : null;
  return (
    <div className="flex-1 overflow-auto p-4 text-white" data-testid="editor-lab">
      <div className="flex gap-2">
        <button className="rounded border px-2" onClick={() => setOpen("board")}>판서</button>
        <button className="rounded border px-2" onClick={() => setOpen("note")}>노트</button>
        <button className="rounded border px-2" onClick={loadPanel}>패널 편집(491 첫 패널)</button>
      </div>
      {out && (
        <div className="mt-2" data-testid="lab-out">
          <pre className="whitespace-pre-wrap text-xs">{out.info}</pre>
          {out.png && <img alt="결과" src={out.png} className="w-[400px] border bg-[repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] bg-[length:16px_16px]" />}
        </div>
      )}
      {(open === "board" || open === "note") && (
        <BoardNoteModal mode={open} width={800} onCancel={() => setOpen(null)} onSave={async (r) => { setOut({ png: r.png, info: `${r.altText}\nobjects ${(r.canvas as { objects: unknown[] }).objects.length}` }); setOpen(null); }} />
      )}
      {open === "panel" && p && im && (
        <PanelEditModal width={800} panel={p} rawUrl={im.raw ? `/api/c2w/assets/${im.raw}` : null} baseUrl={`/api/c2w/assets/${im.base}`} onCancel={() => setOpen(null)}
          onSave={async (r) => { setOut({ png: r.overlay ?? undefined, info: JSON.stringify({ bubbles: r.bubbles, crop: r.crop, overlayObjects: (r.overlayJson as { objects: unknown[] }).objects.length }, null, 1) }); setOpen(null); }} />
      )}
    </div>
  );
}
