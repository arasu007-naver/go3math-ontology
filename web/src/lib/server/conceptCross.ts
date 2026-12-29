import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { parseEdges, type Edge } from "@/lib/conceptOrder";
import { checkEdge, compareCross, isCrossUnit, planCross, priorUnits, sortCrossUnits, unionPairs, type CrossDispute } from "@/lib/conceptCross";
import { askClaude, askGemini, JEV_CONCURRENCY, JEV_URL, JSON_FORMAT, lockPrerequisites, STATEMENT_MAX, type Usage } from "./conceptOrder";
import { stripHtml } from "./legacyDb";
import { pool } from "./l2oPool";
import { unitPaths } from "./l2oUnits";
import { postJson, withRetry } from "./selectors/common";

// 단원을 넘는 개념 선수관계: Gemini·Claude 가 제목으로 후보를 모으고, 둘 다 본문으로 확인한다. 갈린 쌍은 JEV 가 정한다.
// 합의한 쌍과 JEV 가 인정한 쌍은 모두 kg.concept_prerequisite_reviews 에 대기로 넣는다. 사람이 승인해야 kg.concept_prerequisites 에 저장하고,
// judged_by 는 합의면 'concept-cross:agree', 아니면 'concept-cross:jev' 다.

export type CrossConcept = { id: number; unitId: string; title: string; statement: string };

export type CrossDeps = {
  gemini(user: string, system: string): Promise<string>;
  claude(user: string, system: string): Promise<string>;
  jev(prior: CrossConcept, target: CrossConcept): Promise<boolean | null>; // null = 미정
};

type Votes = { gemini: boolean; claude: boolean };

// 후보 쌍 하나가 단계마다 받은 판정. jev 는 묻지 않았으면 키가 없고, 물었는데 미정이면 null (JSON 에서도 구분된다).
export type CrossTrace = { edge: Edge; found: Votes; verified: Votes; jev?: boolean | null };

export type CrossJudgement = {
  unitId: string;
  candidates: number; // 두 모델이 낸 후보 쌍
  agreed: Edge[]; // 두 모델이 모두 확인한 관계
  review: CrossDispute[]; // 의견이 갈렸고 JEV 가 선수관계라고 한 관계
  jevNone: number;
  undecided: number;
  trace: CrossTrace[]; // 후보 순서
};

const VERIFY_CHUNK = 40;

const FIND_PROMPT = `당신은 한국 2022 개정 수학 교육과정 전문가입니다. [앞에서 배운 개념]과 [대상 단원의 개념] 제목을 보고, 대상 개념을 이해하거나 대상 개념의 대표 풀이를 해내는 데 직접 필요한 앞 개념을 고르세요.
- before 는 앞에서 배운 개념, after 는 대상 단원의 개념 번호입니다.
- 이 단계는 후보를 모으는 단계이므로, 필요할 가능성이 높으면 넣으세요.
- 주제만 비슷한 쌍은 넣지 마세요.
- 정의에 나오는 개념뿐 아니라, 대표 풀이에 늘 쓰는 계산 방법·식의 변형·방정식과 부등식의 풀이도 살펴보세요. 먼 앞 과목의 개념도 빠뜨리지 마세요.
${JSON_FORMAT}`;

const VERIFY_PROMPT = `당신은 한국 2022 개정 수학 교육과정 전문가입니다. 후보 쌍마다 개념 내용을 읽고, 직접 선수관계인 쌍만 남기세요.
- 기준: 다음 중 하나에 해당한다. (가) before 를 모르면 after 의 정의·공식·증명을 이해할 수 없다. (나) before 의 방법을 after 의 대표 풀이에 직접 쓰므로, 모르면 그 풀이를 해낼 수 없다.
- 관련이 있거나 알면 도움이 되는 정도, 일부 문제에서만 쓰는 정도면 제외하세요.
- 다른 개념을 거쳐 이어지는 간접 관계는 제외하세요.
- 후보에 없는 쌍을 만들지 마세요.
${JSON_FORMAT}`;

const JEV_QUESTION = {
  type: "choice",
  instructions: "Is concept A a direct prerequisite of concept B?",
  criteria: {
    prereq:
      "Concept A is a direct prerequisite of B: without A, either the definition, formula or proof in B cannot be understood, or the standard solution method of B cannot be carried out because it uses A directly.",
    none: "Concept A is not a direct prerequisite of B (merely related, helpful, used only in some problems, or connected only through another concept).",
  },
};

// 판정 기준이 바뀌었는지 알아보는 짧은 해시. 시험 도구가 옛 판정 파일을 섞어 쓰지 않는 데 쓴다.
export const CRITERIA_HASH = createHash("sha256").update(JSON.stringify([FIND_PROMPT, VERIFY_PROMPT, JEV_QUESTION])).digest("hex").slice(0, 12);

const body = (c: CrossConcept) => c.statement.slice(0, STATEMENT_MAX).replace(/\s+/g, " ");

export async function judgeCross(
  unitId: string,
  priors: CrossConcept[],
  targets: CrossConcept[],
  paths: Map<string, string>,
  deps: CrossDeps
): Promise<CrossJudgement> {
  const result: CrossJudgement = { unitId, candidates: 0, agreed: [], review: [], jevNone: 0, undecided: 0, trace: [] };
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
  const [foundGemini, foundClaude] = await askBoth(FIND_PROMPT, concepts(() => true, false));
  const candidates = unionPairs(foundGemini, foundClaude).sort((x, y) => x[1] - y[1] || x[0] - y[0]);
  const votes = (gemini: Edge[], claude: Edge[]) => {
    const g = new Set(gemini.map(String));
    const c = new Set(claude.map(String));
    return (e: Edge): Votes => ({ gemini: g.has(String(e)), claude: c.has(String(e)) });
  };
  const found = votes(foundGemini, foundClaude);
  result.candidates = candidates.length;

  const disputes: CrossDispute[] = [];
  const disputed: CrossTrace[] = []; // disputes 와 같은 순서. JEV 답을 여기에 적는다
  for (let i = 0; i < candidates.length; i += VERIFY_CHUNK) {
    const chunk = candidates.slice(i, i + VERIFY_CHUNK);
    const used = new Set(chunk.flat());
    const user = `[후보 쌍]\n${chunk.map(([b, a]) => `before ${b}, after ${a}`).join("\n")}\n\n[개념 내용] (수식은 backtick AsciiMath)\n\n${concepts((num) => used.has(num), true)}`;
    const [gemini, claude] = await askBoth(VERIFY_PROMPT, user);
    const compared = compareCross(chunk, gemini, claude);
    result.agreed.push(...compared.agreed.map(toIds));
    disputes.push(...compared.disputes);
    // 표는 그 쌍이 든 묶음의 응답에서만 센다
    const verified = votes(gemini, claude);
    for (const e of chunk) {
      const entry: CrossTrace = { edge: toIds(e), found: found(e), verified: verified(e) };
      result.trace.push(entry);
      if (entry.verified.gemini !== entry.verified.claude) disputed.push(entry);
    }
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
  disputed.forEach((entry, i) => (entry.jev = decided[i]));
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
        questions: { order: JEV_QUESTION },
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

type Db = Pick<PoolClient, "query">;

const toEdges = (rows: { src_concept_id: string; dst_concept_id: string }[]): Edge[] =>
  rows.map((x) => [Number(x.src_concept_id), Number(x.dst_concept_id)]);

export async function storedEdges(db: Db): Promise<Edge[]> {
  return toEdges((await db.query("SELECT src_concept_id, dst_concept_id FROM kg.concept_prerequisites")).rows);
}

async function unitsWithConcepts(db: Db): Promise<Map<string, number>> {
  const r = await db.query(`SELECT unit_id, count(*)::int AS n FROM kg.concept_unit_edges WHERE is_active AND is_primary GROUP BY unit_id`);
  return new Map(r.rows.filter((x) => isCrossUnit(x.unit_id)).map((x) => [x.unit_id, x.n]));
}

// 대상 단원의 개념과, 선수가 될 수 있는 앞 단원의 개념. 단원 순, 단원 안은 id 순.
export async function loadCross(db: Db, unitId: string): Promise<{ priors: CrossConcept[]; targets: CrossConcept[] }> {
  if (!isCrossUnit(unitId)) throw new Error(`대상 단원이 아닙니다: ${unitId}`);
  const priorIds = priorUnits(unitId, [...(await unitsWithConcepts(db)).keys()]);
  const unitIds = [...priorIds, unitId];
  const r = await db.query(
    `SELECT c.id, e.unit_id, c.title, c.statement FROM kg.concept_unit_edges e JOIN kg.math_concepts c ON c.id = e.concept_id
      WHERE e.unit_id = ANY($1::text[]) AND e.is_active AND e.is_primary ORDER BY c.id`,
    [unitIds]
  );
  const concepts: CrossConcept[] = r.rows.map((x) => ({
    id: Number(x.id),
    unitId: x.unit_id,
    title: stripHtml(x.title),
    statement: stripHtml(x.statement).slice(0, STATEMENT_MAX),
  }));
  const targets = concepts.filter((c) => c.unitId === unitId);
  if (!targets.length) throw new Error(`개념이 없는 단원입니다: ${unitId}`);
  const priors = concepts.filter((c) => c.unitId !== unitId).sort((a, b) => unitIds.indexOf(a.unitId) - unitIds.indexOf(b.unitId));
  return { priors, targets };
}

// 개념이 있고, 개념이 있는 앞 단원이 있는 단원.
export async function listCrossUnits(): Promise<{ unitId: string; path: string; concepts: number }[]> {
  const [counts, paths] = await Promise.all([unitsWithConcepts(pool), unitPaths()]);
  const all = [...counts.keys()];
  return sortCrossUnits(all)
    .filter((id) => priorUnits(id, all).length)
    .map((id) => ({ unitId: id, path: paths.get(id) ?? id, concepts: counts.get(id)! }));
}

export type CrossSaved = { pending: number; cyclesDropped: number; redundant: number; skippedRejected: number };

// 트랜잭션 안에서 부른다. 관계는 저장하지 않고, 대상 개념의 대기 행만 갈아 끼운다.
export async function saveCross(db: Db, targetIds: number[], j: CrossJudgement): Promise<CrossSaved> {
  await lockPrerequisites(db);
  const existing = await storedEdges(db);
  const rejectedRows = await db.query(
    `SELECT src_concept_id, dst_concept_id FROM kg.concept_prerequisite_reviews WHERE status = 'rejected' AND dst_concept_id = ANY($1::bigint[])`,
    [targetIds]
  );
  const rejected = new Set(toEdges(rejectedRows.rows).map(String));

  await db.query(`DELETE FROM kg.concept_prerequisite_reviews WHERE status = 'pending' AND dst_concept_id = ANY($1::bigint[])`, [targetIds]);
  const saved: CrossSaved = { pending: 0, cyclesDropped: 0, redundant: 0, skippedRejected: 0 };
  for (const { edge, gemini, claude } of [...j.agreed.map((e): CrossDispute => ({ edge: e, gemini: true, claude: true })), ...j.review]) {
    // 저장된 관계와만 비교한다. 다른 대기 쌍을 거쳐 이어지는 쌍은 넣어 두고 목록에서 가린다.
    const check = rejected.has(String(edge)) ? "rejected" : checkEdge(existing, edge);
    if (check === "rejected") saved.skippedRejected++;
    else if (check === "cycle") saved.cyclesDropped++;
    else if (check === "redundant") saved.redundant++;
    else {
      // 승인한 행은 남는다(ON CONFLICT DO NOTHING)
      const r = await db.query(
        `INSERT INTO kg.concept_prerequisite_reviews (src_concept_id, dst_concept_id, gemini, claude) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
        [...edge, gemini, claude]
      );
      saved.pending += r.rowCount ?? 0;
    }
  }
  return saved;
}

export type CrossReview = {
  src: number;
  dst: number;
  srcTitle: string;
  dstTitle: string;
  srcUnit: string; // 활성 단원이 없으면 빈 문자열
  dstUnit: string;
  srcPath: string;
  dstPath: string;
  gemini: boolean;
  claude: boolean;
};

// 승인을 기다리는 쌍. 저장된 관계나 합의한 다른 대기 쌍을 거쳐 이어지는 쌍은 가리고 개수만 센다.
export async function listCrossReviews(db: Db): Promise<{ reviews: CrossReview[]; hidden: number }> {
  const existing = await storedEdges(db);
  const r = await db.query(
    `SELECT v.src_concept_id, v.dst_concept_id, v.gemini, v.claude, s.title AS src_title, d.title AS dst_title,
            su.unit_id AS src_unit, du.unit_id AS dst_unit
       FROM kg.concept_prerequisite_reviews v
       JOIN kg.math_concepts s ON s.id = v.src_concept_id
       JOIN kg.math_concepts d ON d.id = v.dst_concept_id
       LEFT JOIN kg.concept_unit_edges su ON su.concept_id = s.id AND su.is_active AND su.is_primary
       LEFT JOIN kg.concept_unit_edges du ON du.concept_id = d.id AND du.is_active AND du.is_primary
      WHERE v.status = 'pending'`
  );
  const paths = await unitPaths();
  const all = r.rows.map((x): CrossReview => ({
    src: Number(x.src_concept_id),
    dst: Number(x.dst_concept_id),
    srcTitle: stripHtml(x.src_title),
    dstTitle: stripHtml(x.dst_title),
    srcUnit: x.src_unit ?? "",
    dstUnit: x.dst_unit ?? "",
    srcPath: paths.get(x.src_unit) ?? x.src_unit ?? "",
    dstPath: paths.get(x.dst_unit) ?? x.dst_unit ?? "",
    gemini: x.gemini,
    claude: x.claude,
  }));
  const edgesOf = (agreed: boolean) => all.filter((v) => (v.gemini && v.claude) === agreed).map((v): Edge => [v.src, v.dst]);
  const plan = planCross({ existing, agreed: edgesOf(true), review: edgesOf(false), rejected: [] });
  const visible = new Set([...plan.insert, ...plan.pending].map(String));

  const order = new Map(sortCrossUnits([...new Set(all.flatMap((v) => [v.srcUnit, v.dstUnit]))]).map((id, i) => [id, i]));
  const rank = (unit: string) => order.get(unit) ?? order.size; // 대상이 아닌 단원은 뒤로
  const reviews = all
    .filter((v) => visible.has(String([v.src, v.dst])))
    .sort((a, b) => rank(a.dstUnit) - rank(b.dstUnit) || a.dst - b.dst || rank(a.srcUnit) - rank(b.srcUnit) || a.src - b.src);
  return { reviews, hidden: all.length - reviews.length };
}

// 트랜잭션 안에서 부른다. 승인 시점의 관계 표로 다시 검사하고, 순환·중복이면 대기로 남긴다.
export async function decideCrossReview(
  db: Db,
  i: { src: number; dst: number; approve: boolean; actor: string }
): Promise<"approved" | "rejected" | "cycle" | "redundant" | "not_found"> {
  await lockPrerequisites(db);
  const pair = [i.src, i.dst];
  const found = await db.query(
    `SELECT gemini AND claude AS agreed FROM kg.concept_prerequisite_reviews WHERE src_concept_id = $1 AND dst_concept_id = $2 AND status = 'pending'`,
    pair
  );
  if (!found.rowCount) return "not_found";
  if (i.approve) {
    const check = checkEdge(await storedEdges(db), [i.src, i.dst]);
    if (check !== "ok") return check;
    await db.query(
      `INSERT INTO kg.concept_prerequisites (src_concept_id, dst_concept_id, judged_by) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [...pair, found.rows[0].agreed ? "concept-cross:agree" : "concept-cross:jev"]
    );
  }
  const status = i.approve ? "approved" : "rejected";
  await db.query(
    `UPDATE kg.concept_prerequisite_reviews SET status = $3, decided_by = $4, decided_at = now() WHERE src_concept_id = $1 AND dst_concept_id = $2`,
    [...pair, status, i.actor]
  );
  return status;
}

// 트랜잭션 안에서 부른다. 승인·거절을 대기로 돌린다. 승인이었으면 그 쌍의 'concept-cross:*' 관계만 지운다.
export async function undoCrossReview(db: Db, i: { src: number; dst: number }): Promise<{ status: "undone" | "not_found"; relationRemoved: boolean }> {
  await lockPrerequisites(db);
  const pair = [i.src, i.dst];
  const found = await db.query(
    `SELECT status FROM kg.concept_prerequisite_reviews WHERE src_concept_id = $1 AND dst_concept_id = $2 AND status <> 'pending'`,
    pair
  );
  if (!found.rowCount) return { status: "not_found", relationRemoved: false };
  let relationRemoved = false;
  if (found.rows[0].status === "approved") {
    const deleted = await db.query(
      `DELETE FROM kg.concept_prerequisites WHERE src_concept_id = $1 AND dst_concept_id = $2 AND judged_by LIKE 'concept-cross:%'`,
      pair
    );
    relationRemoved = !!deleted.rowCount;
  }
  await db.query(
    `UPDATE kg.concept_prerequisite_reviews SET status = 'pending', decided_by = NULL, decided_at = NULL WHERE src_concept_id = $1 AND dst_concept_id = $2`,
    pair
  );
  return { status: "undone", relationRemoved };
}

export type CrossResult = CrossSaved & {
  unitId: string;
  candidates: number;
  agreed: number;
  review: number;
  jevNone: number;
  undecided: number;
};

// 모델을 부르는 동안에는 트랜잭션도 연결도 잡지 않는다. 관계는 바뀌지 않으므로 KG 캐시는 그대로 둔다.
export async function runCrossUnit(unitId: string): Promise<CrossResult> {
  const { priors, targets } = await loadCross(pool, unitId);
  const paths = await unitPaths();
  const judged = await judgeCross(unitId, priors, targets, paths, defaultCrossDeps(paths));

  let saved: CrossSaved;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    saved = await saveCross(client, targets.map((c) => c.id), judged);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  const { candidates, agreed, review, jevNone, undecided } = judged;
  return { unitId, candidates, agreed: agreed.length, review: review.length, jevNone, undecided, ...saved };
}
