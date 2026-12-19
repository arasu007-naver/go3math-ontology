"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2, Upload, X } from "lucide-react";
import { copyNameAndDownload } from "@/lib/imageDownload";
import { downloadUrlOf, toHtmlImgTag, toMdImageLink } from "@/lib/imageSource";

type NotifyType = "success" | "error" | "info";

interface ImageSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (message: string, type: NotifyType) => void;
}

interface ImageEntry {
  id: string;
  key: string;
  url: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}

const PAGE_SIZE = 12;

export default function ImageSourceModal(props: ImageSourceModalProps) {
  if (!props.isOpen) return null;
  return <ModalBody {...props} />;
}

function ModalBody({ onClose, onNotify }: ImageSourceModalProps) {
  const [entries, setEntries] = useState<ImageEntry[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/md-viewer/images?page=${p}&page_size=${PAGE_SIZE}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
        setEntries(data.entries ?? []);
        setPage(data.page ?? p);
        setTotal(data.total ?? 0);
        setTotalPages(data.total_pages ?? 0);
      } catch (e) {
        onNotify?.(`이미지 목록 조회 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
      } finally {
        setLoading(false);
      }
    },
    [onNotify],
  );

  useEffect(() => {
    void load(1); // eslint-disable-line react-hooks/set-state-in-effect -- 열릴 때 한 번만 조회
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleFiles = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    let ok = 0;
    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/md-viewer/images", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
        ok += 1;
      } catch (e) {
        onNotify?.(`${file.name} 업로드 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
      }
    }
    if (ok > 0) onNotify?.(`${ok}개 이미지 업로드 완료`, "success");
    setUploading(false);
    await load(1);
  };

  const clickDownload = (href: string, filename: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const copyName = async (item: ImageEntry) => {
    const ok = await copyNameAndDownload(item.key, downloadUrlOf(item.key), {
      writeText: (t) => navigator.clipboard.writeText(t),
      clickDownload,
      notify: onNotify,
    });
    if (!ok) return;
    const mark = `${item.id}:name`;
    setCopiedKey(mark);
    setTimeout(() => setCopiedKey((k) => (k === mark ? null : k)), 2000);
  };

  const copy = async (item: ImageEntry, kind: "html" | "md") => {
    try {
      await navigator.clipboard.writeText(kind === "html" ? toHtmlImgTag(item) : toMdImageLink(item));
      onNotify?.(kind === "html" ? "HTML img 태그를 클립보드에 복사했습니다." : "MD 이미지 링크를 클립보드에 복사했습니다.", "success");
      const mark = `${item.id}:${kind}`;
      setCopiedKey(mark);
      setTimeout(() => setCopiedKey((k) => (k === mark ? null : k)), 2000);
    } catch {
      onNotify?.("클립보드 복사 실패", "error");
    }
  };

  const btn = "px-2 py-1 rounded-md border border-white/10 hover:bg-white/10 text-gray-300 text-xs flex items-center justify-center gap-1 transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" data-testid="image-source-modal">
      <div className="flex flex-col w-full max-w-4xl max-h-[90vh] rounded-xl border border-white/10 bg-[#111827] text-[#f3f4f6] shadow-2xl">
        <header className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h2 className="text-sm font-semibold">이미지 소스</h2>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/10" title="닫기" aria-label="닫기">
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="px-4 pt-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void handleFiles(files);
            }}
          />
          <button
            type="button"
            data-testid="image-source-pick"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 text-blue-300 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? "업로드 중…" : "이미지 파일 선택"}
          </button>
        </div>

        <div className="flex items-center justify-end gap-4 px-4 py-2" data-testid="image-source-pagination">
          <span className="text-xs text-gray-400 font-medium">
            전체 {total}개 ({page}/{totalPages || 1} 페이지)
          </span>
          <div className="flex items-center border-2 border-white/30 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => load(page - 1)}
              disabled={page <= 1 || loading}
              className="p-1.5 hover:bg-white/10 disabled:opacity-40 border-r border-white/30 text-blue-400"
              title="이전 페이지"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => load(page + 1)}
              disabled={page >= totalPages || loading}
              className="p-1.5 hover:bg-white/10 disabled:opacity-40 text-blue-400"
              title="다음 페이지"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-[12rem]">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : entries.length === 0 ? (
            <p className="text-center text-xs text-gray-500 py-10">등록된 이미지가 없습니다.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" data-testid="image-source-list">
              {entries.map((it) => (
                <div key={it.id} data-testid="image-source-item" className="flex flex-col gap-1.5 rounded-lg border border-white/10 p-2">
                  <div className="h-28 flex items-center justify-center bg-black/30 rounded">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.url} alt={it.file_name} loading="lazy" className="max-h-full max-w-full object-contain" />
                  </div>
                  <span className="text-[11px] text-gray-400 truncate" title={it.file_name}>
                    {it.file_name}
                  </span>
                  <div className="flex gap-1">
                    <button type="button" data-testid="image-source-copy-html" onClick={() => copy(it, "html")} className={`${btn} flex-1`}>
                      {copiedKey === `${it.id}:html` && <Check className="w-3 h-3 text-emerald-400" />}
                      html tag
                    </button>
                    <button type="button" data-testid="image-source-copy-md" onClick={() => copy(it, "md")} className={`${btn} flex-1`}>
                      {copiedKey === `${it.id}:md` && <Check className="w-3 h-3 text-emerald-400" />}
                      md link
                    </button>
                    <button type="button" data-testid="image-source-copy-name" onClick={() => {
                        void copyName(it);
                      }} className={`${btn} flex-1`}>
                      {copiedKey === `${it.id}:name` && <Check className="w-3 h-3 text-emerald-400" />}
                      file 명
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
