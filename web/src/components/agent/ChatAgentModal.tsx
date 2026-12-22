"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import ConceptSearchFormModal from "./ConceptSearchFormModal";

export default function ChatAgentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!open) setSearchOpen(false);
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div
        data-testid="chat-agent-modal"
        className="fixed bottom-20 right-6 z-[60] w-80 max-h-[70vh] flex flex-col rounded-xl border border-white/10 bg-[#14161c] shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
          <h2 className="text-sm font-bold text-gray-100">Chat Agent</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              data-testid="chat-agent-concept-search"
              onClick={() => setSearchOpen((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                searchOpen
                  ? "bg-orange-500/30 border-orange-500/50 text-orange-100"
                  : "border-white/15 text-gray-300 hover:bg-white/10"
              }`}
            >
              개념 검색
            </button>
          </div>
          <p className="text-xs text-gray-500">도구를 고르세요.</p>
        </div>
      </div>
      <ConceptSearchFormModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function ChatAgentFab() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname?.startsWith("/login")) return null;
  return (
    <>
      <ChatAgentModal open={open} onClose={() => setOpen(false)} />
      <button
        type="button"
        data-testid="chat-agent-fab"
        aria-label="Chat Agent 열기"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-[60] w-12 h-12 rounded-full bg-orange-500 text-white shadow-lg flex items-center justify-center hover:bg-orange-400"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </>
  );
}
