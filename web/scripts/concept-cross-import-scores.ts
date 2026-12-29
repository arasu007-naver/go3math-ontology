// 시험 적용의 채점을 승인·거절로 옮긴다. 판정 파일의 쌍을 대기로 넣고, scores.txt 의 O 는 승인, X 는 거절한다.
// 사용: npm run concept-cross:import-scores -- --dir <시험 폴더> --actor <id> (--dry-run | --apply)
// 한 트랜잭션이라 하나라도 어긋나면 모두 되돌린다. --dry-run 은 끝까지 해 보고 되돌린다. 두 번 실행해도 결과가 같다.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { PoolClient } from "pg";
import { shortcutsLast, sortCrossUnits } from "../src/lib/conceptCross.ts";
import type { Edge } from "../src/lib/conceptOrder.ts";
import {
  decideCrossReview, listCrossReviews, loadCross, saveCross, storedEdges, type CrossJudgement, type CrossSaved,
} from "../src/lib/server/conceptCross.ts";
import { lockPrerequisites } from "../src/lib/server/conceptOrder.ts";
import { pool } from "../src/lib/server/l2oPool.ts";
import { dbTarget } from "./lib/dbTarget.mjs";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

type Db = Pick<PoolClient, "query">;
type Score = { edge: Edge; approve: boolean };
type ImportInput = { judgements: CrossJudgement[]; scores: Score[] };

export type ImportResult = {
  units: { unitId: string; saved: CrossSaved | null }[]; // null 이면 채점한 쌍이 이미 모두 들어 있어 다시 넣지 않았다
  approved: number;
  rejected: number;
  redundant: Edge[]; // O 지만 다른 O 나 저장된 관계로 이미 이어져 대기에 남긴 쌍
  already: number;
  visible: number;
  hidden: number;
};

const USAGE = `사용법: npm run concept-cross:import-scores -- --dir <시험 폴더> --actor <id> (--dry-run | --apply)
  --dry-run  끝까지 해 본 뒤 모두 되돌립니다.
  --apply    승인한 관계를 저장합니다.`;

export function parseImportArgs(argv: string[]): { dir: string; actor: string; dryRun: boolean } {
  const fail = (reason: string): never => {
    throw new Error(`${reason}\n${USAGE}`);
  };
  const values: Record<string, string> = {};
  const flags = new Set<string>();
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run" || arg === "--apply") flags.add(arg);
    else if (arg === "--dir" || arg === "--actor") {
      const value = argv[++i]?.trim();
      if (!value || value.startsWith("--")) fail(`${arg} 값이 없습니다.`);
      values[arg] = value;
    } else fail(`알 수 없는 인자: ${arg}`);
  }
  if (flags.size !== 1) fail("--dry-run 과 --apply 중 하나만 지정해야 합니다.");
  for (const name of ["--dir", "--actor"]) if (!values[name]) fail(`${name} 값이 필요합니다.`);
  return { dir: values["--dir"], actor: values["--actor"], dryRun: flags.has("--dry-run") };
}

const show = ([src, dst]: Edge) => `${src}>${dst}`;
const judged = (j: CrossJudgement): Edge[] => [...j.agreed, ...j.review.map((d) => d.edge)];

// 한 줄에 `src>dst O|X 이유`. 이유는 저장할 곳이 없어 읽지 않는다.
function parseScores(text: string): Score[] {
  const seen = new Set<string>();
  const scores = text.split(/\r?\n/).flatMap((line, i): Score[] => {
    if (!line.trim()) return [];
    const m = /^(\d+)>(\d+) ([OX])(?:\s.*)?$/.exec(line.trim());
    if (!m) throw new Error(`scores.txt ${i + 1}번째 줄을 읽을 수 없습니다: ${line}`);
    const edge: Edge = [Number(m[1]), Number(m[2])];
    if (seen.has(show(edge))) throw new Error(`scores.txt ${i + 1}번째 줄이 앞줄과 겹칩니다: ${show(edge)}`);
    seen.add(show(edge));
    return [{ edge, approve: m[3] === "O" }];
  });
  if (!scores.length) throw new Error("scores.txt 에 채점한 쌍이 없습니다.");
  return scores;
}

// DB 를 열기 전에 파일을 모두 읽고 확인한다.
export function readImport(dir: string): ImportInput {
  const unitIds = sortCrossUnits(fs.readdirSync(dir).flatMap((name) => /^judgement-(.+)\.json$/.exec(name)?.[1] ?? []));
  if (!unitIds.length) throw new Error(`판정 파일이 없습니다: ${dir}`);
  const judgements = unitIds.map((unitId) => {
    const file = path.join(dir, `judgement-${unitId}.json`);
    const saved = JSON.parse(fs.readFileSync(file, "utf8")) as { unitId: string; judgement: CrossJudgement };
    if (saved.unitId !== unitId || saved.judgement?.unitId !== unitId) throw new Error(`판정 파일의 단원이 다릅니다: ${file}`);
    return saved.judgement;
  });
  const scores = parseScores(fs.readFileSync(path.join(dir, "scores.txt"), "utf8"));
  const known = new Set(judgements.flatMap(judged).map(show));
  const unknown = scores.filter((s) => !known.has(show(s.edge)));
  if (unknown.length) throw new Error(`판정 파일에 없는 쌍을 채점했습니다: ${unknown.map((s) => show(s.edge)).join(", ")}`);
  return { judgements, scores };
}

async function reviewStatuses(db: Db): Promise<Map<string, string>> {
  const r = await db.query("SELECT src_concept_id, dst_concept_id, status FROM kg.concept_prerequisite_reviews");
  return new Map(r.rows.map((x) => [show([Number(x.src_concept_id), Number(x.dst_concept_id)]), x.status]));
}

// 트랜잭션 안에서 부른다. 오류를 던지면 부른 쪽이 모두 되돌린다.
export async function importScores(db: Db, { judgements, scores }: ImportInput, actor: string): Promise<ImportResult> {
  await lockPrerequisites(db);
  const result: ImportResult = { units: [], approved: 0, rejected: 0, redundant: [], already: 0, visible: 0, hidden: 0 };

  // 승인하기 전에 모든 단원을 대기로 넣는다. 다시 넣으면 중복으로 대기에 남긴 쌍이 빠지므로, 채점한 쌍이 모두 있는 단원은 건너뛴다.
  const before = await reviewStatuses(db);
  const scored = new Set(scores.map((s) => show(s.edge)));
  for (const j of judgements) {
    const pairs = judged(j).map(show).filter((key) => scored.has(key));
    if (pairs.length && pairs.every((key) => before.has(key))) {
      result.units.push({ unitId: j.unitId, saved: null });
      continue;
    }
    const { priors, targets } = await loadCross(db, j.unitId);
    const priorIds = new Set(priors.map((c) => c.id));
    const targetIds = new Set(targets.map((c) => c.id));
    const moved = judged(j).filter(([src, dst]) => !priorIds.has(src) || !targetIds.has(dst));
    if (moved.length) throw new Error(`[${j.unitId}] 판정한 뒤 개념의 단원이 바뀌었습니다: ${moved.map(show).join(", ")}`);
    result.units.push({ unitId: j.unitId, saved: await saveCross(db, [...targetIds], j) });
  }

  const statuses = await reviewStatuses(db);
  // 다른 O 를 거쳐 이어지는 O 는 맨 나중에 승인해, 채점 순서와 상관없이 중복으로 대기에 남긴다
  const accepted = shortcutsLast(await storedEdges(db), scores.filter((s) => s.approve).map((s) => s.edge));
  const ordered = [...scores.filter((s) => !s.approve), ...accepted.map((edge): Score => ({ edge, approve: true }))];
  for (const { edge, approve } of ordered) {
    const key = show(edge);
    const status = statuses.get(key);
    if (status === "approved" || status === "rejected") {
      if ((status === "approved") !== approve) {
        throw new Error(`이미 다르게 정한 쌍입니다: ${key} (채점 ${approve ? "O" : "X"}, 저장된 결정 ${status === "approved" ? "승인" : "거절"})`);
      }
      result.already++;
      continue;
    }
    const decided = await decideCrossReview(db, { src: edge[0], dst: edge[1], approve, actor });
    if (decided === "cycle") throw new Error(`${key} 를 승인하면 순환이 생깁니다.`);
    if (decided === "not_found") throw new Error(`대기에 없는 쌍입니다: ${key} (저장된 관계와 순환이거나 이미 이어져 있습니다)`);
    if (decided === "redundant") result.redundant.push(edge);
    else result[decided]++;
  }

  const { reviews, hidden } = await listCrossReviews(db);
  return { ...result, visible: reviews.length, hidden };
}

export async function runImport(i: { dir: string; actor: string; dryRun: boolean }): Promise<ImportResult> {
  const input = readImport(i.dir);
  const client = await pool.connect();
  try {
    console.log(`대상 DB: ${await dbTarget(client)}`);
    await client.query("BEGIN");
    const result = await importScores(client, input, i.actor);
    await client.query(i.dryRun ? "ROLLBACK" : "COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  const args = parseImportArgs(process.argv.slice(2));
  try {
    const r = await runImport(args);
    for (const { unitId, saved } of r.units) {
      console.log(
        saved
          ? `[${unitId}] 대기에 넣음 ${saved.pending}, 순환 ${saved.cyclesDropped}, 이미 이어짐 ${saved.redundant}, 거절한 쌍 ${saved.skippedRejected}`
          : `[${unitId}] 채점한 쌍이 이미 모두 들어 있어 다시 넣지 않음`
      );
    }
    const left = r.redundant.length ? ` (${r.redundant.map(show).join(", ")})` : "";
    console.log(`승인 ${r.approved}, 거절 ${r.rejected}, 중복으로 대기에 남음 ${r.redundant.length}${left}, 이미 결정됨 ${r.already}`);
    console.log(`승인 대기: 보임 ${r.visible}, 가림 ${r.hidden}`);
    console.log(args.dryRun ? "--dry-run 이라 모두 되돌렸습니다." : "저장했습니다.");
    if (!args.dryRun && r.approved) await refreshKgCache();
  } finally {
    await pool.end();
  }
}

// 테스트에서 import 할 때는 실행하지 않는다
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
