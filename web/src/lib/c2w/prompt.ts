import { bundleText } from "./bundle.ts";
import { ASPECTS, MAX_BUBBLES, PANEL_RANGE } from "./validate.ts";
import { BEATS, BUBBLE_KINDS, ISSUE_TYPES, SHOTS, type ConceptBundle, type Issue, type Outline, type Storyboard, type TextRequest } from "./types.ts";

// §5~§7 프롬프트. 버전을 바꾸면 멱등 키가 바뀌어 다시 만든다.
export const PROMPT_VERSIONS = { outline: "c2w-outline-v1", script: "c2w-script-v1", verify: "c2w-verify-v1", revise: "c2w-revise-v1" } as const;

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
- 대사·내레이션의 수식은 $...$ 로 감싼 LaTeX. formulas[].latex 도 LaTeX(backtick·AsciiMath 금지).
- 패널마다 말풍선 최대 ${MAX_BUBBLES}개. reservedAreas 는 말풍선·수식이 올라갈 빈 영역(0~1 비율).
- aspect 는 ${ASPECTS.join(", ")} 중 하나.
- summary_quiz 는 문제 패널(quizRole "question")과 답 패널(quizRole "answer")을 나눈다.
- altText 는 장면 + 대사 요약(한국어).`;

export const VERIFY_SYSTEM = `당신은 고등 수학 교육 콘텐츠의 정확성 검증자입니다. 개념 묶음과 웹툰 스크립트를 받아 패널별로 판정합니다.
수학 오류, 개념 이탈, 조건 누락, 잘못된 예제, 교육과정 불일치, 부적절한 표현을 찾습니다.
오류(error)는 학생이 틀리게 배우는 것, 경고(warning)는 표현·흐름 개선입니다. JSON 으로만 답합니다.
verdict: 오류가 없으면 pass, 고칠 수 있으면 fix, 개념 자체가 틀렸으면 reject.`;

const str = { type: "string" };
const strs = { type: "array", items: str };

export const OUTLINE_SCHEMA = {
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
          kind: { type: "string", enum: [...BEATS] }, summary: str, visual: str, formulas: strs, problem: str, steps: strs, wrong: str, right: str,
          items: { type: "array", items: { type: "object", additionalProperties: false, required: ["q", "a"], properties: { q: str, a: str } } },
          sources: strs,
        },
      },
    },
    prereqRecap: strs,
    episodeCount: { type: "integer" },
  },
};

const num = { type: "number" };
export const STORYBOARD_SCHEMA = {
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
                id: str, beat: { type: "string", enum: [...BEATS] }, shot: { type: "string", enum: [...SHOTS] }, scene: str,
                characters: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "expression"], properties: { id: str, expression: str, pose: str, position: str } } },
                background: str, imagePrompt: str,
                reservedAreas: { type: "array", items: { type: "object", additionalProperties: false, required: ["for", "x", "y", "w", "h"], properties: { for: { type: "string", enum: ["bubble", "formula", "narration"] }, x: num, y: num, w: num, h: num } } },
                bubbles: { type: "array", items: { type: "object", additionalProperties: false, required: ["speaker", "text", "kind"], properties: { speaker: str, text: str, kind: { type: "string", enum: [...BUBBLE_KINDS] } } } },
                narration: { type: ["string", "null"] },
                formulas: { type: "array", items: { type: "object", additionalProperties: false, required: ["latex", "x", "y"], properties: { latex: str, anchor: str, x: num, y: num } } },
                altText: str, aspect: { type: "string", enum: ASPECTS }, quizRole: { type: "string", enum: ["question", "answer"] },
              },
            },
          },
        },
      },
    },
  },
};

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

const MS_RULE = "원고 스크립트가 주어지면 그 장소·인물·진행 순서를 따른다. 칠판 내용은 imagePrompt 에 글자로 넣지 말고(칠판은 빈 면) formulas·narration·말풍선으로 옮긴다.";
const msBlock = (m?: string) => (m ? `[원고 스크립트 — 사람이 쓴 원고. 장면·등장인물·칠판 내용·대사 순서를 이 원고에 맞춘다. 수학 내용은 개념 묶음과 어긋나지 않게 다듬는다]\n${m}\n\n` : "");
const msSystem = (sys: string, m?: string) => (m ? `${sys}\n${MS_RULE}` : sys);
const msVer = (v: string, m?: string) => (m ? `${v}+ms` : v);

export const outlineRequest = (b: ConceptBundle, manuscript?: string): TextRequest => ({
  stage: "outline",
  system: msSystem(OUTLINE_SYSTEM, manuscript),
  user: `${msBlock(manuscript)}[개념 묶음]\n${bundleText(b)}`,
  schema: OUTLINE_SCHEMA,
  promptVersion: msVer(PROMPT_VERSIONS.outline, manuscript),
});

export const scriptRequest = (b: ConceptBundle, o: Outline, manuscript?: string): TextRequest => ({
  stage: "script",
  system: msSystem(SCRIPT_SYSTEM, manuscript),
  user: `${msBlock(manuscript)}[개념] ${b.title} (concept_id ${b.conceptId})\n[교육 개요]\n${JSON.stringify(o)}\n\n[개념 묶음]\n${bundleText(b)}`,
  schema: STORYBOARD_SCHEMA,
  promptVersion: msVer(PROMPT_VERSIONS.script, manuscript),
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
  system: msSystem(SCRIPT_SYSTEM, manuscript) + "\n지적 사항(issues)을 모두 반영해 스크립트 전체를 다시 출력한다. 지적이 없는 패널은 바꾸지 않는다.",
  user: `${msBlock(manuscript)}[교육 개요]\n${JSON.stringify(o)}\n\n[현재 스크립트]\n${JSON.stringify(sb)}\n\n[지적 사항]\n${JSON.stringify(issues)}\n\n[개념 묶음]\n${bundleText(b)}`,
  schema: STORYBOARD_SCHEMA,
  promptVersion: msVer(PROMPT_VERSIONS.revise, manuscript),
});

export const repairNote = (error: string) => `\n\n[이전 응답 오류] ${error}. 스키마와 규칙을 지켜 JSON 만 다시 출력하세요.`;
