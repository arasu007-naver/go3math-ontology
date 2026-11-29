import { ELISION, preprocess, type RawProblem } from "../e2c/preprocess.ts";
import { sha256 } from "../e2c/hash.ts";
import type { Option, ProblemInput } from "./types.ts";

// §4.1 전처리. 정규화·단계 분할·잘림은 e2c preprocess 를 그대로 쓴다(같은 규칙: 40자, 6,000자).
export type Prepared = { input: ProblemInput; skip: "skipped_no_text" | "skipped_no_solution" | null };

const opt = <T,>(v: T | null | undefined) => (v == null ? undefined : v);

export function buildProblemInput(raw: RawProblem): Prepared {
  const p = preprocess(raw);
  const input: ProblemInput = {
    problemId: p.id,
    meta: {
      year: opt(p.meta.year),
      exam: opt(p.meta.exam),
      month: opt(p.meta.month),
      subject: opt(p.meta.subject),
      number: opt(p.meta.number),
      points: opt(p.meta.points),
    },
    problemText: p.problemText,
    solutionText: p.solutionText,
    steps: p.keySteps.map((s) => (s.id ? `${s.id}: ${s.text}` : ELISION)), // "S3: …" 원래 번호 유지
    legacyHints: [],
    truncated: p.truncated,
    inputHash: p.inputHash,
  };
  const skip = p.skipped ? "skipped_no_text" : !p.solutionText.trim() ? "skipped_no_solution" : null;
  return { input, skip };
}

// §4.2 후보 집합 해시: 정렬된 id 목록
export const candidateSetHash = (c: Option[]) => sha256(JSON.stringify(c.map((o) => o.id).sort()));

// model_call 멱등 키: problem.inputHash + candidate_set_hash + prompt_version + model (+ JEV 는 제안 내용)
export const callInputHash = (p: { inputHash: string; candidateSetHash: string; promptVersion: string; model: string; context?: string }) =>
  sha256(JSON.stringify([p.inputHash, p.candidateSetHash, p.promptVersion, p.model, p.context ?? ""]));
