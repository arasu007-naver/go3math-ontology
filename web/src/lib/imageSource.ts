// 이미지 소스(md/html 문서에 붙여 넣을 이미지) 복사 문자열. 서버·클라이언트 공용 순수 함수.
export const IMAGE_PUBLIC_BASE = "https://s3.qoolla.com/qoollastorage";

export interface ImageRef {
  url: string;
  file_name: string;
}

// 확장자를 뗀 파일명. [ ] " < > 줄바꿈은 제거
export function altOf(fileName: string): string {
  return fileName
    .replace(/\.[^./\\]*$/, "")
    .replace(/[[\]"<>\r\n]/g, "")
    .trim();
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function toHtmlImgTag({ url, file_name }: ImageRef): string {
  return `<img src="${escapeHtml(url)}" alt="${escapeHtml(altOf(file_name))}" width="960" />`;
}

export function toMdImageLink({ url, file_name }: ImageRef): string {
  return `![${altOf(file_name)}](${url})`;
}

export function publicUrlOf(key: string, base: string = IMAGE_PUBLIC_BASE): string {
  return `${base.replace(/\/+$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

// 경로를 뺀 파일명(확장자 유지)
export function fileNameOf(key: string): string {
  return key.split(/[\\/]/).pop() ?? key;
}

// 다운로드 라우트가 허용하는 key: image-source/ 접두사, ".." 세그먼트·역슬래시 금지
export function isValidDownloadKey(key: string | null | undefined): key is string {
  if (!key || !key.startsWith("image-source/") || key.includes("\\")) return false;
  return !key.split("/").includes("..");
}

const CONTENT_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" };

export function contentTypeOfKey(key: string): string {
  const m = /\.([^./\\]+)$/.exec(key);
  return (m && CONTENT_TYPES[m[1].toLowerCase()]) || "application/octet-stream";
}

export function downloadUrlOf(key: string): string {
  return `/api/md-viewer/images/download?key=${encodeURIComponent(key)}`;
}
