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

export const PDF_SOURCE_CLASS = "mdgen-pdf-source";

/** PDF 캡처 영역에서 전역 다크 테마 KaTeX 스타일을 덮어쓰는 CSS. */
export function pdfKatexCss(scope: string): string {
  return [
    `.${scope} .katex { color: #111 !important; font-size: 1.1em !important; }`,
    `.${scope} .katex .mord.mathnormal { color: inherit !important; }`,
    `.${scope} .katex-display { background: transparent !important; border: none !important; padding: 0 !important; margin: 1em 0 !important; overflow: visible !important; }`,
    `.${scope} .katex-display > .katex { white-space: normal; }`,
  ].join("\n");
}

export const KATEX_FONT_SPECS: string[] = [
  "16px KaTeX_Main",
  "bold 16px KaTeX_Main",
  "italic 16px KaTeX_Main",
  "italic 16px KaTeX_Math",
  "16px KaTeX_AMS",
  "16px KaTeX_Size1",
  "16px KaTeX_Size2",
  "16px KaTeX_Size3",
  "16px KaTeX_Size4",
];
