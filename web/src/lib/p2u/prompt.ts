import { OUT_OF_CURRICULUM, type ModelVote, type P2uProblemInput, type TargetUnitOption } from "./types.ts";

export const P2U_PROMPT_VERSION = "p2u-v1";

export const P2U_SYSTEM_PROMPT = `당신은 한국 2022 개정 교육과정 수학 단원 분류 전문가입니다.
주어진 문제와 풀이를 읽고, 이 문제가 가장 적합한 2022 개정 교육과정 대단원 id를 후보 목록에서 정확히 1개 고르세요.
- 기존 교재(수학독본·이론수학대전·증명수학·알파테크닉·특작수학)는 이전 교육과정이나 독립 구성을 따르므로, 교재 목차보다 실제 문제·풀이의 수학적 내용을 우선 판단하세요.
- 대학 수학(무한집합의 농도·기수·상한 lub·군/환/체·선형대수 등), 올림피아드 정수론 난제, 현 교육과정에서 완전히 삭제된 주제는 "${OUT_OF_CURRICULUM}"을 선택하고 curriculumFit을 "out_of_curriculum", outReason을 "university"|"olympiad"|"legacy_only" 중 하나로 적으세요.
- 현 교육과정 대단원에 속하면 curriculumFit을 "standard"(정규 수준) 또는 "advanced"(심화·증명 수준)로 적으세요.
- 반드시 후보 목록의 id 또는 "${OUT_OF_CURRICULUM}"만 출력하세요.
JSON만 출력합니다.
출력 형식: {"unitId":"<id>","confidence":0.0,"curriculumFit":"standard|advanced|out_of_curriculum","outReason":null,"reason":"<200자 이내>"}`;

export const P2U_JEV_INSTRUCTIONS =
  "한국 2022 개정 교육과정 기준으로 이 문제와 풀이가 가장 정확하게 속하는 대단원(또는 과정 외) 제안을 고르세요.";

export function buildUnitCatalogBlock(units: TargetUnitOption[]): string {
  const lines = units.map((u) => `${u.unitId} | ${u.subjectName} > ${u.unitName} — ${u.conceptPreview}`);
  lines.push(`${OUT_OF_CURRICULUM} | 과정 외 (대학 수학 · 올림피아드 난제 · 2022 개정 교육과정 삭제 주제)`);
  return `[2022 개정 교육과정 대단원 목록]\n${lines.join("\n")}`;
}

export function buildProblemPrompt(p: P2uProblemInput): string {
  const sol = p.solutionMd.trim() ? p.solutionMd.trim().slice(0, 2500) : "(풀이 없음)";
  return [
    `[출처] ${p.sourceBook} / ${p.sectionLabel || "(단원 미상)"} (${p.externalId})`,
    `[문제]\n${p.problemMd.trim().slice(0, 2500)}`,
    `[풀이]\n${sol}`,
  ].join("\n\n");
}

export function outputSchema(unitIds: string[] | null, limits: boolean): Record<string, unknown> {
  return {
    type: "object",
    properties: {
      unitId: { type: "string", ...(unitIds ? { enum: unitIds } : {}) },
      confidence: { type: "number", ...(limits ? { minimum: 0, maximum: 1 } : {}) },
      curriculumFit: { type: "string", enum: ["standard", "advanced", "out_of_curriculum"] },
      outReason: { type: "string" },
      reason: { type: "string", ...(limits ? { maxLength: 300 } : {}) },
    },
    required: ["unitId", "confidence", "curriculumFit", "outReason", "reason"],
    additionalProperties: false,
  };
}

export function buildJevBody(
  model: string,
  p: P2uProblemInput,
  a: { vote: ModelVote; label: string },
  b: { vote: ModelVote; label: string }
) {
  return {
    model,
    state: buildProblemPrompt(p),
    questions: {
      target_unit: {
        type: "choice",
        instructions: P2U_JEV_INSTRUCTIONS,
        criteria: {
          A: `${a.label} (${a.vote.curriculumFit}) — ${a.vote.reason}`,
          B: `${b.label} (${b.vote.curriculumFit}) — ${b.vote.reason}`,
        },
      },
    },
  };
}
