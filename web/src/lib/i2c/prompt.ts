import { bundleText } from "./input.ts";
import { proposalText } from "./decide.ts";
import type { IndexInput, Option, Proposal } from "./types.ts";

// 스펙 §9·§10. system → 후보 블록 → 색인 묶음 순서로 두어 프롬프트 캐시 접두가 잡히게 한다.
export const PROMPT_VERSIONS = { bind: "i2c-bind-v1", jev: "i2c-jev-v1" } as const;

export const BIND_SYSTEM = `당신은 한국 2022 개정 교육과정 수학 개념 분류기입니다.
교과서 색인 항목(용어, 정의, 플래시카드, 퀴즈)을 읽고, 이 항목이 가리키는 개념을 후보 목록에서만 고르세요.
- 주 개념(primary)은 0 또는 1개입니다. 색인 용어가 그 개념 자체이거나, 정의가 그 개념을 직접 설명할 때만 고르세요.
- 알맞은 개념이 후보에 없으면 primary는 null 로 두세요. 억지로 고르지 마세요.
- 관련 개념(secondary)은 0~2개입니다. 주 개념을 이해하는 데 필요하지만 용어 자체는 아닌 개념입니다. 주 개념과 중복 금지.
- 후보에 없는 id를 만들지 마세요.
- 수학 외적 항목(인물, 학습법, 교수법 등)도 관련된 수학 개념이 분명하면 그 개념을 고를 수 있습니다. 분명하지 않으면 primary는 null 입니다.
- 각 개념에 근거 위치(INDEX/DICT/FC번호/Q번호)와 0~1 확신도를 주세요.
JSON만 출력합니다.
출력 형식: {"primary":{"id":"<후보 id>","prob":0.0,"evidence":["INDEX","FC1"],"reason":"<300자 이내>"}|null,"secondary":[{"id":"<후보 id>","prob":0.0,"evidence":["Q1"],"reason":"…"}]}`;

export const JEV_INSTRUCTIONS =
  "두 분류기가 이 색인 항목의 주 개념을 다르게 보았습니다. 항목의 정의·플래시카드·퀴즈를 근거로, 주 개념이 더 알맞은 제안을 고르세요. 해당 개념이 없다고 한 제안이 맞으면 그 쪽을 고르세요. 주어진 두 제안 밖에서 고르지 마세요.";

export const optionsBlock = (candidates: Option[]) => `[후보 개념] (id | 과목 > 단원 > 개념명 — 한 줄 정의)\n${candidates.map((o) => `${o.id} | ${o.text}`).join("\n")}`;

export const itemBlock = (p: IndexInput) => bundleText(p);

// 1회 재요청 때 덧붙이는 오류 설명
export const repairNote = (error: string) => `\n\n[이전 응답 오류] ${error}. 후보 목록의 id만, 중복 없이 primary 는 객체 또는 null, secondary 는 0~2개로 형식대로 다시 답하세요. evidence 는 INDEX, DICT, FC번호, Q번호만 쓰세요.`;

// evidence 코드 검증(§9): INDEX | DICT | FC<n> | Q<n>
export const EVIDENCE = /^(INDEX|DICT|FC\d+|Q\d+)$/;
export const isEvidence = (s: string) => EVIDENCE.test(s);

// 출력 스키마(§9). gemini=true 는 Gemini responseSchema(nullable), false 는 Claude json_schema(anyOf).
// 후보 enum 은 넣지 않는다(문제마다 스키마가 달라지면 문법 컴파일 한도에 걸린다). 후보 밖 id 는 코드가 걸러 1회 재요청한다.
export function outputSchema(gemini: boolean): Record<string, unknown> {
  const pick = {
    type: "object",
    properties: {
      id: { type: "string" },
      prob: { type: "number", ...(gemini ? { minimum: 0, maximum: 1 } : {}) },
      evidence: { type: "array", items: { type: "string" } },
      reason: { type: "string", ...(gemini ? { maxLength: 300 } : {}) },
    },
    required: ["id", "prob", "evidence", "reason"],
    additionalProperties: false,
  };
  return {
    type: "object",
    properties: {
      primary: gemini ? { ...pick, nullable: true } : { anyOf: [pick, { type: "null" }] },
      secondary: { type: "array", items: pick, ...(gemini ? { maxItems: 2 } : {}) },
    },
    required: ["primary", "secondary"],
    additionalProperties: false,
  };
}

// §6 JEV 요청 본문: state 에 색인 묶음, criteria 에 두 제안의 주/관련 개념 텍스트
export function jevBody(model: string, item: IndexInput, proposals: { A: Proposal; B: Proposal }) {
  return {
    model,
    state: itemBlock(item),
    questions: {
      primary_concept: {
        type: "choice",
        instructions: JEV_INSTRUCTIONS,
        criteria: { A: proposalText(proposals.A), B: proposalText(proposals.B) },
      },
    },
  };
}
