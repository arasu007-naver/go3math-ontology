import { cosine } from "../l2o/dedupe.ts";
import { subjectPrefixes, unitInPrefixes } from "../e2c/subjectMap.ts";
import { compareIds } from "./order.ts";
import type { Option, ProblemInput } from "./types.ts";

// §4.2 개념 후보 목록(두 모델 공통)
export type ConceptRow = { id: string; unitId: string; text: string }; // text: "과목 > 단원 > 개념명 — 한 줄 정의"

export type CandidateResult = { candidates: Option[]; fallback: boolean; poolSize: number; embedded: boolean };

const clip = (s: string) => s.slice(0, 2000);

// embed 가 null 이면(드라이런에서 캐시 미스) 임베딩 없이 범위 전체를 낸다(embedded=false).
export async function pickCandidates(
  problem: ProblemInput,
  all: ConceptRow[],
  opts: { subjectMap: Record<string, string[]>; max: number },
  embed: ((texts: string[]) => Promise<number[][] | null>) | null
): Promise<CandidateResult> {
  const prefixes = subjectPrefixes(problem.meta.subject ?? null, opts.subjectMap);
  let pool = prefixes ? all.filter((c) => unitInPrefixes(c.unitId, prefixes)) : [];
  const fallback = pool.length === 0;
  if (fallback) pool = all;
  const hints = new Set(problem.legacyHints.map((h) => h.conceptId));
  const poolSize = pool.length;
  let embedded = true;
  if (pool.length > opts.max) {
    const vecs = embed ? await embed([clip(`${problem.problemText}\n${problem.solutionText}`), ...pool.map((c) => c.text)]) : null;
    if (vecs) {
      const score = new Map(pool.map((c, i) => [c.id, cosine(vecs[0], vecs[i + 1])]));
      const top = [...pool].sort((a, b) => score.get(b.id)! - score.get(a.id)! || compareIds(a.id, b.id)).slice(0, opts.max);
      const keep = new Set(top.map((c) => c.id));
      pool = pool.filter((c) => keep.has(c.id) || hints.has(c.id));
    } else embedded = false;
  }
  // 힌트 개념은 범위 밖이어도 포함
  for (const id of hints) if (!pool.some((c) => c.id === id)) {
    const c = all.find((x) => x.id === id);
    if (c) pool.push(c);
  }
  const candidates = [...pool].sort((a, b) => compareIds(a.id, b.id)).map((c) => ({ id: c.id, text: c.text }));
  return { candidates, fallback, poolSize, embedded };
}
