"use client";

import { useEffect, useMemo, useState } from "react";
import MathView from "@/components/MathView";
import { FileText, Sparkles, X } from "lucide-react";
import {
  COMIC_KIND_LABELS,
  conceptPrompt,
  episodePrompt,
  fileStem,
  normalizeHtmlFileName,
  type ComicKind,
} from "@/lib/comicPrompts";

interface HTMLFileGenModalProps {
  isOpen: boolean;
  html: string;
  defaultFileName: string;
  label?: string;
  onClose: () => void;
  onDone?: (result: { fileName: string; kind: ComicKind; copied: boolean }) => void;
}

const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const KINDS: ComicKind[] = ["story", "concept"];

export default function HTMLFileGenModal(props: HTMLFileGenModalProps) {
  if (!props.isOpen) return null;
  return <ModalBody {...props} />;
}

function ModalBody({ html, defaultFileName, label, onClose, onDone }: HTMLFileGenModalProps) {
  const [fileName, setFileName] = useState(defaultFileName);
  const [kind, setKind] = useState<ComicKind>("story");
  const [error, setError] = useState<string | null>(null);
  const normalized = useMemo(() => normalizeHtmlFileName(fileName), [fileName]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleConfirm = async () => {
    if (!normalized) {
      setError("파일명을 입력하세요.");
      return;
    }
    const stem = fileStem(normalized);
    const doc = `<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<title>${escapeHtml(stem)}</title>\n</head>\n<body>\n${html}\n</body>\n</html>\n`;
    const url = URL.createObjectURL(new Blob([doc], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = normalized;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    let copied = false;
    try {
      const prompt = kind === "story" ? episodePrompt(stem, "html") : conceptPrompt(stem, "html");
      await navigator.clipboard.writeText(prompt);
      copied = true;
    } catch {
      copied = false;
    }
    onDone?.({ fileName: normalized, kind, copied });
    onClose();
  };

  return (
    <div
      data-testid="htmlgen-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="HTML 파일 생성"
        className="glass rounded-2xl border border-white/10 shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">HTML 파일 생성</h2>
            {label && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400 font-mono">
                {label}
              </span>
            )}
          </div>
          <button type="button" aria-label="닫기" onClick={onClose} className="p-1 rounded hover:bg-white/10 text-gray-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col">
          <div className="px-4 py-1.5 flex items-center gap-2 border-b border-white/5 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-bold text-gray-200">MathJax HTML 수식 렌더링 뷰어</span>
          </div>
          <div data-testid="htmlgen-viewer" className="flex-1 min-h-0 overflow-y-auto px-5 py-4 text-sm">
            {html.trim() === "" ? (
              <p className="text-gray-500">본문이 비어 있습니다.</p>
            ) : (
              <MathView text={html} html className="whitespace-normal text-gray-300 leading-relaxed break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-1" />
            )}
          </div>
          <div className="px-4 py-3 border-t border-white/10 space-y-2 shrink-0">
            <div className="flex items-center gap-2">
              <label htmlFor="htmlgen-filename" className="text-xs text-gray-300 w-12 shrink-0">
                파일명
              </label>
              <input
                id="htmlgen-filename"
                data-testid="htmlgen-filename"
                value={fileName}
                onChange={(e) => {
                  setFileName(e.target.value);
                  setError(null);
                }}
                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-100 outline-none focus:border-emerald-500/60"
              />
              <span className="text-[10px] text-gray-500 shrink-0">.html 이 자동으로 붙습니다</span>
            </div>
            {error && <p className="text-[11px] text-red-400 pl-14">{error}</p>}
            <div role="radiogroup" aria-label="콘티 종류" className="flex items-center gap-4 pl-14">
              {KINDS.map((k) => (
                <label key={k} className="flex items-center gap-1.5 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="radio"
                    name="comicKind"
                    value={k}
                    checked={kind === k}
                    onChange={() => setKind(k)}
                  />
                  {COMIC_KIND_LABELS[k]}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 bg-white/5 border-t border-white/10 flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-xs text-gray-300"
          >
            취소
          </button>
          <button
            type="button"
            data-testid="htmlgen-confirm"
            disabled={fileName.trim() === ""}
            onClick={handleConfirm}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/30 border border-emerald-500/60 text-xs text-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
