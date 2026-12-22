import { checkLatex, inlineFormulas, toLatex } from "./latex.ts";
import { DEFAULT_SPEC, unitBeat, type BeatSpec } from "./beats.ts";
import { BUBBLE_KINDS, ISSUE_TYPES, SHOTS, type BeatKind, type Issue, type Outline, type Panel, type Storyboard, type Verification } from "./types.ts";

// §5·§6·§7 코드 검증. 스키마 검사는 오류 문자열(재요청 사유)을, 코드 검사는 Issue[] 를 돌려준다.
export const PANEL_RANGE = { min: 12, max: 24 }; // D1: 1화 12~24컷
export const MAX_EPISODES = 3;
export const MAX_BUBBLES = 3;
// §9.2 이미지 모델이 지원하는 비율
export const ASPECTS = ["1:1", "4:3", "3:2", "16:9", "4:5"]; // 인스타그램 게시물 허용 범위(PANEL_RATIO) 안의 비율만

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const strArr = (v: unknown) => Array.isArray(v) && v.every(isStr);

// beat 가 템플릿 목록의 순서를 지키고 모두 있는지(같은 beat 가 이어서 여러 번 나오는 것은 허용).
// 순서·열거는 step·item 의 index 도 본다: 1..N 이 모두 있어야 하고(순서는 감소 금지), 원고 개수(count)와 같아야 한다.
export function beatOrderError(kinds: string[], spec: BeatSpec = DEFAULT_SPEC, indices: unknown[] = []): string | null {
  const beats = spec.beats as readonly string[];
  let last = -1;
  for (const k of kinds) {
    const i = beats.indexOf(k);
    if (i < 0) return `schema:beat_kind:${k}`;
    if (i < last) return `beat_order:${k}`;
    last = i;
  }
  const missing = beats.filter((b) => !kinds.includes(b) && !spec.optional?.includes(b as BeatKind));
  if (missing.length) return `beat_missing:${missing.join(",")}`;
  if (spec.template === "default") return null;
  const unit = unitBeat(spec)!;
  const idx = kinds.flatMap((k, i) => (k === unit ? [indices[i]] : []));
  if (!idx.every((n) => Number.isInteger(n) && (n as number) >= 1)) return `beat_index:${unit} 에 index(1 이상 정수)가 없다`;
  const nums = idx as number[];
  if (spec.template === "steps" && nums.some((n, i) => i > 0 && n < nums[i - 1])) return `beat_index:${unit} 번호가 줄어든다(${nums.join(",")})`;
  const again = nums.find((n, i) => i > 0 && n !== nums[i - 1] && nums.slice(0, i - 1).includes(n));
  if (again !== undefined) return `beat_index:${unit} ${again} 이(가) 떨어져서 다시 나온다(한 ${unit} 의 컷은 이어서)`;
  const max = Math.max(...nums);
  const distinct = new Set(nums).size;
  if (max > distinct) {
    // 1..max 중 빠진 번호가 있다. 아주 큰 번호에도 배열을 만들지 않도록 앞쪽 몇 개만 적는다
    const gap: number[] = [];
    for (let n = 1; n <= max && gap.length < 5; n++) if (!nums.includes(n)) gap.push(n);
    return `beat_index:${unit} ${gap.join(",")}${max - distinct > gap.length ? " 등" : ""} 이(가) 없다`;
  }
  if (spec.count > 0 && max !== spec.count) return `beat_count:${max}/${spec.count}`;
  return null;
}

export function validateOutline(j: unknown, spec: BeatSpec = DEFAULT_SPEC): string | null {
  if (!isObj(j)) return "schema:outline";
  if (!strArr(j.learningGoals)) return "schema:learningGoals";
  if (!Array.isArray(j.beats) || !j.beats.every((b) => isObj(b) && isStr(b.kind) && (b.sources === undefined || strArr(b.sources)))) return "schema:beats";
  if (j.prereqRecap !== undefined && !strArr(j.prereqRecap)) return "schema:prereqRecap";
  if (j.episodeCount !== undefined && !(Number.isInteger(j.episodeCount) && (j.episodeCount as number) >= 1 && (j.episodeCount as number) <= MAX_EPISODES)) return "schema:episodeCount";
  const beats = j.beats as { kind: string; index?: unknown }[];
  return beatOrderError(beats.map((b) => b.kind), spec, beats.map((b) => b.index));
}

export const normalizeOutline = (j: unknown): Outline => {
  const o = j as Outline;
  return { learningGoals: o.learningGoals, beats: o.beats.map((b) => ({ ...b, sources: b.sources ?? [] })), prereqRecap: o.prereqRecap ?? [], episodeCount: o.episodeCount ?? 1 };
};

function panelSchemaError(p: unknown): string | null {
  if (!isObj(p)) return "schema:panel";
  for (const k of ["id", "beat", "shot", "scene", "background", "imagePrompt", "altText", "aspect"]) if (!isStr(p[k])) return `schema:panel.${k}`;
  if (!SHOTS.includes(p.shot as (typeof SHOTS)[number])) return "schema:panel.shot";
  if (!Array.isArray(p.characters) || !p.characters.every((c) => isObj(c) && isStr(c.id))) return "schema:panel.characters";
  if (!Array.isArray(p.bubbles) || !p.bubbles.every((b) => isObj(b) && isStr(b.speaker) && isStr(b.text) && BUBBLE_KINDS.includes(b.kind as (typeof BUBBLE_KINDS)[number]))) return "schema:panel.bubbles";
  if (!Array.isArray(p.formulas) || !p.formulas.every((f) => isObj(f) && isStr(f.latex))) return "schema:panel.formulas";
  if (!Array.isArray(p.reservedAreas)) return "schema:panel.reservedAreas";
  if (p.narration !== null && p.narration !== undefined && !isStr(p.narration)) return "schema:panel.narration";
  if (p.board !== undefined && p.board !== null) {
    const b = p.board;
    if (!isObj(b) || !["text", "image"].includes(b.kind as string)) return "schema:panel.board";
    if (b.lines !== undefined && !strArr(b.lines)) return "schema:panel.board.lines";
    if (b.image !== undefined && typeof b.image !== "number") return "schema:panel.board.image";
  }
  return null;
}

export function validateStoryboard(j: unknown): string | null {
  if (!isObj(j) || !isStr(j.title) || !Array.isArray(j.episodes) || !j.episodes.length) return "schema:storyboard";
  if (j.episodes.length > MAX_EPISODES) return "schema:episodes_max";
  const ids = new Set<string>();
  for (const e of j.episodes) {
    if (!isObj(e) || !Array.isArray(e.panels)) return "schema:episode";
    for (const p of e.panels) {
      const err = panelSchemaError(p);
      if (err) return err;
      const id = (p as Panel).id;
      if (ids.has(id)) return `schema:panel_id_dup:${id}`;
      ids.add(id);
    }
  }
  return null;
}

// 수식 backtick·AsciiMath 를 LaTeX 로 맞추고 기본값을 채운다. 변환 실패는 원문 유지(code_check 에서 error)
export function normalizeStoryboard(j: unknown, conceptId: number): { storyboard: Storyboard; unconverted: number } {
  const sb = structuredClone(j) as Storyboard;
  let unconverted = 0;
  sb.conceptId = conceptId;
  sb.episodes.forEach((e, ei) => {
    e.no = Number(e.no) || ei + 1;
    for (const p of e.panels) {
      p.narration = p.narration ?? null;
      p.characters = p.characters.map((c) => ({ ...c, expression: c.expression ?? "neutral" }));
      p.formulas = p.formulas.map((f) => {
        const t = toLatex(f.latex);
        if (!t.converted && checkLatex(f.latex)) unconverted++;
        return { ...f, latex: t.converted ? t.latex : f.latex, x: Number(f.x ?? 0.5), y: Number(f.y ?? 0.5) };
      });
    }
  });
  return { storyboard: sb, unconverted };
}

export const allPanels = (sb: Storyboard): Panel[] => sb.episodes.flatMap((e) => e.panels);

// imagePrompt 에 글자·수식이 들어가면 안 된다(§6): $, LaTeX 명령, 숫자 나열·등식
const PROMPT_MATH = /\$|\\[a-zA-Z]+|\d[\s.,]*[\d=+\-*/^]|[=^]|\b[a-z]\s*\(\s*[a-z]\s*\)/;

// §7.5 코드 검사(모델과 별개)
export function codeCheck(sb: Storyboard, spec: BeatSpec = DEFAULT_SPEC): Issue[] {
  const issues: Issue[] = [];
  const err = (panelId: string | null, detail: string, severity: Issue["severity"] = "error") => issues.push({ panelId, severity, type: "code_check", detail });
  const panels = allPanels(sb);
  if (panels.length < PANEL_RANGE.min || panels.length > PANEL_RANGE.max * sb.episodes.length) err(null, `패널 수 ${panels.length} (범위 ${PANEL_RANGE.min}~${PANEL_RANGE.max}/화)`);
  const order = beatOrderError(panels.map((p) => p.beat), spec, panels.map((p) => p.index));
  if (order) err(null, `beat 순서·누락: ${order}`);
  const quiz = panels.filter((p) => p.beat === "summary_quiz");
  if (spec.template === "default" && quiz.length && (!quiz.some((p) => p.quizRole === "question") || !quiz.some((p) => p.quizRole === "answer"))) err(null, "요약 퀴즈는 문제 패널과 답 패널을 나눠야 합니다", "warning");
  issues.push(...boardCheck(panels, spec));
  for (const p of panels) {
    if (p.bubbles.length > MAX_BUBBLES) err(p.id, `말풍선 ${p.bubbles.length}개(최대 ${MAX_BUBBLES})`);
    if (!p.board && PROMPT_MATH.test(p.imagePrompt)) err(p.id, "imagePrompt 에 수식·숫자 패턴이 있습니다");
    if (!p.altText.trim()) err(p.id, "altText 가 없습니다");
    if (!ASPECTS.includes(p.aspect)) err(p.id, `지원하지 않는 비율 ${p.aspect}`);
    for (const a of p.reservedAreas) if (![a.x, a.y, a.w, a.h].every((v) => typeof v === "number" && v >= 0 && v <= 1) || a.x + a.w > 1.0001 || a.y + a.h > 1.0001) err(p.id, "reservedAreas 가 0~1 범위를 벗어납니다");
    for (const f of p.formulas) {
      const e = checkLatex(f.latex);
      if (e) err(p.id, `LaTeX 오류: ${f.latex} — ${e}`);
    }
    for (const t of [...p.bubbles.map((b) => b.text), p.narration, ...(p.board?.lines ?? []), p.board?.caption ?? null]) {
      for (const f of inlineFormulas(t)) {
        const e = checkLatex(f);
        if (e) err(p.id, `대사 수식 LaTeX 오류: ${f} — ${e}`);
      }
    }
  }
  return issues;
}

// 판서 패널 검사: 칠판 패널 모양, 원고 이미지마다 이미지 판서 1개, 순서·열거의 overview 판서
export function boardCheck(panels: Panel[], spec: BeatSpec): Issue[] {
  const issues: Issue[] = [];
  const err = (panelId: string | null, detail: string) => issues.push({ panelId, severity: "error", type: "code_check", detail });
  const n = spec.images.length;
  const perImage = new Map<number, number>();
  for (const p of panels) {
    if (!p.board) continue;
    if (p.bubbles.length) err(p.id, "판서 패널에는 말풍선을 두지 않습니다(대사는 앞뒤 패널에)");
    if (p.formulas.length) err(p.id, "판서 패널에는 수식 상자를 두지 않습니다(수식은 판서 줄에 $…$)");
    if (p.narration && p.board.kind === "text") err(p.id, "판서 패널에는 내레이션을 두지 않습니다");
    if (p.characters.length) err(p.id, "판서 패널에는 인물을 두지 않습니다(패널 전체가 칠판)");
    if (p.board.kind === "text" && !(p.board.lines ?? []).some((l) => l.trim())) err(p.id, "글 판서 패널에 판서할 줄이 없습니다");
    if (p.board.kind === "image") {
      const k = p.board.image;
      if (!Number.isInteger(k) || k! < 1 || k! > n) err(p.id, `이미지 번호 ${k} 가 원고 이미지(1~${n}) 범위 밖입니다`);
      else perImage.set(k!, (perImage.get(k!) ?? 0) + 1);
    }
  }
  for (let k = 1; k <= n; k++) {
    const c = perImage.get(k) ?? 0;
    if (c !== 1) err(null, c ? `이미지 ${k} 판서 패널이 ${c}개입니다(1개여야 합니다)` : `이미지 ${k} 판서 패널이 없습니다`);
  }
  if (spec.template !== "default") {
    const boardsInOverview = panels.filter((p) => p.beat === "overview" && p.board?.kind === "text");
    if (!boardsInOverview.length) err(null, "overview 에 칠판 판서 패널이 없습니다");
    else if (spec.template === "steps" && spec.count > 0) {
      const written = new Set(boardsInOverview.flatMap((p) => p.board!.lines ?? []).flatMap((l) => [...l.matchAll(/(\d+)\s*단계/g)].map((m) => Number(m[1]))));
      const missing = Array.from({ length: spec.count }, (_, i) => i + 1).filter((k) => !written.has(k));
      if (missing.length) err(boardsInOverview[0].id, `overview 판서에 ${missing.map((k) => `${k}단계`).join(", ")}가 없습니다`);
    }
  }
  return issues;
}

export function validateVerification(j: unknown): string | null {
  if (!isObj(j) || !["pass", "fix", "reject"].includes(j.verdict as string)) return "schema:verdict";
  if (!Array.isArray(j.issues)) return "schema:issues";
  for (const i of j.issues) {
    if (!isObj(i) || !["error", "warning"].includes(i.severity as string) || !ISSUE_TYPES.includes(i.type as (typeof ISSUE_TYPES)[number]) || !isStr(i.detail)) return "schema:issue";
  }
  return null;
}

export const hasErrors = (issues: Issue[]) => issues.some((i) => i.severity === "error");
export const mergeVerification = (model: Verification, code: Issue[]): Verification => {
  const issues = [...model.issues, ...code];
  return { verdict: model.verdict === "reject" ? "reject" : hasErrors(issues) ? "fix" : model.verdict, issues };
};
