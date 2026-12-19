import { imageLinkFileName } from "./mdViewer.ts";
import { contentTypeOfKey, fileNameOf, isValidDownloadKey } from "./imageSource.ts";

export interface DownloadDeps {
  requireSession: () => Promise<unknown>;
  getBytes: (key: string) => Promise<Uint8Array | Buffer | null>;
}

export async function handleImageDownload(req: Request, deps: DownloadDeps): Promise<Response> {
  const s = await deps.requireSession();
  if (s instanceof Response) return s;
  const key = new URL(req.url).searchParams.get("key");
  if (!isValidDownloadKey(key)) return Response.json({ error: "유효하지 않은 key 입니다." }, { status: 400 });
  try {
    const bytes = await deps.getBytes(key);
    if (!bytes) return Response.json({ error: "이미지를 찾을 수 없습니다." }, { status: 404 });
    const name = fileNameOf(key);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentTypeOfKey(key),
        "Content-Disposition": `attachment; filename="${name.replace(/["\\\r\n]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("[API GET /api/md-viewer/images/download]", e);
    return Response.json({ error: e instanceof Error ? e.message : "이미지 다운로드 실패" }, { status: 500 });
  }
}

export interface NameActionDeps {
  writeText: (text: string) => Promise<void>;
  clickDownload: (href: string, filename: string) => void;
  notify?: (message: string, type: "success" | "error") => void;
}

/** file 명 버튼: 다운로드를 동기적으로 먼저 실행한 뒤 파일명을 복사한다. 복사 성공 여부를 반환. */
export async function copyNameAndDownload(key: string, downloadUrl: string, deps: NameActionDeps): Promise<boolean> {
  const name = fileNameOf(key);
  deps.clickDownload(downloadUrl, name);
  try {
    await deps.writeText(name);
    deps.notify?.("파일명을 클립보드에 복사하고 파일을 다운로드했습니다.", "success");
    return true;
  } catch {
    deps.notify?.("클립보드 복사 실패", "error");
    return false;
  }
}

export interface RemoteDownloadDeps {
  requireSession: () => Promise<unknown>;
  fetchImage: (url: string) => Promise<{ bytes: Uint8Array; mime: string } | { error: string }>;
}

export async function handleRemoteImageDownload(req: Request, deps: RemoteDownloadDeps): Promise<Response> {
  const s = await deps.requireSession();
  if (s instanceof Response) return s;
  const url = new URL(req.url).searchParams.get("url");
  let valid = false;
  if (url) {
    try {
      const p = new URL(url).protocol;
      valid = p === "http:" || p === "https:";
    } catch {
      valid = false;
    }
  }
  if (!url || !valid) return Response.json({ error: "유효하지 않은 url 입니다." }, { status: 400 });
  try {
    const r = await deps.fetchImage(url);
    if ("error" in r) {
      const e = r.error;
      const status = /^(blocked_address:|scheme:|bad_url)/.test(e) ? 400 : e === "too_large" ? 413 : 502;
      return Response.json({ error: e }, { status });
    }
    const name = imageLinkFileName(url);
    return new Response(new Uint8Array(r.bytes), {
      status: 200,
      headers: {
        "Content-Type": r.mime,
        "Content-Disposition": `attachment; filename="${name.replace(/["\\\r\n]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("[API GET /api/md-viewer/images/remote]", e);
    return Response.json({ error: e instanceof Error ? e.message : "이미지 다운로드 실패" }, { status: 500 });
  }
}

export async function downloadRemoteImages(
  urls: string[],
  deps: { fetch: (input: string) => Promise<Response>; saveBlob: (blob: Blob, filename: string) => void },
  onProgress?: (done: number, total: number) => void,
): Promise<{ ok: number; failed: string[] }> {
  let ok = 0;
  const failed: string[] = [];
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    onProgress?.(i + 1, urls.length);
    try {
      const res = await deps.fetch("/api/md-viewer/images/remote?url=" + encodeURIComponent(url));
      if (!res.ok) {
        failed.push(url);
        continue;
      }
      deps.saveBlob(await res.blob(), imageLinkFileName(url));
      ok++;
    } catch {
      failed.push(url);
    }
  }
  return { ok, failed };
}
