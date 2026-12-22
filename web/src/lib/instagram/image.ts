import sharp from "sharp";
import { SLIDE_H, SLIDE_W } from "./carousel.ts";

const MARGIN = 40;
const GAP = 24;
const MAX_BYTES = 8 * 1024 * 1024;
const INNER_W = SLIDE_W - MARGIN * 2;
const INNER_H = SLIDE_H - MARGIN * 2;
const WHITE = { r: 255, g: 255, b: 255 };

export async function composeSlide(pngs: Uint8Array[]): Promise<Uint8Array> {
  // 패널을 안쪽 폭에 맞춰 세로로 쌓은 뒤 전체를 안쪽 영역에 contain 으로 맞춘다
  const metas = await Promise.all(pngs.map(async (b) => {
    const m = await sharp(b).metadata();
    return { b, w: m.width ?? 1, h: m.height ?? 1 };
  }));
  const maxW = Math.max(...metas.map((m) => m.w));
  const parts = await Promise.all(metas.map(async (m) => {
    const w = maxW;
    const h = Math.max(1, Math.round((m.h * maxW) / m.w));
    return { buf: await sharp(m.b).flatten({ background: WHITE }).resize(w, h).png().toBuffer(), h };
  }));
  const totalH = parts.reduce((a, p) => a + p.h, 0) + GAP * (parts.length - 1);
  let y = 0;
  const stack = await sharp({ create: { width: maxW, height: totalH, channels: 3, background: WHITE } })
    .composite(parts.map((p) => { const top = y; y += p.h + GAP; return { input: p.buf, left: 0, top }; }))
    .png()
    .toBuffer();
  const fitted = await sharp(stack).resize(INNER_W, INNER_H, { fit: "contain", background: WHITE }).png().toBuffer();
  const canvas = sharp({ create: { width: SLIDE_W, height: SLIDE_H, channels: 3, background: WHITE } }).composite([{ input: fitted, left: MARGIN, top: MARGIN }]);
  const flat = await canvas.png().toBuffer();
  for (const quality of [90, 80, 70]) {
    const out = await sharp(flat).jpeg({ quality }).toBuffer();
    if (out.length <= MAX_BYTES) return new Uint8Array(out);
  }
  throw new Error("image_too_large");
}
