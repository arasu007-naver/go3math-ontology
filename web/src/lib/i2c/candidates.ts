import { cosine } from "../l2o/dedupe.ts";
import { compareIds } from "../p2c/order.ts";
import type { ConceptRow as P2cConceptRow } from "../p2c/candidates.ts";
import { bundleText } from "./input.ts";
import type { IndexInput, Option } from "./types.ts";

// §4.2 개념 후보 목록(두 모델 공통). 정렬은 conceptId 오름차순(교육과정 순서로 정렬하지 않는다).
export type ConceptRow = P2cConceptRow & { title: string }; // text: "과목 > 단원 > 개념명 — 한 줄 정의"
export type CandidateResult = { candidates: Option[]; poolSize: number; embedded: boolean; forced: string[] };

const clip = (s: string) => s.slice(0, 2000);
export const normTitle = (s: string | null | undefined) => (s ?? "").normalize("NFC").toLowerCase().replace(/[\s ]+/g, "");

// 용어·영문 용어와 title 이 정규화 후 일치하는 개념
export function titleMatches(item: IndexInput, all: ConceptRow[]): string[] {
  const keys = new Set([normTitle(item.term), normTitle(item.dictionary?.englishTerm)].filter(Boolean));
  return all.filter((c) => keys.has(normTitle(c.title))).map((c) => c.id);
}

// embed 가 null 이면(드라이런에서 캐시 미스) 임베딩 없이 전체를 낸다(embedded=false).
export async function pickCandidates(
  item: IndexInput,
  all: ConceptRow[],
  opts: { max: number },
  embed: ((texts: string[]) => Promise<number[][] | null>) | null
): Promise<CandidateResult> {
  const forced = titleMatches(item, all);
  let pool = all;
  let embedded = true;
  if (all.length > opts.max) {
    const vecs = embed ? await embed([clip(bundleText(item)), ...all.map((c) => c.text)]) : null;
    if (vecs) {
      const score = new Map(all.map((c, i) => [c.id, cosine(vecs[0], vecs[i + 1])]));
      const top = [...all].sort((a, b) => score.get(b.id)! - score.get(a.id)! || compareIds(a.id, b.id)).slice(0, opts.max);
      const keep = new Set([...top.map((c) => c.id), ...forced]);
      pool = all.filter((c) => keep.has(c.id));
    } else embedded = false;
  }
  const candidates = [...pool].sort((a, b) => compareIds(a.id, b.id)).map((c) => ({ id: c.id, text: c.text }));
  return { candidates, poolSize: all.length, embedded, forced };
}
