import { bundleText } from "./bundle.ts";
import { ASPECTS, MAX_BUBBLES, PANEL_RANGE } from "./validate.ts";
import { BEAT_GUIDE, beatSpec, modelManuscript, unitBeat, type BeatSpec } from "./beats.ts";
import { BEATS, BUBBLE_KINDS, ISSUE_TYPES, SHOTS, type BeatKind, type ConceptBundle, type Issue, type Outline, type Storyboard, type TextRequest } from "./types.ts";

// §5~§7 프롬프트. 버전을 바꾸면 멱등 키가 바뀌어 다시 만든다.
export const PROMPT_VERSIONS = { outline: "c2w-outline-v2", script: "c2w-script-v2", verify: "c2w-verify-v1", revise: "c2w-revise-v2" } as const; // v2: 판서 패널·순서 situation

const AUDIENCE = `독자: 한국 고등학생(수능 준비). 휴대폰 세로 스크롤 웹툰. 말투는 친근하지만 정확하게.
캐릭터(고정, D4): seoyeon(질문하는 학생), minjun(설명하는 학생), teacher(선생님).
교재·기출 원문을 그대로 옮기지 말고 새로 쓴다(D10). 묶음에 없는 정리·공식을 새로 만들지 않는다.`;

export const OUTLINE_SYSTEM = `당신은 수학 교육 웹툰의 교육 설계자입니다. 개념 묶음으로 교육 개요를 JSON 으로만 만듭니다.
${AUDIENCE}
beats 는 정확히 이 순서로 모두 포함: ${BEATS.join(" → ")}.
각 beat 의 sources 에는 근거 id(concept, prereq:N, index:N, dict:N, problem:N)를 적는다.
visual 에는 "무엇을 보여 줄지"만 적고, 수식은 formulas 에 LaTeX 로 분리한다.`;

export const SCRIPT_SYSTEM = `당신은 수학 교육 웹툰 작가입니다. 교육 개요를 세로 스크롤 웹툰 스크립트·스토리보드 JSON 으로만 만듭니다.
${AUDIENCE}
규칙:
- 1화 ${PANEL_RANGE.min}~${PANEL_RANGE.max}컷. 패널 id 는 e{화}p{두 자리}(예: e1p01). beat 순서는 개요와 같다.
- imagePrompt 에는 글자·숫자·수식·기호를 절대 넣지 않는다. 칠판·종이처럼 글자가 생길 곳은 "빈 면"으로 지시한다.
- 칠판에 쓰는 장면(정의·공식·단계·항목 판서)은 판서 패널로 만든다: 패널 전체가 칠판이다. board.kind "text", board.lines 에 칠판에 쓸 줄(수식은 $...$).
  판서 패널은 characters·bubbles·formulas 를 빈 배열, narration 은 null, imagePrompt 는 빈 문자열로 둔다. 판서 장면의 대사는 앞뒤 패널에 둔다.
- 대사·내레이션의 수식은 $...$ 로 감싼 LaTeX. formulas[].latex 도 LaTeX(backtick·AsciiMath 금지).
- 패널마다 말풍선 최대 ${MAX_BUBBLES}개. reservedAreas 는 말풍선·수식이 올라갈 빈 영역(0~1 비율).
- aspect 는 ${ASPECTS.join(", ")} 중 하나.
- summary_quiz 는 문제 패널(quizRole "question")과 답 패널(quizRole "answer")을 나눈다.
- altText 는 장면 + 대사 요약(한국어).`;

const TEMPLATE_INTRO = {
  steps: "이 웹툰은 '순서' 템플릿이다: 개념 설명보다 문제풀이·학습에서 차례로 해야 하는 일을 다룬다. 전체 흐름을 먼저 보여 주고 단계마다 차례로 이야기한다.",
  list: "이 웹툰은 '열거' 템플릿이다: 순서와 상관없는 여러 항목을 다룬다. 전체 목록을 먼저 보여 주고 항목마다 이야기한다.",
} as const;
const unitWord = (spec: BeatSpec) => (spec.template === "steps" ? "단계" : "항목");
const guideLines = (spec: BeatSpec) => spec.beats.map((k) => `- ${k}: ${BEAT_GUIDE[k]}`).join("\n");
function templateRules(spec: BeatSpec): string {
  if (spec.template === "default") return "";
  const unit = unitBeat(spec);
  const w = unitWord(spec);
  const flow = spec.beats.map((k) => (k === unit ? `${unit}(${w}마다 1개, index 1부터${spec.template === "steps" ? " 차례로" : ""}, title 은 ${w} 이름)` : `${k}(1개)`)).join(" → ");
  return [
    TEMPLATE_INTRO[spec.template],
    `beats 구성: ${flow}.`,
    spec.count > 0 ? `${w} 수: ${spec.count}개(원고의 ${w}와 같게). 원고 번호가 건너뛰어도 index 는 1부터 빈틈없이 다시 매긴다.` : `${w}는 원고에 적힌 대로 나눈다. index 는 1부터 빈틈없이 다시 매긴다.`,
    `beat 별 목적:\n${guideLines(spec)}`,
  ].join("\n");
}

export function outlineSystem(spec: BeatSpec): string {
  if (spec.template === "default") return OUTLINE_SYSTEM;
  return `당신은 수학 교육 웹툰의 교육 설계자입니다. 원고와 개념 묶음으로 교육 개요를 JSON 으로만 만듭니다.
${AUDIENCE}
${templateRules(spec)}
각 beat 의 sources 에는 근거 id(concept, prereq:N, index:N, dict:N, problem:N)를 적는다.
visual 에는 "무엇을 보여 줄지"만 적고, 수식은 formulas 에 LaTeX 로 분리한다.`;
}

const QUIZ_RULE = `- summary_quiz 는 문제 패널(quizRole "question")과 답 패널(quizRole "answer")을 나눈다.\n`;
// 원고 이미지마다 이미지 판서 패널 1개(주소는 보내지 않고 번호만)
function imageRule(spec: BeatSpec): string {
  const n = spec.images.length;
  if (!n) return "";
  const list = spec.images.map((im, i) => `[이미지 ${i + 1}${im.alt ? `: ${im.alt}` : ""}]`).join(", ");
  return `\n- 원고의 이미지 ${n}개(${list})마다 board.kind "image", board.image=번호 인 판서 패널을 정확히 1개 만든다(칠판에 그 이미지를 판서). caption 은 이미지 아래 한 줄(선택). 원고에서 그 이미지가 나오는 흐름에 둔다.`;
}

export function scriptSystem(spec: BeatSpec): string {
  if (spec.template === "default") return SCRIPT_SYSTEM + imageRule(spec);
  const unit = unitBeat(spec);
  const w = unitWord(spec);
  const rule = `- beat 는 ${spec.beats.join(" → ")}. ${unit} 패널에는 index(${w} 번호)를 적는다. 한 ${w}가 여러 컷이어도 된다(같은 index 를 이어서).${spec.count > 0 ? ` ${w} ${spec.count}개를 모두 다룬다.` : ""}\n`;
  const board = spec.template === "steps"
    ? `- overview 의 판서 패널 board.lines 에 '1단계: …'부터 '${spec.count > 0 ? spec.count : "N"}단계: …'까지 모든 단계를 쓴다.\n`
    : "- overview 의 판서 패널 board.lines 에 모든 항목을 쓴다.\n";
  return `${SCRIPT_SYSTEM.replace(QUIZ_RULE, rule + board)}${imageRule(spec)}\n${TEMPLATE_INTRO[spec.template]}`;
}

export const VERIFY_SYSTEM = `당신은 고등 수학 교육 콘텐츠의 정확성 검증자입니다. 개념 묶음과 웹툰 스크립트를 받아 패널별로 판정합니다.
수학 오류, 개념 이탈, 조건 누락, 잘못된 예제, 교육과정 불일치, 부적절한 표현을 찾습니다.
오류(error)는 학생이 틀리게 배우는 것, 경고(warning)는 표현·흐름 개선입니다. JSON 으로만 답합니다.
verdict: 오류가 없으면 pass, 고칠 수 있으면 fix, 개념 자체가 틀렸으면 reject.`;

const str = { type: "string" };
const strs = { type: "array", items: str };

const makeOutlineSchema = (kinds: readonly BeatKind[], numbered: boolean) => ({
  type: "object",
  additionalProperties: false,
  required: ["learningGoals", "beats", "prereqRecap", "episodeCount"],
  properties: {
    learningGoals: strs,
    beats: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "sources"],
        properties: {
          kind: { type: "string", enum: [...kinds] }, ...(numbered ? { index: { type: "integer" }, title: str } : {}), summary: str, visual: str, formulas: strs, problem: str, steps: strs, wrong: str, right: str,
          items: { type: "array", items: { type: "object", additionalProperties: false, required: ["q", "a"], properties: { q: str, a: str } } },
          sources: strs,
        },
      },
    },
    prereqRecap: strs,
    episodeCount: { type: "integer" },
  },
});
export const OUTLINE_SCHEMA = makeOutlineSchema(BEATS, false);
export const outlineSchema = (spec: BeatSpec) => (spec.template === "default" ? OUTLINE_SCHEMA : makeOutlineSchema(spec.beats, true));

const num = { type: "number" };
const makeStoryboardSchema = (kinds: readonly BeatKind[], numbered: boolean) => ({
  type: "object",
  additionalProperties: false,
  required: ["title", "episodes"],
  properties: {
    title: str,
    episodes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["no", "panels"],
        properties: {
          no: { type: "integer" },
          panels: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "beat", "shot", "scene", "characters", "background", "imagePrompt", "reservedAreas", "bubbles", "narration", "formulas", "altText", "aspect"],
              properties: {
                id: str, beat: { type: "string", enum: [...kinds] }, ...(numbered ? { index: { type: "integer" } } : {}), shot: { type: "string", enum: [...SHOTS] }, scene: str,
                characters: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "expression"], properties: { id: str, expression: str, pose: str, position: str } } },
                background: str, imagePrompt: str,
                reservedAreas: { type: "array", items: { type: "object", additionalProperties: false, required: ["for", "x", "y", "w", "h"], properties: { for: { type: "string", enum: ["bubble", "formula", "narration"] }, x: num, y: num, w: num, h: num } } },
                bubbles: { type: "array", items: { type: "object", additionalProperties: false, required: ["speaker", "text", "kind"], properties: { speaker: str, text: str, kind: { type: "string", enum: [...BUBBLE_KINDS] } } } },
                narration: { type: ["string", "null"] },
                formulas: { type: "array", items: { type: "object", additionalProperties: false, required: ["latex", "x", "y"], properties: { latex: str, anchor: str, x: num, y: num } } },
                altText: str, aspect: { type: "string", enum: ASPECTS }, quizRole: { type: "string", enum: ["question", "answer"] },
                board: { type: "object", additionalProperties: false, required: ["kind"], properties: { kind: { type: "string", enum: ["text", "image"] }, lines: strs, image: { type: "integer" }, caption: str } },
              },
            },
          },
        },
      },
    },
  },
});
export const STORYBOARD_SCHEMA = makeStoryboardSchema(BEATS, false);
export const storyboardSchema = (spec: BeatSpec) => (spec.template === "default" ? STORYBOARD_SCHEMA : makeStoryboardSchema(spec.beats, true));

export const VERIFY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["verdict", "issues"],
  properties: {
    verdict: { type: "string", enum: ["pass", "fix", "reject"] },
    issues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["panelId", "severity", "type", "detail"],
        properties: { panelId: { type: ["string", "null"] }, severity: { type: "string", enum: ["error", "warning"] }, type: { type: "string", enum: ISSUE_TYPES.filter((t) => t !== "code_check") }, detail: str, suggestion: str },
      },
    },
  },
};

const MS_RULE = "원고 스크립트가 주어지면 그 장소·인물·진행 순서를 따른다. 칠판 내용은 판서 패널(board)로 옮기고 imagePrompt 에 글자로 넣지 않는다.";
const msBlock = (m?: string) => (m ? `[원고 스크립트 — 사람이 쓴 원고. 장면·등장인물·칠판 내용·대사 순서를 이 원고에 맞춘다. 수학 내용은 개념 묶음과 어긋나지 않게 다듬는다]\n${modelManuscript(m)}\n\n` : "");
const msSystem = (sys: string, m?: string) => (m ? `${sys}\n${MS_RULE}` : sys);
const msVer = (v: string, m?: string) => {
  const t = beatSpec(m).template;
  return `${m ? `${v}+ms` : v}${t === "default" ? "" : `+${t}`}`;
};

export const outlineRequest = (b: ConceptBundle, manuscript?: string): TextRequest => {
  const spec = beatSpec(manuscript);
  return {
    stage: "outline",
    system: msSystem(outlineSystem(spec), manuscript),
    user: `${msBlock(manuscript)}[개념 묶음]\n${bundleText(b)}`,
    schema: outlineSchema(spec),
    promptVersion: msVer(PROMPT_VERSIONS.outline, manuscript),
    beatSpec: spec,
  };
};

export const scriptRequest = (b: ConceptBundle, o: Outline, manuscript?: string): TextRequest => ({
  stage: "script",
  system: msSystem(scriptSystem(beatSpec(manuscript)), manuscript),
  user: `${msBlock(manuscript)}[개념] ${b.title} (concept_id ${b.conceptId})\n[교육 개요]\n${JSON.stringify(o)}\n\n[개념 묶음]\n${bundleText(b)}`,
  schema: storyboardSchema(beatSpec(manuscript)),
  promptVersion: msVer(PROMPT_VERSIONS.script, manuscript),
  beatSpec: beatSpec(manuscript),
});

export const verifyRequest = (b: ConceptBundle, sb: Storyboard): TextRequest => ({
  stage: "verify",
  system: VERIFY_SYSTEM,
  user: `[개념 묶음]\n${bundleText(b)}\n\n[스크립트]\n${JSON.stringify(sb)}`,
  schema: VERIFY_SCHEMA,
  promptVersion: PROMPT_VERSIONS.verify,
});

export const reviseRequest = (b: ConceptBundle, o: Outline, sb: Storyboard, issues: Issue[], manuscript?: string): TextRequest => ({
  stage: "revise",
  system: msSystem(scriptSystem(beatSpec(manuscript)), manuscript) + "\n지적 사항(issues)을 모두 반영해 스크립트 전체를 다시 출력한다. 지적이 없는 패널은 바꾸지 않는다.",
  user: `${msBlock(manuscript)}[교육 개요]\n${JSON.stringify(o)}\n\n[현재 스크립트]\n${JSON.stringify(sb)}\n\n[지적 사항]\n${JSON.stringify(issues)}\n\n[개념 묶음]\n${bundleText(b)}`,
  schema: storyboardSchema(beatSpec(manuscript)),
  promptVersion: msVer(PROMPT_VERSIONS.revise, manuscript),
  beatSpec: beatSpec(manuscript),
});

export const repairNote = (error: string) => `\n\n[이전 응답 오류] ${error}. 스키마와 규칙을 지켜 JSON 만 다시 출력하세요.`;
