"use client";

import { useRef, useState } from "react";
import { Check, ImagePlus, Loader2, X } from "lucide-react";
import { api } from "@/lib/api";
import { formatModalImageTag } from "@/lib/modalImageInsert";

export interface UploadedModalImage {
  id: string;
  fileName: string;
  url: string;
}

export interface ModalImageUploaderProps {
  /** data-testid 접두사 (예: "concept-form", "unit-form") */
  testIdPrefix: string;
  disabled?: boolean;
  /** 삽입 대상 영역 표시용 라벨 (예: "본문", "문제본문", "해답/풀이") */
  targetLabel?: string;
  /** 파일명 클릭 시 `<img src="${url}" width=920 >` 태그를 전달한다 */
  onInsertTag: (tag: string, image: UploadedModalImage) => void;
}

/**
 * 개념/문제 등록·수정 모달의 버튼 그룹 바로 위에 배치되는 이미지 업로드·목록 영역.
 * 여러 이미지를 선택해 storage(`/api/md-viewer/images`)에 저장하고,
 * 파일명을 클릭하면 `<img src="${url}" width=920 >` 태그를 삽입(및 클립보드 복사)한다.
 */
export function ModalImageUploader({
  testIdPrefix,
  disabled = false,
  targetLabel,
  onInsertTag,
}: ModalImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<UploadedModalImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [insertedId, setInsertedId] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    if (!files.length || uploading) return;
    setUploading(true);
    setUploadError(null);
    const errors: string[] = [];

    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await api("/api/md-viewer/images", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as {
          entry?: { id?: string; url?: string; file_name?: string };
          error?: string;
        };
        if (!res.ok || !data.entry?.url) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        const uploaded: UploadedModalImage = {
          id: data.entry.id ? String(data.entry.id) : `${Date.now()}-${Math.random()}`,
          fileName: data.entry.file_name || file.name,
          url: data.entry.url,
        };
        setImages((prev) => [...prev, uploaded]);
      } catch (e) {
        errors.push(`${file.name}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    if (errors.length > 0) {
      setUploadError(`이미지 업로드 실패 — ${errors.join(", ")}`);
    }
    setUploading(false);
  };

  const handleClickImage = (image: UploadedModalImage) => {
    const tag = formatModalImageTag(image.url);
    onInsertTag(tag, image);
    try {
      void navigator.clipboard?.writeText(tag)?.catch(() => {});
    } catch {
      /* 클립보드 미지원 환경 무시 */
    }
    setInsertedId(image.id);
    setTimeout(() => {
      setInsertedId((cur) => (cur === image.id ? null : cur));
    }, 1500);
  };

  return (
    <div
      data-testid={`${testIdPrefix}-image-uploader`}
      className="shrink-0 border-t border-white/10 bg-black/25 px-4 py-2 space-y-1.5"
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          multiple
          hidden
          data-testid={`${testIdPrefix}-image-input`}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            void handleFiles(files);
          }}
        />
        <button
          type="button"
          data-testid={`${testIdPrefix}-image-add`}
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 font-semibold hover:bg-emerald-500/20 disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImagePlus className="w-3.5 h-3.5" />
          )}
          <span>{uploading ? "업로드 중…" : "이미지 추가"}</span>
        </button>
        <span className="text-[10px] text-gray-400">
          {images.length > 0
            ? `파일명 클릭 시 ${targetLabel ? `[${targetLabel}]에 ` : ""}<img src="..." width=920 > 삽입`
            : "여러 이미지를 선택해 저장소에 업로드할 수 있습니다."}
        </span>
      </div>

      {uploadError && (
        <p data-testid={`${testIdPrefix}-image-error`} className="text-[11px] text-red-300">
          {uploadError}
        </p>
      )}

      {images.length > 0 && (
        <div
          data-testid={`${testIdPrefix}-image-list`}
          className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto pt-0.5"
        >
          {images.map((img, idx) => {
            const tag = formatModalImageTag(img.url);
            const justInserted = insertedId === img.id;
            return (
              <div
                key={`${img.id}-${idx}`}
                className="inline-flex items-center rounded-lg border border-sky-500/35 bg-sky-500/10 text-[11px] text-sky-200 max-w-full"
              >
                <button
                  type="button"
                  data-testid={`${testIdPrefix}-image-item-${idx}`}
                  title={tag}
                  disabled={disabled}
                  onClick={() => handleClickImage(img)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 hover:bg-sky-500/20 rounded-l-lg truncate max-w-[240px] disabled:opacity-50"
                >
                  {justInserted && (
                    <Check
                      data-testid={`${testIdPrefix}-image-inserted-${idx}`}
                      className="w-3 h-3 text-emerald-300 shrink-0"
                    />
                  )}
                  <span className="truncate">{img.fileName}</span>
                </button>
                <button
                  type="button"
                  data-testid={`${testIdPrefix}-image-remove-${idx}`}
                  aria-label={`${img.fileName} 목록에서 제거`}
                  disabled={disabled}
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="px-1.5 py-0.5 text-sky-200/70 hover:text-white hover:bg-white/10 rounded-r-lg border-l border-sky-500/25 disabled:opacity-50"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ModalImageUploader;
