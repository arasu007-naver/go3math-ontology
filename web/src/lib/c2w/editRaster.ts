// 뷰어 편집 모드의 서버 그림 처리: 업로드 PNG 검사, 패널 편집 저장(말풍선 다시 굽기 → 덧그림 → 잘라내기), 칠판 바탕.
import sharp from "sharp";
import { cropLayer, type EditBubble } from "./editDraft.ts";
import { inlineFormulas } from "./latex.ts";
import { LAYOUT, wrapText, type PanelLayer, type PlacedBubble } from "./layout.ts";
import { boardFrameSvg, sharpRasterizer } from "./raster.ts";
import { EDIT_LIMITS } from "./editLimits.ts";

export { EDIT_LIMITS };
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// 편집기에서 내보낸 패널 그림: PNG, 폭 = 웹툰 폭, 높이 200~2,000px, 5MB 이하
export async function checkUploadPng(bytes: Uint8Array, width: number): Promise<{ height: number } | { error: string }> {
  if (bytes.length > EDIT_LIMITS.maxBytes) return { error: `그림이 ${EDIT_LIMITS.maxBytes / 1024 / 1024}MB 를 넘습니다.` };
  if (bytes.length < 8 || PNG_SIG.some((b, i) => bytes[i] !== b)) return { error: "PNG 그림이 아닙니다." };
  let m: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    m = await sharp(bytes).metadata();
  } catch {
    return { error: "PNG 그림을 읽을 수 없습니다." };
  }
  if (m.format !== "png" || !m.width || !m.height) return { error: "PNG 그림을 읽을 수 없습니다." };
  if (m.width !== width) return { error: `그림 폭 ${m.width}px 이 웹툰 폭 ${width}px 과 다릅니다.` };
  if (m.height < EDIT_LIMITS.minHeight || m.height > EDIT_LIMITS.maxHeight) return { error: `그림 높이 ${m.height}px 이 ${EDIT_LIMITS.minHeight}~${EDIT_LIMITS.maxHeight}px 밖입니다.` };
  return { height: m.height };
}

// 편집기에서 옮긴·고친 말풍선을 합성용으로: 상자 폭에 맞춰 줄바꿈, 글꼴 28→22, 그래도 넘치면 상자를 아래로 키운다(placeBubbles 와 같은 규칙)
export function placeEditBubble(b: EditBubble): PlacedBubble {
  const rect = { x: Math.round(b.rect.x), y: Math.round(b.rect.y), w: Math.round(b.rect.w), h: Math.round(b.rect.h) };
  const inner = Math.max(1, rect.w - LAYOUT.pad * 2);
  let font: number = LAYOUT.font;
  let lines = wrapText(b.text, inner, font);
  const need = () => lines.length * font * LAYOUT.lineHeight + LAYOUT.pad * 2;
  while (need() > rect.h && font > LAYOUT.minFont) {
    font -= 1;
    lines = wrapText(b.text, inner, font);
  }
  if (need() > rect.h) rect.h = Math.ceil(need());
  return { speaker: b.speaker, kind: b.kind, text: b.text, latex: inlineFormulas(b.text), rect, lines, fontSize: font };
}

// 패널 편집 저장. raw(말풍선 없는 원본)가 있으면 원본 + 새 말풍선을 굽고, 없으면 기존 합성 그림(composed)을 바탕으로 쓴다(말풍선은 다시 굽지 않음).
// 덧그림(투명 PNG, 원본 패널 크기)을 얹고 위·아래를 잘라낸다. 층은 cropLayer 로 옮긴다.
export async function rebakePanel(o: { raw: Uint8Array | null; composed?: Uint8Array; base: PanelLayer; bubbles: EditBubble[]; overlay: Uint8Array | null; crop: { top: number; bottom: number } }): Promise<{ png: Uint8Array; layer: PanelLayer; height: number }> {
  const { width: w, height: h } = o.base;
  const top = Math.round(o.crop.top), bottom = Math.round(o.crop.bottom);
  if (top < 0 || bottom < 0 || h - top - bottom < EDIT_LIMITS.minHeight) throw new Error(`잘라낸 뒤 높이가 ${EDIT_LIMITS.minHeight}px 보다 작습니다.`);
  if (o.overlay) {
    const m = await sharp(o.overlay).metadata();
    if (m.width !== w || m.height !== h) throw new Error(`덧그림 크기 ${m.width}×${m.height} 이 패널 ${w}×${h} 와 다릅니다.`);
  }
  let layer: PanelLayer;
  let baked: Uint8Array;
  if (o.raw) {
    // 잘라낼 영역에 걸친 말풍선은 남는 영역 안으로 옮겨 굽는다(완전히 밖이면 빼고) — 그림과 cropLayer 결과가 같은 자리
    const lo = top, hi = h - bottom;
    const bubbles = o.bubbles
      .map(placeEditBubble)
      .filter((b) => b.rect.y + b.rect.h > lo && b.rect.y < hi)
      .map((b) => ({ ...b, rect: { ...b.rect, y: Math.min(Math.max(b.rect.y, lo), Math.max(hi - b.rect.h, lo)) } }));
    layer = { ...o.base, bubbles };
    baked = (await sharpRasterizer().composePanel(o.raw, layer)).png;
  } else {
    if (!o.composed) throw new Error("원본 그림도 합성 그림도 없습니다.");
    layer = o.base;
    baked = new Uint8Array(await sharp(o.composed).resize(w, h, { fit: "cover" }).png().toBuffer());
  }
  let img = sharp(baked);
  if (o.overlay) img = sharp(await img.composite([{ input: Buffer.from(o.overlay), top: 0, left: 0 }]).png().toBuffer());
  const png = new Uint8Array(await img.extract({ left: 0, top, width: w, height: h - top - bottom }).png().toBuffer());
  return { png, layer: cropLayer(layer, { top, bottom }, h, o.raw ? "move" : "drop"), height: h - top - bottom };
}

// 편집기 JSON 이 상한을 넘으면 사람이 읽을 오류, 아니면 null
export function jsonTooBig(v: unknown, label: string): string | null {
  const n = JSON.stringify(v ?? null).length;
  return n > EDIT_LIMITS.maxJsonChars ? `${label} 데이터가 ${(n / 1e6).toFixed(1)}MB 로 너무 큽니다(최대 ${EDIT_LIMITS.maxJsonChars / 1e6}MB). 수식 그림이나 획을 줄여 주세요.` : null;
}

// 판서 모달의 바탕: 작업 판서 패널과 같은 칠판(나무 테두리 + 초록 칠판)
export async function boardBackgroundPng(width: number, height: number): Promise<Uint8Array> {
  return new Uint8Array(await sharp(Buffer.from(boardFrameSvg(width, height, ""))).png().toBuffer());
}
