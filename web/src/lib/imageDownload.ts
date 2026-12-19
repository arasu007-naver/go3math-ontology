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
