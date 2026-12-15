import { DEFAULT_SPEC, unitBeat, type BeatSpec } from "../beats.ts";
import { type BeatKind, type ImageModel, type Outline, type Panel, type Storyboard, type TextModel, type TextOutput, type TextRequest } from "../types.ts";
import type { MsUnit, UnitPanel, UnitStoryboard } from "../msUnits.ts";

// 모킹 어댑터: 유료 호출 없이 파이프라인을 끝까지 돌려 보는 용도(테스트, dev 서버의 C2W_MOCK_MODELS=1).
// 결과는 입력만으로 정해진다(같은 입력 → 같은 출력). 실제 수학 내용은 만들지 않는다.
const titleOf = (user: string) => /\[concept\] ([^\n(]+)/.exec(user)?.[1]?.trim() ?? /\[개념\] ([^\n(]+)/.exec(user)?.[1]?.trim() ?? "개념";

// 순서·열거: 원고 개수(없으면 3)만큼 단위를 만들고, 1화 12컷 이상이 되게 단위당 컷 수를 정한다
const unitsOf = (spec: BeatSpec) => (spec.count > 0 ? spec.count : 3);
const perUnit = (n: number) => (n * 2 + 4 <= 24 ? Math.max(2, Math.ceil(8 / n)) : 1);

export function mockOutline(title: string, spec: BeatSpec = DEFAULT_SPEC): Outline {
  if (spec.template !== "default") {
    const unit = unitBeat(spec);
    const units = Array.from({ length: unitsOf(spec) }, (_, i) => ({ kind: unit!, index: i + 1, title: `${i + 1}번째`, summary: `${title} ${i + 1}번째`, sources: ["concept"] }));
    return {
      learningGoals: [`${title}의 흐름을 설명할 수 있다`],
      beats: spec.beats.flatMap((k) => (k === unit ? units : [{ kind: k, summary: `${title} ${k}`, sources: ["concept"] }])),
      prereqRecap: [],
      episodeCount: 1,
    };
  }
  return {
    learningGoals: [`${title}의 뜻을 설명할 수 있다`],
    beats: [
      { kind: "hook", summary: `${title}가 왜 필요한지 묻는 장면`, sources: ["concept"] },
      { kind: "intuition", summary: "그림으로 감 잡기", visual: "그래프를 가리키는 학생", sources: ["concept"] },
      { kind: "definition", summary: `${title}의 정의`, formulas: ["f(x)"], sources: ["concept"] },
      { kind: "example", problem: "간단한 예제", steps: ["정의를 적용한다"], sources: ["concept"] },
      { kind: "misconception", wrong: "흔한 오해", right: "바른 이해", sources: ["concept"] },
      { kind: "summary_quiz", items: [{ q: "확인 문제", a: "정답" }], sources: ["concept"] },
    ],
    prereqRecap: [],
    episodeCount: 1,
  };
}

const PLAN: [BeatKind, number][] = [["hook", 2], ["intuition", 3], ["definition", 2], ["example", 3], ["misconception", 2], ["summary_quiz", 2]];

function planOf(spec: BeatSpec): [BeatKind, number, number?][] {
  if (spec.template === "default") return PLAN;
  const unit = unitBeat(spec);
  const n = unitsOf(spec);
  return spec.beats.flatMap((k): [BeatKind, number, number?][] => (k === unit ? Array.from({ length: n }, (_, i): [BeatKind, number, number] => [k, perUnit(n), i + 1]) : [[k, 2]]));
}

export function mockStoryboard(title: string, conceptId = 0, spec: BeatSpec = DEFAULT_SPEC): Storyboard {
  const panels: Panel[] = [];
  for (const [beat, n, index] of planOf(spec)) {
    for (let k = 0; k < n; k++) {
      const no = String(panels.length + 1).padStart(2, "0");
      const quizRole = beat === "summary_quiz" ? (k === 0 ? "question" : "answer") : undefined;
      panels.push({
        id: `e1p${no}`,
        beat,
        ...(index ? { index } : {}),
        shot: beat === "definition" ? "diagram" : k === 0 ? "wide" : "medium",
        scene: `${title} — ${beat} 장면 ${k + 1}`,
        characters: [{ id: k % 2 ? "minjun" : "seoyeon", expression: "curious", pose: "pointing", position: "left" }],
        background: "classroom",
        imagePrompt: "글자 없이, 교실 칠판 앞에서 학생이 빈 칠판을 가리키는 장면, 오른쪽 위는 비워 둔다",
        reservedAreas: [{ for: "bubble", x: 0.05, y: 0.04, w: 0.55, h: 0.22 }],
        bubbles: [{ speaker: k % 2 ? "minjun" : "seoyeon", text: beat === "definition" ? "정의를 식으로 쓰면 $f(x)$ 야." : `${title}, 같이 볼까?`, kind: "speech" }],
        narration: null,
        formulas: beat === "definition" ? [{ latex: "f(x)", anchor: "board", x: 0.6, y: 0.3 }] : [],
        altText: `${title} ${beat} 장면: 학생이 칠판을 가리키며 말한다`,
        aspect: "4:3",
        ...(quizRole ? { quizRole } : {}),
      });
    }
  }
  // 판서: 순서·열거는 첫 overview 컷을 글 판서로, 원고 이미지는 이미지마다 판서 컷 하나(overview 또는 definition 뒤)
  const board = (p: Panel, b: NonNullable<Panel["board"]>): Panel => ({
    ...p, board: b, shot: "diagram", characters: [], bubbles: [], formulas: [], narration: b.kind === "image" ? spec.images[b.image! - 1]?.alt.trim() || null : null, imagePrompt: "", reservedAreas: [],
    altText: b.kind === "text" ? `칠판 판서: ${b.lines!.join(", ")}` : `칠판에 이미지 ${b.image} 판서`,
  });
  const unit = unitBeat(spec);
  if (unit) {
    const at = panels.findIndex((p) => p.beat === "overview");
    const lines = Array.from({ length: unitsOf(spec) }, (_, i) => (unit === "step" ? `${i + 1}단계: ${i + 1}번째` : `- ${i + 1}번째`));
    if (at >= 0) panels[at] = board(panels[at], { kind: "text", lines });
  }
  if (spec.images.length) {
    const anchor = panels.findLastIndex((p) => p.beat === (unit ? "overview" : "definition"));
    const imgs = spec.images.map((im, i) => board({ ...panels[anchor], scene: `${title} — 이미지 ${i + 1} 판서` }, { kind: "image", image: i + 1 }));
    panels.splice(anchor + 1, 0, ...imgs);
  }
  panels.forEach((p, i) => (p.id = `e1p${String(i + 1).padStart(2, "0")}`));
  return { conceptId, title, episodes: [{ no: 1, panels }] };
}

// 원고 대사 그대로 쓰기: 대사·내레이션·이미지 단위를 차례대로 한 컷씩, 모자라면 글 없는 컷으로 채운다.
// beat·index 는 기본 계획을 컷 수에 맞춰 늘린 것, 템플릿 판서는 첫 overview 컷
export function mockUnitStoryboard(title: string, spec: BeatSpec = DEFAULT_SPEC, units: MsUnit[] = []): UnitStoryboard {
  const plan = mockStoryboard(title, 0, { ...spec, images: [] }).episodes[0].panels;
  const strip = (p: Panel): UnitPanel => {
    const q: Partial<Panel> = { ...p };
    delete q.formulas;
    delete q.board;
    return { ...(q as Omit<Panel, "bubbles" | "narration" | "formulas" | "board">), bubbles: [], narration: [] };
  };
  const content = units.filter((u) => u.kind !== "direction").map((u): Partial<UnitPanel> =>
    u.kind === "line" ? { bubbles: [{ units: [u.n], kind: "speech" }], characters: [{ id: u.speaker!, expression: "neutral" }] }
    : u.kind === "note" ? { narration: [u.n] }
    : { board: { kind: "image", unit: u.n }, characters: [], imagePrompt: "", shot: "diagram" });
  const boardAt = plan.findIndex((p) => p.board?.kind === "text");
  const total = Math.max(plan.length, content.length + (boardAt >= 0 ? 1 : 0));
  const panels: UnitPanel[] = [];
  let c = 0;
  for (let j = 0; j < total; j++) {
    const src = plan[Math.floor((j * plan.length) / total)];
    const p = strip(src);
    if (src.board?.kind === "text" && !panels.some((x) => x.board?.kind === "text")) panels.push({ ...p, board: { kind: "text" }, characters: [], imagePrompt: "", shot: "diagram" });
    else if (c < content.length) panels.push({ ...p, ...content[c++] });
    else panels.push(p);
  }
  while (c < content.length) panels.push({ ...strip(plan.at(-1)!), ...content[c++] });
  panels.forEach((p, i) => (p.id = `e1p${String(i + 1).padStart(2, "0")}`));
  return { title, episodes: [{ no: 1, panels }] };
}

// 단계별 모킹 응답(테스트의 fakeText 와 dev 모킹 어댑터가 같이 쓴다)
export const mockJson = (title: string, r: TextRequest): unknown =>
  r.stage === "outline" ? mockOutline(title, r.beatSpec)
  : r.stage === "verify" ? { verdict: "pass", issues: [] }
  : r.units ? mockUnitStoryboard(title, r.beatSpec, r.units)
  : mockStoryboard(title, 0, r.beatSpec);

export function createMockText(provider: "mock" = "mock", model = "mock-text"): TextModel {
  return {
    provider,
    model,
    async generate(r, validate): Promise<TextOutput> {
      const title = titleOf(r.user);
      const json = mockJson(title, r);
      const bad = validate(json);
      return { json, raw: { mock: true, stage: r.stage }, model, latencyMs: 0, usage: { inputTokens: 0, outputTokens: 0 }, ...(bad ? { error: bad } : {}) };
    },
  };
}

// 1×1 투명 PNG
export const TINY_PNG = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"));

export function createMockImage(model = "mock-image"): ImageModel {
  return { provider: "mock", model, async generate() { return { png: TINY_PNG, model, latencyMs: 0, usage: { inputTokens: 0, outputTokens: 0 } }; } };
}
