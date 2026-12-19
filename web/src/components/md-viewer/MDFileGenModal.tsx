"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import type { PluggableList } from "unified";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { FileText, Sparkles, X } from "lucide-react";
import { renderElementToPdf } from "@/lib/mdPdf";
import { PDF_SOURCE_CLASS, pdfKatexCss } from "@/lib/mdPdfOptions";
import { baseMdComponents } from "@/components/md-viewer/mdComponents";
import {
  COMIC_KIND_LABELS,
  conceptPrompt,
  episodePrompt,
  fileStem,
  normalizePdfFileName,
  type ComicKind,
} from "@/lib/comicPrompts";

interface MDFileGenModalProps {
  isOpen: boolean;
  markdown: string;
  defaultFileName: string;
  rangeLabel?: string;
  onClose: () => void;
  onDone?: (result: {
    fileName: string;
    kind: ComicKind;
    copied: boolean;
  }) => void;
}

const remarkPlugins: PluggableList = [remarkMath, remarkGfm];
const rehypePlugins: PluggableList = [rehypeKatex];
const KINDS: ComicKind[] = ["story", "concept"];

export default function MDFileGenModal(props: MDFileGenModalProps) {
  if (!props.isOpen) return null;
  return <ModalBody {...props} />;
}

function ModalBody({
  markdown,
  defaultFileName,
  rangeLabel,
  onClose,
  onDone,
}: MDFileGenModalProps) {
  const [fileName, setFileName] = useState(
    () => normalizePdfFileName(defaultFileName) || defaultFileName,
  );
  const [kind, setKind] = useState<ComicKind>("story");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);
  const normalized = useMemo(() => normalizePdfFileName(fileName), [fileName]);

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
    setBusy(true);
    setError(null);
    try {
      if (!pdfRef.current) throw new Error("no pdf source");
      await renderElementToPdf(pdfRef.current, normalized);
    } catch {
      setError("PDF 생성에 실패했습니다.");
      setBusy(false);
      return;
    }
    let copied = false;
    try {
      const stem = fileStem(normalized);
      const prompt =
        kind === "story"
          ? episodePrompt(stem, "pdf")
          : conceptPrompt(stem, "pdf");
      await navigator.clipboard.writeText(prompt);
      copied = true;
    } catch {
      copied = false;
    }
    setBusy(false);
    onDone?.({ fileName: normalized, kind, copied });
    onClose();
  };

  return (
    <div
      data-testid="mdgen-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="PDF 파일 생성"
        className="glass rounded-2xl border border-white/10 shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">PDF 파일 생성</h2>
            {rangeLabel && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400 font-mono">
                {rangeLabel}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 text-gray-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col">
          <div className="px-4 py-1.5 flex items-center gap-2 border-b border-white/5 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-bold text-gray-200">
              Markdown & LaTeX 수식 렌더링 뷰어
            </span>
          </div>
          <div
            data-testid="mdgen-viewer"
            className="flex-1 min-h-0 overflow-y-auto px-5 py-4 text-sm"
          >
            <ReactMarkdown
              remarkPlugins={remarkPlugins}
              rehypePlugins={rehypePlugins}
              components={baseMdComponents}
            >
              {markdown}
            </ReactMarkdown>
          </div>
          <div className="px-4 py-3 border-t border-white/10 space-y-2 shrink-0">
            <div className="flex items-center gap-2">
              <label
                htmlFor="mdgen-filename"
                className="text-xs text-gray-300 w-12 shrink-0"
              >
                파일명
              </label>
              <input
                id="mdgen-filename"
                data-testid="mdgen-filename"
                value={fileName}
                onChange={(e) => {
                  setFileName(e.target.value);
                  setError(null);
                }}
                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-100 outline-none focus:border-emerald-500/60"
              />
              <span className="text-[10px] text-gray-500 shrink-0">
                .pdf 가 자동으로 붙습니다
              </span>
            </div>
            {error && <p className="text-[11px] text-red-400 pl-14">{error}</p>}
            <div
              role="radiogroup"
              aria-label="콘티 종류"
              className="flex items-center gap-4 pl-14"
            >
              {KINDS.map((k) => (
                <label
                  key={k}
                  className="flex items-center gap-1.5 text-xs text-gray-200 cursor-pointer"
                >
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

        {typeof document !== "undefined" &&
          createPortal(
            <div
              ref={pdfRef}
              data-testid="mdgen-pdf-source"
              className={PDF_SOURCE_CLASS}
              style={{
                position: "fixed",
                left: -10000,
                top: 0,
                width: 794,
                background: "#fff",
                color: "#111",
                padding: 32,
                fontSize: 14,
              }}
            >
              <style>{pdfKatexCss(PDF_SOURCE_CLASS)}</style>
              <ReactMarkdown
                remarkPlugins={remarkPlugins}
                rehypePlugins={rehypePlugins}
                components={{
                  img: ({ src, alt }) => (
                    <img
                      src={typeof src === "string" ? src : undefined}
                      alt={alt ?? ""}
                      crossOrigin="anonymous"
                      style={{ maxWidth: "100%" }}
                    />
                  ),
                }}
              >
                {markdown}
              </ReactMarkdown>
            </div>,
            document.body,
          )}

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
            data-testid="mdgen-confirm"
            disabled={busy || fileName.trim() === ""}
            onClick={handleConfirm}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/30 border border-emerald-500/60 text-xs text-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? "PDF 생성 중…" : "확인"}
          </button>
        </div>
      </div>
    </div>
  );
}
