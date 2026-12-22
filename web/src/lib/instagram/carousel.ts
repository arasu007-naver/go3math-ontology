// 인스타그램 캐러셀 계획(순수 로직): 패널 → 슬라이드 묶음, 캡션 검사. DB·@/·server-only 를 쓰지 않는다.
export const SLIDE_W = 1080;
export const SLIDE_H = 1350;
export const MAX_SLIDES = 20;
export const MAX_PANELS = 60;
export const CAPTION_MAX = 2200;
export const HASHTAG_MAX = 30;
export const ALT_MAX = 1000;

export type PlanPanel = { id: string; composedKey: string | null; altText?: string | null };
export type Slide = { panelIds: string[]; keys: string[]; alt: string };
export type PlanCode = "too_many_panels" | "missing_panel_image" | "no_panels";

export class PlanError extends Error {
  code: PlanCode;
  constructor(code: PlanCode) {
    super(PLAN_MESSAGES[code]);
    this.name = "PlanError";
    this.code = code;
  }
}

export const PLAN_MESSAGES: Record<PlanCode, string> = {
  too_many_panels: `패널이 ${MAX_PANELS}개를 넘어 게시물 1개로 올릴 수 없습니다`,
  missing_panel_image: "패널 그림이 없는 패널이 있어 게시할 수 없습니다",
  no_panels: "게시할 패널이 없습니다",
};

export function planSlides(panels: PlanPanel[]): Slide[] {
  const n = panels.length;
  if (n === 0) throw new PlanError("no_panels");
  if (n > MAX_PANELS) throw new PlanError("too_many_panels");
  if (panels.some((p) => !p.composedKey)) throw new PlanError("missing_panel_image");
  const k = n <= MAX_SLIDES ? 1 : Math.ceil(n / MAX_SLIDES);
  const out: Slide[] = [];
  for (let i = 0; i < n; i += k) {
    const g = panels.slice(i, i + k);
    out.push({
      panelIds: g.map((p) => p.id),
      keys: g.map((p) => p.composedKey as string),
      alt: g.map((p) => p.altText ?? "").filter(Boolean).join(" / ").slice(0, ALT_MAX),
    });
  }
  return out;
}

export function defaultCaption(title: string, suffix: string | undefined = process.env.INSTAGRAM_CAPTION_SUFFIX): string {
  const s = suffix?.trim();
  return s ? `${title}\n\n${s}` : title;
}

export function validateCaption(input: string): { ok: boolean; error?: string } {
  const s = input.trim();
  if (!s) return { ok: false, error: "캡션을 입력하세요." };
  if (s.length > CAPTION_MAX) return { ok: false, error: `캡션은 ${CAPTION_MAX}자 이하여야 합니다.` };
  const tags = s.match(/#[^\s#]+/g)?.length ?? 0;
  if (tags > HASHTAG_MAX) return { ok: false, error: `해시태그는 ${HASHTAG_MAX}개 이하여야 합니다.` };
  return { ok: true };
}
