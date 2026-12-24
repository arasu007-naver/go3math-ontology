// 브라우저 File System Access API 래퍼 (Chrome/Edge/Chromium 에서 로컬 원본 파일 덮어쓰기 지원).
// 미지원 브라우저에서는 null 을 반환해 기존 <input type="file"> / 다운로드로 폴백한다.

export interface WritableFileHandle {
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

type OpenPickerFn = (opts?: {
  multiple?: boolean;
  types?: { description?: string; accept: Record<string, string[]> }[];
}) => Promise<WritableFileHandle[]>;

export function supportsFileSystemAccess(): boolean {
  return typeof window !== "undefined" && typeof (window as unknown as { showOpenFilePicker?: unknown }).showOpenFilePicker === "function";
}

export async function pickLocalMdFileWithHandle(): Promise<{
  fileName: string;
  content: string;
  handle: WritableFileHandle;
} | "cancelled" | null> {
  if (!supportsFileSystemAccess()) return null;
  const picker = (window as unknown as { showOpenFilePicker: OpenPickerFn }).showOpenFilePicker;
  try {
    const [handle] = await picker({
      multiple: false,
      types: [
        {
          description: "Markdown / Text",
          accept: { "text/markdown": [".md", ".markdown"], "text/plain": [".txt"] },
        },
      ],
    });
    if (!handle) return "cancelled";
    const file = await handle.getFile();
    const content = await file.text();
    return { fileName: file.name, content, handle };
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    return null;
  }
}

export async function writeToLocalFileHandle(handle: WritableFileHandle, content: string): Promise<void> {
  const writable = await handle.createWritable();
  try {
    await writable.write(content);
  } finally {
    await writable.close();
  }
}
