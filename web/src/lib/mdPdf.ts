import { toCanvas } from "html-to-image";
import { jsPDF } from "jspdf";

import { KATEX_FONT_SPECS, assertCaptureSize, pdfCaptureOptions } from "./mdPdfOptions";

function waitForImages(el: HTMLElement): Promise<void> {
  const imgs = Array.from(el.querySelectorAll("img"));
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) return resolve();
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    ),
  ).then(() => undefined);
}

/** 렌더된 요소를 A4 세로 PDF(여러 쪽)로 만들어 내려받는다. */
export async function renderElementToPdf(el: HTMLElement, fileName: string): Promise<void> {
  await waitForImages(el);
  if (el.querySelector(".katex") && document.fonts?.load) {
    try {
      await Promise.allSettled(KATEX_FONT_SPECS.map((spec) => document.fonts.load(spec, "x")));
    } catch {
      // 폰트 로드 실패는 PDF 생성을 막지 않는다.
    }
  }
  await document.fonts?.ready;
  const w = el.scrollWidth;
  const h = el.scrollHeight;
  assertCaptureSize(w, h);
  const canvas = await toCanvas(el, { ...pdfCaptureOptions(w, h), onImageErrorHandler: () => undefined });
  if (!canvas.width || !canvas.height) throw new Error("empty pdf source");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const pagePx = Math.max(1, Math.floor((canvas.width * pageH) / pageW));
  let y = 0;
  let first = true;
  while (y < canvas.height) {
    const h = Math.min(pagePx, canvas.height - y);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = h;
    const ctx = slice.getContext("2d");
    if (!ctx) throw new Error("canvas 2d context unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, slice.width, h);
    ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
    if (!first) pdf.addPage();
    pdf.addImage(slice.toDataURL("image/png"), "PNG", 0, 0, pageW, (h * pageW) / canvas.width);
    first = false;
    y += h;
  }
  pdf.save(fileName);
}
