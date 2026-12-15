// 원고 템플릿별 beat 구성(default·순서·열거). 외부 의존 없는 순수 함수.
import { BEATS, LIST_BEATS, STEP_BEATS, type BeatKind, type Storyboard } from "./types.ts";

export type Template = "default" | "steps" | "list";
export interface BeatSpec {
  template: Template;
  beats: readonly BeatKind[];
  count: number; // 원고에서 센 단계·항목 수. 0 이면 개수 검사를 하지 않는다
  images: BoardImage[]; // 원고의 이미지(나온 순서, 같은 src 는 한 번). 이미지 k(1부터)마다 이미지 판서 패널 1개
  optional?: readonly BeatKind[]; // 없어도 되는 beat(원고 대사 그대로 쓰기: 원고에 정리 대사가 없을 수 있어 recap)
}
export interface BoardImage {
  src: string;
  alt: string;
}

export const DEFAULT_SPEC: BeatSpec = { template: "default", beats: BEATS, count: 0, images: [] };

// 순서·열거의 단위 beat(step·item). default 는 없다
export const unitBeat = (spec: BeatSpec): "step" | "item" | null => (spec.template === "steps" ? "step" : spec.template === "list" ? "item" : null);

// beat 마다 한 줄 목적(지시문에 넣는다)
export const BEAT_GUIDE: Record<BeatKind, string> = {
  situation: "처음 겪는 상황에 학생들이 당황하고, 대제목([대제목] 줄)의 해결책을 선생님께 묻는 장면",
  hook: "개념이 왜 필요한지 궁금하게 만드는 도입 장면",
  intuition: "그림·비유로 감을 잡는 장면",
  definition: "정확한 정의와 식",
  example: "정의를 적용한 예제 풀이",
  misconception: "흔한 오해(wrong)와 바로잡은 이해(right)",
  summary_quiz: "요약과 확인 문제(items: q·a)",
  overview: "선생님이 전체 흐름(모든 단계·항목)을 칠판에 판서하는 장면. 판서는 board 패널(kind text)로 만든다",
  step: "학생이 한 단계의 세부 진행을 구체적으로 묻고 선생님이 답한다: 무엇을, 왜, 어떻게 하는지와 짧은 적용. index 는 단계 번호, title 은 단계 이름",
  item: "한 항목을 다룬다: 무엇인지, 언제 쓰는지, 짧은 적용 장면. index 는 항목 번호, title 은 항목 이름",
  recap: "전체 흐름을 다시 짚는 마무리",
};

const HEADER = /^\[템플릿\]\s*(순서|열거)\s*$/;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " " };
// 원고(HTML 또는 MD 텍스트)를 평문 줄로 바꾼다. HTML 태그가 보일 때만 태그를 다룬다(수식의 a<b, c>d 를 태그로 보지 않게):
// 블록 끝·<br> 은 줄바꿈, <li> 는 "- " 목록 줄, 나머지는 태그 모양(<이름 …>)만 지우고 엔티티를 복원한다
const HTML_HINT = /<\/?(?:p|div|br|li|ul|ol|img|h[1-6]|span|strong|em|b|i|u|table|tr|td|th|blockquote|section|article)\b[^<>]*>/i;
const TAG = /<\/?[a-z][a-z0-9-]*(?:\s(?:[^<>"']|"[^"]*"|'[^']*')*)?\/?>/gi;
export function plainLines(manuscript: string): string[] {
  const text = manuscript.replace(/\r\n?/g, "\n");
  if (!HTML_HINT.test(text)) return text.split("\n");
  return text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li\b[^<>]*>/gi, "\n- ")
    .replace(/<\/(p|div|h[1-6]|ul|ol|tr|blockquote)\s*>/gi, "\n")
    .replace(TAG, "")
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, e: string) => ENTITIES[e])
    .split("\n");
}

export function detectTemplate(manuscript?: string | null): Template {
  const first = manuscript ? plainLines(manuscript).find((l) => l.trim() !== "")?.trim() : undefined;
  const m = first ? HEADER.exec(first) : null;
  return m ? (m[1] === "순서" ? "steps" : "list") : "default";
}

// [대제목](또는 [대주제]·[대주체]) 줄의 값(없거나 비면 null)
const TITLE = /^\s*\[(?:대제목|대주제|대주체)\]\s*/; // 대주체: 원고에 실제로 쓰인 오타
export function bigTitle(manuscript?: string | null): string | null {
  const l = manuscript ? plainLines(manuscript).find((x) => TITLE.test(x)) : undefined;
  const v = l?.replace(TITLE, "").trim();
  return v ? v : null;
}

// [칠판 내용] 다음 줄부터 다음 [머리줄] 전까지의 줄(앞뒤 공백 제거). 맨 앞 빈 줄은 건너뛰고, 줄이 나온 뒤 빈 줄에서 멈춘다
function boardBlock(lines: string[]): string[] | null {
  const start = lines.findIndex((l) => l.trim() === "[칠판 내용]");
  if (start < 0) return null;
  const out: string[] = [];
  for (const l of lines.slice(start + 1)) {
    const t = l.trim();
    if (t.startsWith("[")) break;
    if (!t) {
      if (out.length) break;
      continue;
    }
    out.push(t);
  }
  return out;
}

// 순서·열거 원고의 overview 판서 줄: 대제목(있으면) + [칠판 내용] 줄 그대로. default 원고나 칠판 내용이 없으면 null
export function boardLines(manuscript?: string | null): string[] | null {
  if (!manuscript || detectTemplate(manuscript) === "default") return null;
  const block = boardBlock(plainLines(manuscript));
  if (!block?.length) return null;
  const title = bigTitle(manuscript);
  return title ? [title, ...block] : block;
}

// 모델이 쓴 overview 글 판서(첫 번째)를 원고의 대제목·칠판 내용으로 바꾼다. 모델이 항목을 고쳐 쓰는 일을 막는다. 바꿀 게 없으면 입력을 그대로 돌려준다
export function pinOverviewBoard(sb: Storyboard, manuscript?: string | null): Storyboard {
  const lines = boardLines(manuscript);
  if (!lines) return sb;
  const out = structuredClone(sb);
  const p = out.episodes.flatMap((e) => e.panels).find((x) => x.beat === "overview" && x.board?.kind === "text");
  if (!p) return sb;
  p.board = { ...p.board!, lines };
  return out;
}

// 모델 작성 경로: 이미지 판서 패널의 내레이션을 원고 이미지의 alt 로 두고 caption 을 지운다. 바꿀 게 없으면 입력을 그대로 돌려준다
export function pinImageNarration(sb: Storyboard, manuscript?: string | null): Storyboard {
  const images = extractImages(manuscript);
  const target = (p: Storyboard["episodes"][number]["panels"][number]) => p.board?.kind === "image" && Number.isInteger(p.board.image) && p.board.image! >= 1 && p.board.image! <= images.length;
  if (!sb.episodes.some((e) => e.panels.some(target))) return sb;
  const out = structuredClone(sb);
  for (const p of out.episodes.flatMap((e) => e.panels)) {
    if (!target(p)) continue;
    p.narration = images[p.board!.image! - 1].alt.trim() || null;
    delete p.board!.caption;
  }
  return out;
}

export function countUnits(manuscript: string, t: Template): number {
  const lines = plainLines(manuscript);
  if (t === "steps") {
    const nums = new Set<number>();
    for (const l of lines) {
      const m = /^\s*(\d+)\s*단계\s*[:：.]/.exec(l);
      if (m) nums.add(Number(m[1]));
    }
    return nums.size;
  }
  if (t === "list") {
    // [칠판 내용] 다음 줄부터 다음 [머리줄] 전까지. 맨 앞 빈 줄은 건너뛰고, 항목이 나온 뒤 빈 줄에서 멈춘다
    const start = lines.findIndex((l) => l.trim() === "[칠판 내용]");
    if (start < 0) return 0;
    let n = 0;
    for (const l of lines.slice(start + 1)) {
      if (l.trim().startsWith("[")) break;
      if (l.trim() === "") {
        if (n) break;
        continue;
      }
      if (/^\s*(?:[-•*]|\d+[.)])\s+/.test(l)) n++;
    }
    return n;
  }
  return 0;
}

// 이미지 태그: <img ... src="..." alt="..."> 와 ![alt](src "title")
// <img …> 는 따옴표 안의 > 를 건너뛰고, md 주소는 괄호 한 겹까지 허용한다
const IMG_RE = /<img\b(?:[^>"']|"[^"]*"|'[^']*')*>|!\[([^\]]*)\]\(\s*((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\s*\)/gi;
const attr = (tag: string, name: string) => new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
const decode = (v: string) => v.replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, e: string) => ENTITIES[e]);

export function imageMatches(manuscript: string): { start: number; end: number; img: BoardImage }[] {
  const out: { start: number; end: number; img: BoardImage }[] = [];
  for (const m of manuscript.matchAll(IMG_RE)) {
    let img: BoardImage | null = null;
    if (m[0].startsWith("<")) {
      // data-src 같은 속성 이름에 걸리지 않게 공백 뒤의 src·alt 만 본다
      const s = attr(m[0], "src");
      const a = attr(m[0], "alt");
      const src = s ? (s[1] ?? s[2] ?? s[3] ?? "") : "";
      if (src) img = { src: decode(src), alt: decode(a ? (a[1] ?? a[2] ?? a[3] ?? "") : "") };
    } else img = { src: m[2], alt: m[1] };
    if (img) out.push({ start: m.index!, end: m.index! + m[0].length, img });
  }
  return out;
}

export function extractImages(manuscript?: string | null): BoardImage[] {
  const seen = new Map<string, BoardImage>();
  for (const { img } of manuscript ? imageMatches(manuscript) : []) if (!seen.has(img.src)) seen.set(img.src, img);
  return [...seen.values()];
}

// 모델에게 보낼 원고: 이미지 태그를 [이미지 k: alt] 로 바꾼다(주소는 보내지 않는다)
export function modelManuscript(manuscript: string): string {
  const order = extractImages(manuscript).map((i) => i.src);
  let out = "";
  let at = 0;
  for (const { start, end, img } of imageMatches(manuscript)) {
    out += manuscript.slice(at, start) + `[이미지 ${order.indexOf(img.src) + 1}${img.alt ? `: ${img.alt}` : ""}]`;
    at = end;
  }
  return out + manuscript.slice(at);
}

export function beatSpec(manuscript?: string | null): BeatSpec {
  const template = detectTemplate(manuscript);
  const images = extractImages(manuscript);
  if (template === "default") return images.length ? { ...DEFAULT_SPEC, images } : DEFAULT_SPEC;
  const progress = plainLines(manuscript ?? "").some((l) => l.trim() === "[진행]"); // [진행]이 있으면 대사를 그대로 쓰므로 recap 대사가 없을 수 있다
  return { template, beats: template === "steps" ? STEP_BEATS : LIST_BEATS, count: countUnits(manuscript ?? "", template), images, ...(progress ? { optional: ["recap"] as const } : {}) };
}
