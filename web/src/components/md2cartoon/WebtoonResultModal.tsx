"use client";

import { X } from "lucide-react";

export type M2cResult = { segments: { episodeNo: number; no: number; key: string; width: number; height: number }[]; thumbnailKey: string | null; panelCount: number };

// md2cartoon 웹툰 결과: 합성 segment 이미지를 순서대로 세로로 이어 보여 준다
export default function WebtoonResultModal({ jobId, result, title, onClose }: { jobId: string; result: M2cResult; title: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div data-testid="m2c-result" className="glass rounded-2xl border border-white/10 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between shrink-0">
          <span className="text-sm font-bold text-gray-200">{title} · 패널 {result.panelCount}장</span>
          <button type="button" onClick={onClose} aria-label="닫기" className="p-1 rounded hover:bg-white/10 text-gray-300">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto bg-black flex flex-col items-center">
          {result.segments.map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${s.episodeNo}-${s.no}`}
              data-testid="m2c-segment"
              src={`/api/md2cartoon/jobs/${jobId}/asset?key=${encodeURIComponent(s.key)}`}
              alt={`${s.episodeNo}화 ${s.no}`}
              width={s.width}
              height={s.height}
              className="block w-full max-w-[800px] h-auto"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
