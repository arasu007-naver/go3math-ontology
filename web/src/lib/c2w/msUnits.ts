// 원고 대사 그대로 쓰기: 원고 [진행]을 번호 붙은 단위로 나누고, 모델이 고른 단위 번호를 원고 글로 채운다.
// 모델은 연출(컷·beat·샷·인물·배경·imagePrompt·altText·말풍선 종류)만 정하고, 화면에 나오는 글은 모두 원고에서 온다. 외부 의존 없는 순수 함수.
import { bigTitle, boardLines, extractImages, modelManuscript, plainLines } from "./beats.ts";
import { BUBBLE_KINDS, SHOTS, type BubbleKind, type Issue, type Panel, type Storyboard } from "./types.ts";

export interface MsUnit {
  n: number; // 1부터
  kind: "line" | "direction" | "note" | "image"; // 대사 한 문장 · 지문(글로 안 나옴) · 내레이션 줄 · 원고 이미지
  speaker?: string; // line·direction
  text: string; // image 는 alt
  image?: number; // image: 원고 이미지 번호(1부터)
}

// 모델 출력: 글 대신 단위 번호
export interface UnitPanel extends Omit<Panel, "bubbles" | "narration" | "formulas" | "board"> {
  bubbles: { units: number[]; kind: BubbleKind }[];
  narration: number[];
  board?: { kind: "text" } | { kind: "image"; unit: number };
}
export interface UnitStoryboard {
  title: string;
  episodes: { no: number; panels: UnitPanel[] }[];
}

// 문장 끝(. ? ! 뒤 공백)에서 나눈다. $…$ 안은 자르지 않는다
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let cur = "";
  let math = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    cur += c;
    if (c === "$") math = !math;
    else if (!math && ".?!".includes(c) && /\s/.test(text[i + 1] ?? "")) {
      out.push(cur.trim());
      cur = "";
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

// [등장인물] 선생님(teacher), 서연(seoyeon, 학생) → 이름 → id
function speakers(lines: string[]): Map<string, string> {
  const m = new Map<string, string>();
  const l = lines.find((x) => /^\s*\[등장인물\]/.test(x));
  for (const r of (l ?? "").replace(/^\s*\[등장인물\]/, "").matchAll(/([^,()]+?)\s*\(\s*([A-Za-z][\w-]*)[^)]*\)/g)) m.set(r[1].trim(), r[2]);
  return m;
}

const HEADER = /^\s*\[(?!이미지 \d)[^\]]+\]/;
const IMAGE = /\[이미지 (\d+)(?::\s*([^\]]*))?\]/g;
const ONLY_IMAGES = /^(?:\s*\[이미지 \d+(?::[^\]]*)?\])+\s*$/; // 이미지만 있는 줄(한 줄에 여러 개도)
const SPEAKER_LINE = /^\s*([^:：\s(][^:：]{0,15}?)\s*[:：]\s*(.*)$/; // "(narration: …)" 의 narration 은 화자가 아니다
const NARRATION = /\(\s*narration\s*:\s*([^()]*)\)/gi; // 원고 템플릿이 '*' 보충 문장을 바꾼 표기. 줄 어디에 있어도 내레이션

// 줄을 글 조각과 (narration: …) 조각으로 차례대로 나눈다
function segments(body: string): { narr: boolean; s: string }[] {
  const out: { narr: boolean; s: string }[] = [];
  let at = 0;
  for (const m of body.matchAll(NARRATION)) {
    out.push({ narr: false, s: body.slice(at, m.index) }, { narr: true, s: m[1].trim() });
    at = m.index! + m[0].length;
  }
  out.push({ narr: false, s: body.slice(at) });
  return out.filter((x) => x.s.trim());
}

// 원고 [진행]의 단위. [진행]이 없거나 대사 줄이 하나도 없으면 null(원고 대사 그대로 쓰기를 하지 않는다)
export function parseUnits(manuscript?: string | null): MsUnit[] | null {
  if (!manuscript) return null;
  const lines = plainLines(modelManuscript(manuscript));
  const start = lines.findIndex((l) => l.trim() === "[진행]");
  if (start < 0) return null;
  const who = speakers(lines);
  const out: MsUnit[] = [];
  const add = (u: Omit<MsUnit, "n">) => out.push({ n: out.length + 1, ...u });
  const addText = (body: string, id: string | undefined) => {
    for (const seg of segments(body)) {
      if (seg.narr || !id) {
        add({ kind: "note", text: seg.s.trim() });
        continue;
      }
      let rest = seg.s;
      for (let d = /^\s*\(([^()]*)\)\s*/.exec(rest); d; d = /^\s*\(([^()]*)\)\s*/.exec(rest)) {
        if (d[1].trim()) add({ kind: "direction", speaker: id, text: d[1].trim() });
        rest = rest.slice(d[0].length);
      }
      for (const s of splitSentences(rest)) add({ kind: "line", speaker: id, text: s });
    }
  };
  for (const raw of lines.slice(start + 1)) {
    const l = raw.trim();
    if (!l) continue;
    if (ONLY_IMAGES.test(l)) {
      for (const img of l.matchAll(IMAGE)) add({ kind: "image", text: (img[2] ?? "").trim(), image: Number(img[1]) });
      continue;
    }
    if (HEADER.test(l)) break;
    const sp = SPEAKER_LINE.exec(l);
    const id = sp ? (who.size ? who.get(sp[1].trim()) : /^[가-힣A-Za-z]{1,10}$/.test(sp[1].trim()) ? sp[1].trim() : undefined) : undefined;
    const body = sp && id ? sp[2] : l;
    // 줄 안에 이미지 표기가 섞였으면 그 자리에서 나눈다(화자는 줄 전체로 한 번만 정한다)
    let at = 0;
    for (const img of body.matchAll(IMAGE)) {
      addText(body.slice(at, img.index), id);
      add({ kind: "image", text: (img[2] ?? "").trim(), image: Number(img[1]) });
      at = img.index! + img[0].length;
    }
    addText(body.slice(at), id);
  }
  return out.some((u) => u.kind === "line") ? out : null;
}

// 모델에게 주는 단위 목록
export function unitListText(units: MsUnit[]): string {
  return units
    .map((u) =>
      u.kind === "line" ? `U${u.n} [${u.speaker}] ${u.text}`
      : u.kind === "direction" ? `U${u.n} (지문, ${u.speaker}) ${u.text}`
      : u.kind === "note" ? `U${u.n} [내레이션] ${u.text}`
      : `U${u.n} [이미지 ${u.image}${u.text ? `: ${u.text}` : ""}]`,
    )
    .join("\n");
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const ints = (v: unknown) => Array.isArray(v) && v.every((n) => Number.isInteger(n));

export function validateUnitStoryboard(j: unknown): string | null {
  if (!isObj(j) || !isStr(j.title) || !Array.isArray(j.episodes) || !j.episodes.length) return "schema:storyboard";
  const ids = new Set<string>();
  for (const e of j.episodes) {
    if (!isObj(e) || !Array.isArray(e.panels)) return "schema:episode";
    for (const p of e.panels) {
      if (!isObj(p)) return "schema:panel";
      for (const k of ["id", "beat", "shot", "scene", "background", "imagePrompt", "altText", "aspect"]) if (!isStr(p[k])) return `schema:panel.${k}`;
      if (!SHOTS.includes(p.shot as (typeof SHOTS)[number])) return "schema:panel.shot";
      if (!Array.isArray(p.characters) || !p.characters.every((c) => isObj(c) && isStr(c.id))) return "schema:panel.characters";
      if (!Array.isArray(p.bubbles) || !p.bubbles.every((b) => isObj(b) && ints(b.units) && (b.units as number[]).length > 0 && BUBBLE_KINDS.includes(b.kind as BubbleKind))) return "schema:panel.bubbles";
      if (!ints(p.narration)) return "schema:panel.narration";
      if (!Array.isArray(p.reservedAreas)) return "schema:panel.reservedAreas";
      if (p.board !== undefined && p.board !== null) {
        const b = p.board;
        if (!isObj(b) || !["text", "image"].includes(b.kind as string)) return "schema:panel.board";
        if (b.kind === "image" && !Number.isInteger(b.unit)) return "schema:panel.board.unit";
      }
      if (ids.has(p.id as string)) return `schema:panel_id_dup:${p.id}`;
      ids.add(p.id as string);
    }
  }
  return null;
}

// 단위 번호 → 원고 글. 검사 위반은 code_check error 로 돌려준다(모델이 1회 고친다)
export function fillUnits(sb: UnitStoryboard, units: MsUnit[], manuscript: string, conceptId: number): { storyboard: Storyboard; issues: Issue[] } {
  const issues: Issue[] = [];
  const err = (panelId: string | null, detail: string) => issues.push({ panelId, severity: "error", type: "code_check", detail });
  const byN = new Map(units.map((u) => [u.n, u]));
  const images = extractImages(manuscript);
  const board = boardLines(manuscript);
  const seen = new Set<number>();
  let lastMax = 0;
  const use = (panelId: string, n: number, want: MsUnit["kind"][]): MsUnit | null => {
    const u = byN.get(n);
    if (!u) return err(panelId, `원고에 없는 단위 U${n}`), null;
    if (!want.includes(u.kind)) {
      const what = u.kind === "line" ? "대사" : u.kind === "note" ? "내레이션" : u.kind === "direction" ? "지문" : "이미지";
      const where = want.includes("line") ? "말풍선" : want.includes("note") ? "내레이션" : "이미지 판서";
      err(panelId, u.kind === "direction" ? `U${n} 은(는) 지문입니다(글로 넣지 않고 연출에만 씁니다)` : `U${n}(${what}) 은(는) ${where}에 넣을 수 없습니다`);
      return null;
    }
    if (seen.has(n)) err(panelId, `U${n} 을(를) 두 번 썼습니다`);
    seen.add(n);
    return u;
  };
  const episodes = sb.episodes.map((e, ei) => ({
    no: Number(e.no) || ei + 1,
    panels: e.panels.map((p): Panel => {
      const used = [...p.bubbles.flatMap((b) => b.units), ...p.narration, ...(p.board?.kind === "image" ? [p.board.unit] : [])];
      if (used.length && Math.min(...used) <= lastMax) err(p.id, `원고 순서와 다릅니다(앞 컷에서 U${lastMax} 까지 썼는데 이 컷에 U${Math.min(...used)})`);
      if (used.length) lastMax = Math.max(lastMax, ...used);
      const bubbles = p.bubbles.flatMap((b) => {
        const us = b.units.map((n) => use(p.id, n, ["line"])).filter((u): u is MsUnit => !!u);
        if (!us.length) return [];
        if (new Set(us.map((u) => u.speaker)).size > 1) err(p.id, `한 말풍선에 화자가 섞였습니다(${b.units.map((n) => `U${n}`).join(", ")})`);
        if (b.units.some((n, i) => i > 0 && n !== b.units[i - 1] + 1)) err(p.id, `한 말풍선의 문장은 이어진 번호여야 합니다(${b.units.map((n) => `U${n}`).join(", ")})`);
        return [{ speaker: us[0].speaker!, text: us.map((u) => u.text).join(" "), kind: b.kind }];
      });
      const notes = (p.board?.kind === "image" ? [] : p.narration).map((n) => use(p.id, n, ["note"])).filter((u): u is MsUnit => !!u);
      let boardOut: Panel["board"];
      let imageNarr: string | null = null;
      if (p.board?.kind === "image" && p.narration.length) {
        err(p.id, "이미지 판서 패널의 내레이션은 이미지 설명으로 채웁니다(원고 내레이션은 앞뒤 패널에)");
      }
      if (p.board?.kind === "text") {
        if (p.beat !== "overview") err(p.id, "글 판서는 overview 밖에 둘 수 없습니다(원고 칠판 내용만 판서합니다)");
        boardOut = { kind: "text", lines: p.beat === "overview" && board ? board : [] };
      } else if (p.board?.kind === "image") {
        const u = use(p.id, p.board.unit, ["image"]);
        const k = u?.image ?? 0;
        boardOut = { kind: "image", image: k };
        imageNarr = images[k - 1]?.alt.trim() || null;
      }
      const out: Panel = { ...(p as unknown as Panel), bubbles, narration: p.board?.kind === "image" ? imageNarr : notes.length ? notes.map((u) => u.text).join("\n") : null, formulas: [] };
      if (boardOut) out.board = boardOut;
      else delete out.board;
      return out;
    }),
  }));
  const missing = units.filter((u) => u.kind !== "direction" && !seen.has(u.n)).map((u) => `U${u.n}`);
  if (missing.length) err(null, `빠진 원고: ${missing.join(", ")}`);
  return { storyboard: { conceptId, title: bigTitle(manuscript) ?? sb.title, episodes }, issues };
}
