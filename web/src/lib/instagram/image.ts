import sharp from "sharp";
import { SLIDE_H, SLIDE_W } from "./carousel.ts";

const GAP = 24;
const MAX_BYTES = 8 * 1024 * 1024;
const MIN_H = Math.ceil(SLIDE_W / 1.91);
const MAX_H = SLIDE_H;
const WHITE = { r: 255, g: 255, b: 255 };

const scaledH = (s: { w: number; h: number }) => Math.max(1, Math.round((s.h * SLIDE_W) / s.w));

export function slideHeightFor(slides: { w: number; h: number }[][]): number {
  let max = 0;
  for (const sl of slides) {
    const t = sl.reduce((a, s) => a + scaledH(s), 0) + (sl.length > 1 ? GAP * (sl.length - 1) : 0);
    if (t > max) max = t;
  }
  return Math.min(MAX_H, Math.max(MIN_H, max));
}

export async function readPanelSize(b: Uint8Array): Promise<{ w: number; h: number }> {
  const m = await sharp(b).metadata();
  return { w: m.width ?? 1, h: m.height ?? 1 };
}

export async function composeSlide(pngs: Uint8Array[], slideH: number): Promise<Uint8Array> {
  // 패널을 가로 1080px 에 맞춰 쌓고, 높이를 넘을 때만 contain 으로 줄인다
  const parts = await Promise.all(pngs.map(async (b) => {
    const m = await readPanelSize(b);
    const h = scaledH(m);
    return { buf: await sharp(b).flatten({ background: WHITE }).resize(SLIDE_W, h).png().toBuffer(), h };
  }));
  const totalH = parts.reduce((a, p) => a + p.h, 0) + GAP * (parts.length - 1);
  let y = 0;
  const stack = await sharp({ create: { width: SLIDE_W, height: totalH, channels: 3, background: WHITE } })
    .composite(parts.map((p) => { const top = y; y += p.h + GAP; return { input: p.buf, left: 0, top }; }))
    .png()
    .toBuffer();
  let input = stack;
  let left = 0;
  let top = Math.floor((slideH - totalH) / 2);
  if (totalH > slideH) {
    const { data, info } = await sharp(stack).resize(SLIDE_W, slideH, { fit: "contain", background: WHITE }).png().toBuffer({ resolveWithObject: true });
    input = data;
    left = Math.floor((SLIDE_W - info.width) / 2);
    top = 0;
  }
  const canvas = sharp({ create: { width: SLIDE_W, height: slideH, channels: 3, background: WHITE } }).composite([{ input, left, top }]);
  const flat = await canvas.png().toBuffer();
  for (const quality of [90, 80, 70]) {
    const out = await sharp(flat).jpeg({ quality }).toBuffer();
    if (out.length <= MAX_BYTES) return new Uint8Array(out);
  }
  throw new Error("image_too_large");
}

// 캐러셀 전체: 모든 슬라이드의 패널 크기로 높이 H 를 먼저 구하고 같은 H 로 합성한다
export async function composeCarousel(all: Uint8Array[][]): Promise<{ height: number; jpgs: Uint8Array[] }> {
  const height = slideHeightFor(await Promise.all(all.map((p) => Promise.all(p.map(readPanelSize)))));
  const jpgs: Uint8Array[] = [];
  for (const pngs of all) jpgs.push(await composeSlide(pngs, height));
  return { height, jpgs };
}
