// 편집기 글꼴(서버·브라우저 공용). student-web src/components/math/mathFonts.ts 의 MATH_FORM_FONTS 9종을 복사해 왔다(공용 패키지로 빼지 않는다).
// buildFontFaceCss·getFontEmbedCss 는 브라우저에서만 부른다.

export type FontFace = { family: string; url: string; format: "woff" | "woff2"; unicodeRange?: string; weight?: string };
// serverFamily: 서버(fontconfig)에 등록된 이름. 없으면 value 를 그대로 쓴다
export type EditorFont = { value: string; label: string; faces: FontFace[]; serverFamily?: string };

const JSDELIVR = "https://fastly.jsdelivr.net/gh/projectnoonnu";
const NOTO = "https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-kr@latest";

export const DEFAULT_EDITOR_FONT = '"Noto Sans KR", sans-serif';

// 노트 모달의 나눔손글씨 펜: next/font 가 내므로 faces 가 비어 있다. 실제 CSS family(해시 이름)는 브라우저에서 setHandwritingFamily 로 알린다.
export const HANDWRITING_FONT = "NanumPenScript";
let handwritingCss: string = HANDWRITING_FONT;
export function setHandwritingFamily(css: string) {
  handwritingCss = css;
}

export const EDITOR_FONTS: EditorFont[] = [
  {
    value: DEFAULT_EDITOR_FONT,
    label: "구글 폰트",
    faces: [
      { family: "Noto Sans KR", url: `${NOTO}/korean-400-normal.woff2`, format: "woff2", weight: "400" },
      {
        family: "Noto Sans KR",
        url: `${NOTO}/latin-400-normal.woff2`,
        format: "woff2",
        weight: "400",
        unicodeRange: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
      },
    ],
    serverFamily: "Noto Sans KR",
  },
  { value: "ANDONG264TTF", label: "안동 이육사체", faces: [{ family: "ANDONG264TTF", url: `${JSDELIVR}/2502-1@1.0/ANDONG264TTF.woff2`, format: "woff2" }] },
  { value: "HakgyoansimBadasseugiTTF-L", label: "학교 받아쓰기체", faces: [{ family: "HakgyoansimBadasseugiTTF-L", url: `${JSDELIVR}/2408-5@1.0/HakgyoansimBadasseugiTTF-L.woff2`, format: "woff2" }] },
  { value: "KyoboHand", label: "교보 2019", faces: [{ family: "KyoboHand", url: `${JSDELIVR}/noonfonts_20-04@1.0/KyoboHand.woff`, format: "woff" }] },
  { value: "Dokrip", label: "독립체", faces: [{ family: "Dokrip", url: `${JSDELIVR}/noonfonts_twelve@1.1/Dokrip.woff`, format: "woff" }] },
  { value: "ChosunGs", label: "조선궁서체", faces: [{ family: "ChosunGs", url: `${JSDELIVR}/noonfonts_20-04@1.0/ChosunGs.woff`, format: "woff" }] },
  { value: "HakgyoansimChilpanjiugaeTTF-B", label: "칠판지우개", faces: [{ family: "HakgyoansimChilpanjiugaeTTF-B", url: `${JSDELIVR}/2408-5@1.0/HakgyoansimChilpanjiugaeTTF-B.woff2`, format: "woff2" }] },
  { value: "GangwonEdu_OTFBoldA", label: "강원교육모두체", faces: [{ family: "GangwonEdu_OTFBoldA", url: `${JSDELIVR}/noonfonts_2201-2@1.0/GangwonEdu_OTFBoldA.woff`, format: "woff" }] },
  { value: "GapyeongHanseokbong", label: "가평 한석봉체", faces: [{ family: "GapyeongHanseokbong", url: "/fonts/GapyeongHanseokbong.woff2", format: "woff2" }] },
  { value: HANDWRITING_FONT, label: "나눔손글씨 펜", faces: [] },
];

export const EDITOR_FONT_VALUES = EDITOR_FONTS.map((f) => f.value) as [string, ...string[]];

export const isEditorFont = (v: unknown): v is string => typeof v === "string" && EDITOR_FONT_VALUES.includes(v);

// 브라우저 CSS font-family 값(나눔손글씨 펜은 next/font 의 실제 family)
export const cssFamilyOf = (value: string): string => (value === HANDWRITING_FONT ? handwritingCss : value);
// CSS font-family 값(fabric 객체에 저장된 것)에서 선택 값으로
export function valueOfCss(css: string | undefined | null): string {
  if (!css) return DEFAULT_EDITOR_FONT;
  const hit = EDITOR_FONTS.find((f) => f.value === css || cssFamilyOf(f.value) === css);
  if (hit) return hit.value;
  return css.includes("Noto Sans KR") ? DEFAULT_EDITOR_FONT : css;
}
// 말풍선·칠판 글에 쓸 첫 family 이름(서버 SVG font-family 의 앞)
export function serverFamilyOf(value: string | undefined): string | null {
  const f = EDITOR_FONTS.find((x) => x.value === value);
  return f ? (f.serverFamily ?? f.value) : null;
}
// 글꼴 로드에 쓰는 family(따옴표 포함 가능)
export const fontLoadFamily = (value: string): string => {
  const css = cssFamilyOf(value);
  return /^[\w-]+$/.test(css) ? `"${css}"` : css;
};

const faceCss = (f: FontFace, src: string) =>
  `@font-face{font-family:"${f.family}";src:url("${src}") format("${f.format}");font-weight:${f.weight ?? "normal"};font-style:normal;${f.unicodeRange ? `unicode-range:${f.unicodeRange};` : ""}font-display:swap;}`;

/** 미리보기용 @font-face (원래 URL) */
export function buildFontFaceCss(): string {
  return EDITOR_FONTS.flatMap((f) => f.faces.map((face) => faceCss(face, face.url))).join("\n");
}

// 문서에 @font-face <style> 을 한 번만 넣는다(브라우저)
export function ensureFontStyle(): void {
  if (typeof document === "undefined" || document.getElementById("c2w-editor-fonts")) return;
  const el = document.createElement("style");
  el.id = "c2w-editor-fonts";
  el.textContent = buildFontFaceCss();
  document.head.appendChild(el);
}

// 고른 글꼴이 내려받아질 때까지 기다린다(글 폭이 맞게). 실패해도 진행한다
export async function loadEditorFont(value: string): Promise<void> {
  ensureFontStyle();
  try {
    await document.fonts?.load(`40px ${fontLoadFamily(value)}`, "가A");
  } catch {
    // 글꼴을 못 받아도 대체 글꼴로 계속
  }
}

const embedCache = new Map<string, Promise<string>>();
const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
async function faceEmbedCss(face: FontFace): Promise<string> {
  const url = new URL(face.url, document.baseURI).href;
  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) throw new Error(`폰트 요청 실패: ${res.status} ${url}`);
  return faceCss(face, await blobToDataUrl(await res.blob()));
}
/** 캡처(html-to-image)용: 고른 글꼴의 @font-face 를 data URL 로 바꾼 CSS. faces 가 없으면 빈 문자열 */
export function getFontEmbedCss(value: string): Promise<string> {
  const font = EDITOR_FONTS.find((f) => f.value === value);
  if (!font || !font.faces.length) return Promise.resolve("");
  let cached = embedCache.get(value);
  if (!cached) {
    cached = Promise.all(font.faces.map(faceEmbedCss)).then((p) => p.join("\n"));
    embedCache.set(value, cached);
    cached.catch(() => embedCache.delete(value));
  }
  return cached;
}
