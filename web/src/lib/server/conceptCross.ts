import { parseEdges, type Edge } from "@/lib/conceptOrder";
import { compareCross, unionPairs, type CrossDispute } from "@/lib/conceptCross";
import { askClaude, askGemini, JEV_CONCURRENCY, JEV_URL, JSON_FORMAT, STATEMENT_MAX, type Usage } from "./conceptOrder";
import { postJson, withRetry } from "./selectors/common";

// 단원을 넘는 개념 선수관계: Gemini·Claude 가 제목으로 후보를 모으고, 둘 다 본문으로 확인한다. 갈린 쌍은 JEV 가 정한다.

export type CrossConcept = { id: number; unitId: string; title: string; statement: string };

export type CrossDeps = {
  gemini(user: string, system: string): Promise<string>;
  claude(user: string, system: string): Promise<string>;
  jev(prior: CrossConcept, target: CrossConcept): Promise<boolean | null>; // null = 미정
};

export type CrossJudgement = {
  unitId: string;
  candidates: number; // 두 모델이 낸 후보 쌍
  agreed: Edge[]; // 두 모델이 모두 확인한 관계
  review: CrossDispute[]; // 의견이 갈렸고 JEV 가 선수관계라고 한 관계
  jevNone: number;
  undecided: number;
};

const VERIFY_CHUNK = 40;

const FIND_PROMPT = `당신은 한국 2022 개정 수학 교육과정 전문가입니다. [앞에서 배운 개념]과 [대상 단원의 개념] 제목을 보고, 대상 개념을 배우는 데 직접 필요한 앞 개념을 고르세요.
- before 는 앞에서 배운 개념, after 는 대상 단원의 개념 번호입니다.
- 이 단계는 후보를 모으는 단계이므로, 필요할 가능성이 높으면 넣으세요.
- 주제만 비슷한 쌍은 넣지 마세요.
${JSON_FORMAT}`;

const VERIFY_PROMPT = `당신은 한국 2022 개정 수학 교육과정 전문가입니다. 후보 쌍마다 개념 내용을 읽고, 직접 선수관계인 쌍만 남기세요.
- 기준: before 를 모르면 after 의 정의·공식·증명을 이해할 수 없다.
- 관련이 있거나 알면 도움이 되는 정도면 제외하세요.
- 다른 개념을 거쳐 이어지는 간접 관계는 제외하세요.
- 후보에 없는 쌍을 만들지 마세요.
${JSON_FORMAT}`;

const body = (c: CrossConcept) => c.statement.slice(0, STATEMENT_MAX).replace(/\s+/g, " ");

export async function judgeCross(
  unitId: string,
  priors: CrossConcept[],
  targets: CrossConcept[],
  paths: Map<string, string>,
  deps: CrossDeps
): Promise<CrossJudgement> {
  const result: CrossJudgement = { unitId, candidates: 0, agreed: [], review: [], jevNone: 0, undecided: 0 };
  if (!priors.length || !targets.length) return result;

  // 프롬프트에는 앞 개념 1..n, 대상 개념 n+1..n+m 번호를 쓴다
  const all = [...priors, ...targets];
  const n = priors.length;
  const nums = all.map((_, i) => i + 1);
  const toIds = ([b, a]: Edge): Edge => [all[b - 1].id, all[a - 1].id];

  // [from, to) 번호 중 고른 개념을 단원 제목 아래에 늘어놓는다
  const list = (from: number, to: number, pick: (num: number) => boolean, withBody: boolean) => {
    let unit = "";
    return nums.slice(from, to).filter(pick).flatMap((num) => {
      const c = all[num - 1];
      const head = c.unitId === unit ? [] : [`## ${paths.get(c.unitId) ?? c.unitId}`];
      unit = c.unitId;
      return [...head, `${num}. ${c.title}`, ...(withBody ? [`   ${body(c)}`] : [])];
    }).join("\n");
  };
  const concepts = (pick: (num: number) => boolean, withBody: boolean) =>
    `[앞에서 배운 개념]\n${list(0, n, pick, withBody)}\n\n[대상 단원의 개념]\n${list(n, all.length, pick, withBody)}`;

  // 두 모델에 같은 질문을 한다. 한쪽이라도 실패하면 전체가 실패한다.
  const askBoth = (system: string, user: string): Promise<[Edge[], Edge[]]> => {
    const ask = async (name: string, fn: () => Promise<string>): Promise<Edge[]> => {
      for (let attempt = 0; ; attempt++) {
        const edges = parseEdges(await fn(), nums);
        if (edges) return edges.filter(([b, a]) => b <= n && a > n);
        if (attempt) throw new Error(`${name} 응답이 올바른 JSON 이 아닙니다.`); // 깨진 JSON 은 한 번 다시 요청
      }
    };
    return Promise.all([ask("Gemini", () => deps.gemini(user, system)), ask("Claude", () => deps.claude(user, system))]);
  };

  // 대상 개념별로 모아, 모델이 낸 순서와 상관없이 같은 묶음이 되게 한다
  const candidates = unionPairs(...(await askBoth(FIND_PROMPT, concepts(() => true, false)))).sort((x, y) => x[1] - y[1] || x[0] - y[0]);
  result.candidates = candidates.length;

  const disputes: CrossDispute[] = [];
  for (let i = 0; i < candidates.length; i += VERIFY_CHUNK) {
    const chunk = candidates.slice(i, i + VERIFY_CHUNK);
    const used = new Set(chunk.flat());
    const user = `[후보 쌍]\n${chunk.map(([b, a]) => `before ${b}, after ${a}`).join("\n")}\n\n[개념 내용] (수식은 backtick AsciiMath)\n\n${concepts((num) => used.has(num), true)}`;
    const [gemini, claude] = await askBoth(VERIFY_PROMPT, user);
    const compared = compareCross(chunk, gemini, claude);
    result.agreed.push(...compared.agreed.map(toIds));
    disputes.push(...compared.disputes);
  }

  const decided: (boolean | null)[] = new Array(disputes.length).fill(null);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(JEV_CONCURRENCY, disputes.length) }, async () => {
      while (cursor < disputes.length) {
        const i = cursor++;
        const [b, a] = disputes[i].edge;
        decided[i] = await deps.jev(all[b - 1], all[a - 1]);
      }
    })
  );
  result.review = disputes.filter((_, i) => decided[i] === true).map((d) => ({ ...d, edge: toIds(d.edge) }));
  result.jevNone = decided.filter((v) => v === false).length;
  result.undecided = decided.filter((v) => v === null).length;
  return result;
}

// conceptOrder 의 askJev 와 같은 요청 형식. 실패하면 null.
async function askJev(paths: Map<string, string>, prior: CrossConcept, target: CrossConcept): Promise<boolean | null> {
  const key = process.env.JEV_API_KEY || process.env.JEV_KEY;
  if (!key) return null;
  try {
    const raw = (await withRetry(() =>
      postJson(JEV_URL, { Authorization: `Bearer ${key}` }, {
        model: "jev-latest",
        state: `Two concepts from different units of the Korean 2022 math curriculum (math is AsciiMath in backticks)\n\nconcept A (taught earlier)\nunit: ${paths.get(prior.unitId) ?? prior.unitId}\ntitle: ${prior.title}\nstatement: ${body(prior)}\n\nconcept B\nunit: ${paths.get(target.unitId) ?? target.unitId}\ntitle: ${target.title}\nstatement: ${body(target)}`,
        questions: {
          order: {
            type: "choice",
            instructions: "Is concept A a direct prerequisite of concept B?",
            criteria: {
              prereq: "Concept A is a direct prerequisite of B: without A, the definition, formula or proof in B cannot be understood.",
              none: "Concept A is not a direct prerequisite of B (merely related, helpful, or connected only through another concept).",
            },
          },
        },
      })
    )) as { answers?: { order?: { choice?: string } } };
    const choice = raw.answers?.order?.choice;
    return choice === "prereq" ? true : choice === "none" ? false : null;
  } catch {
    return null;
  }
}

export function defaultCrossDeps(paths: Map<string, string>, onUsage?: (u: Usage) => void): CrossDeps {
  return {
    gemini: (user, system) => askGemini(user, system, onUsage),
    claude: (user, system) => askClaude(user, system, onUsage),
    jev: (prior, target) => askJev(paths, prior, target),
  };
}
