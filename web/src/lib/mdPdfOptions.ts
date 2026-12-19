export const TRANSPARENT_PX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** PDF 캡처용 html-to-image 옵션. 복제본의 화면 밖 위치 스타일을 덮어쓴다. */
export function pdfCaptureOptions(width: number, height: number) {
  return {
    width: Math.ceil(width),
    height: Math.ceil(height),
    backgroundColor: "#ffffff",
    pixelRatio: 2,
    style: {
      position: "static",
      left: "0",
      top: "0",
      margin: "0",
      transform: "none",
    } as Record<string, string>,
    imagePlaceholder: TRANSPARENT_PX,
  };
}

export function assertCaptureSize(width: number, height: number): void {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("empty pdf source");
  }
}
