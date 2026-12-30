import { resolveExam, type RawProblem } from "../e2c/preprocess.ts";
import { stripHtml, withImageSrc } from "../server/legacyDb.ts";
import type { ProblemResult } from "./types.ts";

// p2c apply: 분류가 끝난 기출문제를 KG(kg.problems, problem_concept_edges, problem_unit_edges)에 반영한다.
// 기본은 dry-run. p2c 가 만들지 않은 연결(교재 적재, 사람의 전이)은 바꾸지 않고 충돌로 보고한다.
export const APPLY_STATUSES = ["auto_confirmed", "reviewed", "overridden"] as const; // i2c apply 와 같은 대상
export const P2C_SOURCE = "p2c"; // 관계 테이블 source 값. 이 값인 연결만 교체한다
export const NO_ANSWER = "정답 미등록"; // kg.problems.answer_md 는 빈 값을 받지 않는다

export type ApplySource = RawProblem & { answer: string | null; answerHtml: string | null };

export type KgProblemRow = {
  legacyId: number; // question_units.id
  externalId: string;
  sourceBook: string;
  sectionLabel: string;
  questionFormat: "선택형" | "서술형/단답형";
  examTag: string | null;
  problemNum: number | null;
  problemMd: string;
  answerMd: string;
  solutionMd: string;
  problemHtml: string;
  answerHtml: string;
  solutionHtml: string;
  meta: Record<string, unknown>;
};
export type KgEdge = { id: number; conceptId: string; isPrimary: boolean; source: string };
export type KgUnitEdge = { id: number; unitId: string; source: string };
export type NewEdge = { conceptId: string; isPrimary: boolean; judgedBy: string; confidence: number | null };
export type KgProblem = { id: number; externalId: string; isActive: boolean; conceptEdges: KgEdge[]; unitEdges: KgUnitEdge[]; handEdited: boolean };

export type ApplyState = {
  results: ProblemResult[]; // 아직 APPLY_STATUSES 인 행만
  sources: Map<number, ApplySource>;
  problems: Map<number, KgProblem>; // question_units.id → 이미 있는 KG 문제
  concepts: Set<string>; // 결과가 가리키는 개념 중 KG 에 있는 것
  units: Set<string>;
};

export interface ApplyBackend {
  targetIds(): Promise<number[]>;
  transaction<T>(fn: () => Promise<T>): Promise<T>;
  load(ids: number[]): Promise<ApplyState>;
  saveProblem(row: KgProblemRow): Promise<number>; // legacyId 기준 upsert → kg.problems.id
  replaceConceptEdges(problemId: number, old: KgEdge[], want: NewEdge[]): Promise<void>; // want[0] 이 주 개념
  replaceUnitEdge(problemId: number, old: KgUnitEdge[], unitId: string | null, judgedBy: string): Promise<void>;
  markApplied(problemIds: number[]): Promise<void>;
  workLog(summary: string, count: number, detail: Record<string, unknown>): Promise<void>;
}

export type SkipReason = "no_source" | "no_concept" | "unknown_concept" | "inactive" | "conflict";
export const SKIP_LABELS: Record<SkipReason, string> = {
  no_source: "원본 문항 없음",
  no_concept: "주 개념 없음",
  unknown_concept: "KG 에 없는 개념",
  inactive: "KG 에서 비활성화된 문제",
  conflict: "다른 출처의 개념 연결과 충돌",
};

export type ApplySummary = {
  dryRun: boolean;
  targets: number;
  created: number; // 새로 만든 kg.problems
  unchanged: number; // 개념 연결이 이미 같은 문제
  edgesInserted: number;
  edgesDeactivated: number;
  applied: number;
  skipped: Partial<Record<SkipReason, number[]>>; // 사유 → question_units.id
};

export const externalIdOf = (legacyId: number) => `QU-${legacyId}`;

export function problemRow(raw: ApplySource): KgProblemRow {
  const img = raw.imgPath ?? null;
  const exam = resolveExam(raw.subscriber, raw.month);
  const answerRaw = raw.answerHtml?.trim() ? raw.answerHtml : raw.answer?.trim() ? raw.answer : "";
  const problemMd = stripHtml(raw.statement) || (raw.statement ?? "").trim(); // 그림만 있는 문항은 원문을 둔다
  const tag = [raw.year, exam, raw.subject, raw.number == null ? null : `${raw.number}번`].filter((x) => x != null && x !== "").join(" ");
  return {
    legacyId: raw.id,
    externalId: externalIdOf(raw.id),
    sourceBook: raw.subscriber?.trim() || "기출",
    sectionLabel: exam ?? "",
    questionFormat: /[①②③④⑤]/.test(problemMd) ? "선택형" : "서술형/단답형",
    examTag: tag || null,
    problemNum: raw.number,
    problemMd,
    answerMd: stripHtml(answerRaw) || answerRaw.trim() || NO_ANSWER,
    solutionMd: stripHtml(raw.note),
    // HTML 은 problemLegacySync 와 같은 방식으로 만든다(동기화 때 변경으로 잡히지 않게)
    problemHtml: withImageSrc(raw.statement, img),
    answerHtml: withImageSrc(answerRaw, img),
    solutionHtml: withImageSrc(raw.note, img),
    meta: {
      origin: P2C_SOURCE, year: raw.year, month: raw.month, exam, subject: raw.subject, points: raw.points,
      ...(answerRaw ? {} : { answerMissing: true }),
    },
  };
}

export function desiredEdges(r: ProblemResult): NewEdge[] {
  if (!r.primaryConceptId) return [];
  const judgedBy = `p2c:${r.decisionSource ?? "unknown"}`;
  const confidence = r.decisionSource === "jev" ? r.jevConfidence : null;
  const secondary = [...new Set(r.secondaryConceptIds)].filter((c) => c !== r.primaryConceptId).slice(0, 2);
  return [r.primaryConceptId, ...secondary].map((conceptId, i) => ({ conceptId, isPrimary: i === 0, judgedBy, confidence }));
}

const key = (e: { conceptId: string; isPrimary: boolean }) => `${e.isPrimary ? "P" : "S"}:${e.conceptId}`;
const sameEdges = (old: KgEdge[], want: NewEdge[]) => {
  const have = new Set(old.map(key));
  return old.length === want.length && want.every((w) => have.has(key(w)));
};

type Plan = { skip: SkipReason } | { row: KgProblemRow; current: KgProblem | null; want: NewEdge[]; same: boolean };

function plan(r: ProblemResult, st: ApplyState): Plan {
  const raw = st.sources.get(r.problemId);
  if (!raw?.statement?.trim()) return { skip: "no_source" };
  const want = desiredEdges(r);
  if (!want.length) return { skip: "no_concept" };
  if (want.some((w) => !st.concepts.has(w.conceptId))) return { skip: "unknown_concept" };
  const current = st.problems.get(r.problemId) ?? null;
  if (current && !current.isActive) return { skip: "inactive" };
  const old = current?.conceptEdges ?? [];
  const same = sameEdges(old, want);
  // 사람이 단원 문제로 옮긴 문제는 남은 연결만 봐서는 알 수 없어 이력(handEdited)도 본다
  if (!same && (current?.handEdited || old.some((e) => e.source !== P2C_SOURCE))) return { skip: "conflict" };
  return { row: problemRow(raw), current, want, same };
}

export async function runApply(be: ApplyBackend, opts: { write: boolean; ids?: number[]; limit?: number; chunk?: number }): Promise<ApplySummary> {
  let ids = await be.targetIds();
  if (opts.ids) {
    const only = new Set(opts.ids);
    ids = ids.filter((id) => only.has(id));
  }
  if (opts.limit) ids = ids.slice(0, opts.limit);
  const sum: ApplySummary = { dryRun: !opts.write, targets: ids.length, created: 0, unchanged: 0, edgesInserted: 0, edgesDeactivated: 0, applied: 0, skipped: {} };
  const size = opts.chunk ?? 200;

  const applyChunk = async (chunk: number[]) => {
    const st = await be.load(chunk);
    const part = { created: 0, unchanged: 0, edgesInserted: 0, edgesDeactivated: 0 };
    const skipped: [SkipReason, number][] = [];
    const done: number[] = [];
    for (const r of st.results) {
      const p = plan(r, st);
      if ("skip" in p) {
        skipped.push([p.skip, r.problemId]);
        continue;
      }
      const old = p.current?.conceptEdges ?? [];
      if (!p.current) part.created++;
      if (p.same) part.unchanged++;
      else {
        part.edgesDeactivated += old.length;
        part.edgesInserted += p.want.length;
      }
      if (!opts.write) continue;
      const own = !p.current || p.current.externalId === p.row.externalId; // 교재 등 다른 경로로 들어온 문제는 본문·단원을 바꾸지 않는다
      const problemId = own ? await be.saveProblem(p.row) : p.current!.id;
      if (!p.same) await be.replaceConceptEdges(problemId, old, p.want);
      if (own) {
        const units = p.current?.unitEdges ?? [];
        const unitId = r.finalUnitId && st.units.has(r.finalUnitId) ? r.finalUnitId : null;
        const settled = units.length ? units.length === 1 && units[0].unitId === unitId : unitId == null;
        if (!settled && units.every((u) => u.source === P2C_SOURCE)) await be.replaceUnitEdge(problemId, units, unitId, p.want[0].judgedBy);
      }
      done.push(r.problemId);
    }
    if (done.length) await be.markApplied(done);
    return { part, skipped, applied: done.length };
  };

  try {
    for (let i = 0; i < ids.length; i += size) {
      const chunk = ids.slice(i, i + size);
      const res = opts.write ? await be.transaction(() => applyChunk(chunk)) : await applyChunk(chunk);
      // 커밋된 묶음만 합산한다
      for (const k of ["created", "unchanged", "edgesInserted", "edgesDeactivated"] as const) sum[k] += res.part[k];
      for (const [reason, id] of res.skipped) (sum.skipped[reason] ??= []).push(id);
      sum.applied += res.applied;
    }
  } finally {
    if (sum.applied) {
      const skipped = Object.fromEntries(Object.entries(sum.skipped).map(([k, v]) => [k, v.length]));
      await be.workLog(
        `기출문제 분류 반영 ${sum.applied}건(문제 ${sum.created}개 추가, 개념 연결 ${sum.edgesInserted}개 추가, ${sum.edgesDeactivated}개 비활성화)`,
        sum.applied,
        { script: "p2c apply", ...sum, skipped }
      );
    }
  }
  return sum;
}
