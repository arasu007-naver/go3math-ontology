import type { RowDataPacket } from "mysql2/promise";
import type { RawProblem } from "../../e2c/preprocess.ts";
import type { ApplySource } from "../apply.ts";
import { PROBLEM_COLS as C, PROBLEM_TABLE, PROBLEM_TARGET } from "../schema-names.ts";
import { legacyPool } from "./db.ts";

// 기출문제 원본 조회(SELECT 만)
export type ProblemFilter = { subject?: string; year?: number };

function where(f: ProblemFilter): { sql: string; args: unknown[] } {
  const parts = [PROBLEM_TARGET];
  const args: unknown[] = [];
  if (f.subject) {
    parts.push(`${C.subject} = ?`);
    args.push(f.subject);
  }
  if (f.year) {
    parts.push(`${C.year} = ?`);
    args.push(f.year);
  }
  return { sql: parts.join(" AND "), args };
}

export async function listProblemIds(f: ProblemFilter = {}): Promise<number[]> {
  const w = where(f);
  const [rows] = await legacyPool().query<RowDataPacket[]>(`SELECT ${C.id} AS id FROM ${PROBLEM_TABLE} WHERE ${w.sql} ORDER BY ${C.id}`, w.args);
  return rows.map((r) => Number(r.id));
}

const num = (v: unknown) => (v == null ? null : Number(v));

export async function getRawProblems(ids: number[]): Promise<RawProblem[]> {
  if (!ids.length) return [];
  const [rows] = await legacyPool().query<RowDataPacket[]>(
    `SELECT ${C.id} AS id, ${C.statement} AS statement, ${C.note} AS note, ${C.year} AS year, ${C.month} AS month, ${C.subscriber} AS subscriber,
            ${C.subject} AS subject, ${C.number} AS number, ${C.points} AS points, ${C.imgPath} AS img_path
       FROM ${PROBLEM_TABLE} WHERE ${PROBLEM_TARGET} AND ${C.id} IN (?) ORDER BY ${C.id}`,
    [ids]
  );
  return rows.map((r) => ({
    id: Number(r.id), statement: r.statement ?? null, note: r.note ?? null, year: num(r.year), month: num(r.month),
    subscriber: r.subscriber ?? null, subject: r.subject ?? null, number: num(r.number), points: num(r.points), imgPath: r.img_path ?? null,
  }));
}

// apply 용: 분류 입력에는 쓰지 않는 정답까지 읽는다
export async function getApplySources(ids: number[]): Promise<ApplySource[]> {
  if (!ids.length) return [];
  const raws = await getRawProblems(ids);
  const [rows] = await legacyPool().query<RowDataPacket[]>(`SELECT ${C.id} AS id, ${C.answer} AS answer, ${C.answerHtml} AS answer_html FROM ${PROBLEM_TABLE} WHERE ${C.id} IN (?)`, [ids]);
  const answers = new Map(rows.map((r) => [Number(r.id), r]));
  return raws.map((raw) => {
    const a = answers.get(raw.id);
    return { ...raw, answer: a?.answer == null ? null : String(a.answer), answerHtml: a?.answer_html == null ? null : String(a.answer_html) };
  });
}
