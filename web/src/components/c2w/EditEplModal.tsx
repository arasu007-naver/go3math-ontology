"use client";

import { useEffect, useRef, useState } from "react";

// 에피소드(epl) 추가 모달: textarea 에 새 에피소드의 패널 JSON 을 쓰고 확인으로 저장한다
export default function EditEplModal({ title, initial, onClose, onConfirm }: { title: string; initial: string; onClose: () => void; onConfirm: (text: string) => Promise<string | null> }) {
  const [text, setText] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savingRef = useRef(false);
  const close = () => {
    if (!savingRef.current) onClose();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !savingRef.current) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const confirm = async () => {
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      const err = await onConfirm(text);
      if (err) setError(err);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={close} data-testid="c2w-epl-modal">
      <div className="glass bg-[#0f1420] rounded-2xl w-full max-w-2xl p-5 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-sm font-semibold text-gray-200">{title}</h2>
        <textarea
          data-testid="c2w-epl-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={18}
          spellCheck={false}
          className="w-full font-mono text-[11px] bg-black/30 border border-white/10 rounded p-2 text-gray-200"
        />
        {error && <p className="text-[12px] text-red-400 whitespace-pre-wrap break-all" data-testid="c2w-epl-error">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} data-testid="c2w-epl-cancel" className="px-3 py-1 rounded border border-white/10 text-xs text-gray-300 hover:bg-white/10">
            취소
          </button>
          <button type="button" onClick={() => void confirm()} disabled={saving || !text.trim()} data-testid="c2w-epl-confirm" className="px-3 py-1 rounded text-xs font-semibold bg-orange-500 text-white disabled:opacity-40">
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
