"use client";

import { useEffect } from "react";

// 작업 에러 전체 메시지 모달
export default function ErrorMessageModal({ message, onClose }: { message: string | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={onClose} data-testid="e2c-error-modal">
      <div className="glass bg-[#0f1420] rounded-2xl w-full max-w-lg p-5 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-200">Error Message</h2>
          <button onClick={onClose} className="px-2 py-0.5 rounded border border-white/10 text-[11px] text-gray-300 hover:bg-white/10">
            닫기
          </button>
        </div>
        <div
          data-testid="e2c-error-modal-body"
          className={message ? "whitespace-pre-wrap break-all text-[12px] text-red-300 max-h-[60vh] overflow-auto" : "text-[12px] text-gray-400"}
        >
          {message ? message : "에러 메시지가 없습니다."}
        </div>
      </div>
    </div>
  );
}
