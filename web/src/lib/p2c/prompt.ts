import type { Option, ProblemInput, Proposal } from "./types.ts";
import { proposalText } from "./decide.ts";

// 스펙 §9·§10. system → 후보 블록 → 문제 가변부 순서로 두어 프롬프트 캐시 접두가 잡히게 한다.
export const PROMPT_VERSIONS = { extract: "p2c-extract-v1", jev: "p2c-jev-v1" } as const;

export const EXTRACT_SYSTEM = `당신은 한국 2022 개정 교육과정 고등 수학 개념 분류기입니다.
문제와 해답을 읽고, 해답 풀이에 실제로 사용된 개념을 후보 목록에서만 1~3개 고르세요.
- 후보에 없는 id를 만들지 마세요. 같은 개념을 두 번 고르지 마세요.
- 정답 도출에 꼭 필요한 개념만 고르세요. 단순 계산·일반 상식은 제외합니다.
- 주 개념을 따로 정하지 마세요. 교육과정 순서상 가장 마지막 개념을 코드가 주 개념으로 정합니다.
- 개념마다 해답의 근거 단계(S번호)와 0~1 확신도를 주세요.
JSON만 출력합니다.
출력 형식: {"concepts":[{"id":"<후보 id>","prob":0.0,"evidenceSteps":["S1"],"reason":"<300자 이내>"}]}`;

export const JEV_INSTRUCTIONS =
  "이 문제의 해답에서 정답 도출에 결정적이며, 교육과정상 가장 마지막에 배우는 주 개념을 담은 제안을 고르세요. 해답 단계에 근거가 있는 제안을 우선합니다.";

export function examLine(m: ProblemInput["meta"]): string {
  const parts = [m.year, m.exam, m.month ? `${m.month}월` : null, m.subject ? `수학(${m.subject})` : "수학", m.number ? `${m.number}번` : null, m.points ? `${m.points}점` : null];
  return parts.filter((x) => x != null && x !== "").join(" ");
}

export const optionsBlock = (candidates: Option[]) => `[후보 개념] (id | 과목 > 단원 > 개념명 — 한 줄 정의)\n${candidates.map((o) => `${o.id} | ${o.text}`).join("\n")}`;

export const stepsText = (steps: string[]) => steps.join("\n");

export function problemBlock(p: ProblemInput): string {
  return `[시험] ${examLine(p.meta)}\n[문제]\n${p.problemText}\n[해답]\n${stepsText(p.steps)}`;
}

// 1회 재요청 때 덧붙이는 오류 설명
export const repairNote = (error: string) => `\n\n[이전 응답 오류] ${error}. 후보 목록의 id만, 중복 없이 1~3개를 골라 형식대로 다시 답하세요.`;

// 출력 스키마(§9). limits=false 는 Claude 구조화 출력용(길이·개수·pattern 제외, 코드가 검증)
// candidates=null 이면 id enum 을 넣지 않는다(Claude): 문제마다 스키마가 달라지면 문법 컴파일 한도(조직당 분당 50회)에
// 걸려 batch 요청이 errored 된다(2026-11-29 전체 실행 1,119건). 후보 밖 id 는 코드가 걸러 1회 재요청한다.
export function outputSchema(candidates: Option[] | null, limits: boolean): Record<string, unknown> {
  const item = {
    type: "object",
    properties: {
      id: { type: "string", ...(candidates ? { enum: candidates.map((o) => o.id) } : {}) },
      prob: { type: "number", ...(limits ? { minimum: 0, maximum: 1 } : {}) },
      evidenceSteps: { type: "array", items: { type: "string" } },
      reason: { type: "string", ...(limits ? { maxLength: 300 } : {}) },
    },
    required: ["id", "prob", "evidenceSteps", "reason"],
    additionalProperties: false,
  };
  return {
    type: "object",
    properties: { concepts: { type: "array", items: item, ...(limits ? { minItems: 1, maxItems: 3 } : {}) } },
    required: ["concepts"],
    additionalProperties: false,
  };
}

// §6.2 JEV 요청 본문
export function jevBody(model: string, p: ProblemInput, proposals: { A: Proposal; B: Proposal }) {
  return {
    model,
    state: problemBlock(p),
    questions: {
      primary_concept: {
        type: "choice",
        instructions: JEV_INSTRUCTIONS,
        criteria: { A: proposalText(proposals.A), B: proposalText(proposals.B) },
      },
    },
  };
}
