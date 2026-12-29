// 단원 간 선수관계 시험 적용: 몇 단원만 판정해 제안(proposals.csv)과 재현율·사용량(summary.json)을 낸다. DB 에는 저장하지 않는다.
// 사용: npm run concept-cross:trial -- --units L4-HCAL1-01,L4-HCAL1-03 --out <폴더> (--dry-run | --paid)
// --dry-run 의 결과 파일은 이름에 -dry 가 붙는다. 채점한 proposals.csv 가 있으면 덮어쓰지 않고 멈춘다.
// 단원 판정은 <폴더>/judgement-<단원>.json 에 남기고 다시 실행하면 재사용한다(유료 호출을 되풀이하지 않는다).
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { planCross, priorUnits } from "../src/lib/conceptCross.ts";
import {
  assertGoldMatches, assertNotScored, assertReusable, buildProposalsCsv, buildSummary, isJevDown, missingKeys, parseTrialArgs,
  type GoldPair, type Proposal, type UnitRun, type Verdict,
} from "../src/lib/conceptCrossTrial.ts";
import type { Edge } from "../src/lib/conceptOrder.ts";
import type { CrossConcept, CrossDeps, CrossJudgement } from "../src/lib/server/conceptCross.ts";
import type { Usage } from "../src/lib/server/conceptOrder.ts";

type Saved = { unitId: string; criteria: string; judgement: CrossJudgement; usage: Usage[]; jevCalls: number };

// 가짜 모델: 프롬프트의 번호(앞 개념 1..n, 대상 개념 n+1..)로 이 단원의 정답 쌍을 답한다.
// JEV 경로도 지나가도록 Claude 는 확인 단계에서 첫 쌍을 빼고, 가짜 JEV 는 그 쌍을 인정한다.
function dryDeps(unitId: string, concepts: CrossConcept[], gold: GoldPair[], onUsage: (u: Usage) => void): CrossDeps {
  const answer = (model: string, user: string, system: string) => {
    const verify = user.startsWith("[후보 쌍]");
    const num = (id: number) => {
      const i = concepts.findIndex((c) => c.id === id);
      return i >= 0 && `${user}\n`.includes(`\n${i + 1}. ${concepts[i].title}\n`) ? i + 1 : null;
    };
    let edges = gold.flatMap((g) => {
      const before = num(g.src);
      const after = num(g.dst);
      return before && after ? [{ before, after }] : [];
    });
    if (model === "dry-claude" && verify) edges = edges.slice(1);
    if (model === "dry-gemini") {
      console.log(`[${unitId}] ${verify ? "2단계(확인)" : "1단계(후보)"} 프롬프트: user ${user.length}자, system ${system.length}자`);
    }
    onUsage({ model, input: 0, output: 0 });
    return Promise.resolve(JSON.stringify({ edges }));
  };
  return {
    gemini: (user, system) => answer("dry-gemini", user, system),
    claude: (user, system) => answer("dry-claude", user, system),
    jev: () => Promise.resolve(true),
  };
}

function readSaved(file: string, unitId: string, criteria: string): Saved | null {
  if (!fs.existsSync(file)) return null;
  let saved: Saved;
  try {
    saved = JSON.parse(fs.readFileSync(file, "utf8")) as Saved;
  } catch {
    throw new Error(`저장된 판정 파일을 읽을 수 없습니다: ${file}`);
  }
  assertReusable(saved, unitId, criteria, file);
  return saved;
}

async function assertReadOnly(db: Pick<pg.Client, "query">, name: string): Promise<void> {
  const r = await db.query("SHOW default_transaction_read_only");
  if (r.rows[0].default_transaction_read_only !== "on") throw new Error(`${name} 연결이 읽기 전용이 아닙니다. 중단합니다.`);
}

function checkScored(file: string): void {
  if (fs.existsSync(file)) assertNotScored(fs.readFileSync(file, "utf8"));
}

// 필요한 것을 모두 읽고 연결을 닫는다. 모델을 부르는 동안에는 DB 연결이 없다.
async function load(units: string[]) {
  const { loadCross } = await import("../src/lib/server/conceptCross.ts");
  const { pool } = await import("../src/lib/server/l2oPool.ts");
  const { unitPaths } = await import("../src/lib/server/l2oUnits.ts");
  const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
  // 놀던 연결이 끊겨도 프로세스가 죽지 않게 한다. 쓰는 중에 끊기면 그 쿼리가 실패한다.
  const warn = (e: Error) => console.warn(`DB 연결 오류: ${e.message}`);
  client.on("error", warn);
  pool.on("error", warn);
  try {
    await client.connect();
    await assertReadOnly(client, "스크립트");
    await assertReadOnly(pool, "공용 Pool");

    const paths = await unitPaths();
    const existing: Edge[] = (await client.query("SELECT src_concept_id, dst_concept_id FROM kg.concept_prerequisites")).rows.map(
      (x) => [Number(x.src_concept_id), Number(x.dst_concept_id)]
    );
    const unitIds: string[] = (await client.query("SELECT DISTINCT unit_id FROM kg.concept_unit_edges WHERE is_active AND is_primary")).rows.map(
      (x) => x.unit_id
    );
    const unitsWithPrior = unitIds.filter((id) => priorUnits(id, unitIds).length).length;
    const loaded: { unitId: string; priors: CrossConcept[]; targets: CrossConcept[] }[] = [];
    for (const unitId of units) loaded.push({ unitId, ...(await loadCross(client, unitId)) });
    return { loaded, paths, existing, unitsWithPrior };
  } finally {
    await client.end().catch(() => {});
    await pool.end();
  }
}

async function main(): Promise<void> {
  const { units, out, dryRun } = parseTrialArgs(process.argv.slice(2));
  const suffix = dryRun ? "-dry" : "";
  const csvFile = path.join(out, `proposals${suffix}.csv`);
  // 연결이나 모델 호출 전에 확인한다
  if (!dryRun) {
    const missing = missingKeys(process.env);
    if (missing.length) throw new Error(`환경 변수가 없습니다: ${missing.join(", ")}`);
    checkScored(csvFile);
  }

  // 이 스크립트가 여는 모든 연결(서버 모듈의 공용 Pool 포함)을 읽기 전용으로. 서버 모듈을 import 하기 전에 정한다.
  process.env.PGOPTIONS = [process.env.PGOPTIONS, "-c default_transaction_read_only=on"].filter(Boolean).join(" ");
  const { CRITERIA_HASH, defaultCrossDeps, judgeCross } = await import("../src/lib/server/conceptCross.ts");

  // 유료 호출 전에 실패할 수 있는 일을 먼저 한다
  fs.mkdirSync(out, { recursive: true });
  const gold = JSON.parse(fs.readFileSync(new URL("../db/concept-cross-gold.json", import.meta.url), "utf8")) as GoldPair[];
  const { loaded, paths, existing, unitsWithPrior } = await load(units);
  assertGoldMatches(loaded, gold);

  const runs: UnitRun[] = [];
  const proposals: { edge: Edge; verdict: Verdict }[] = [];
  const concepts = new Map<number, CrossConcept>();
  const accepted: Edge[] = []; // 이번 실행의 앞 단원에서 두 모델이 합의한 관계. 뒤 단원의 순환·중복을 볼 때만 쓰고 저장하지 않는다

  // 뒤 단원의 파일이 문제여도 앞 단원에 비용을 쓰기 전에 멈추도록 먼저 모두 읽는다
  const files = loaded.map(({ unitId }) => {
    const file = path.join(out, `judgement-${dryRun ? "dry-" : ""}${unitId}.json`);
    return { file, saved: readSaved(file, unitId, CRITERIA_HASH) };
  });

  for (const [index, { unitId, priors, targets }] of loaded.entries()) {
    const all = [...priors, ...targets];
    for (const c of all) concepts.set(c.id, c);

    const { file } = files[index];
    let { saved } = files[index];
    const reused = saved !== null;
    if (saved) console.log(`[${unitId}] 저장된 판정을 재사용합니다: ${file}`);
    else {
      console.log(`[${unitId}] 판정 중 (앞 개념 ${priors.length}, 대상 개념 ${targets.length})`);
      const usage: Usage[] = [];
      const onUsage = (u: Usage) => void usage.push(u);
      const deps = dryRun ? dryDeps(unitId, all, gold.filter((g) => g.unitId === unitId), onUsage) : defaultCrossDeps(paths, onUsage);
      let jevCalls = 0;
      const inflight: Promise<string>[] = [];
      const track = (p: Promise<string>) => (inflight.push(p), p);
      const judgement = await judgeCross(unitId, priors, targets, paths, {
        gemini: (user, system) => track(deps.gemini(user, system)),
        claude: (user, system) => track(deps.claude(user, system)),
        jev: (prior, target) => {
          jevCalls++;
          return deps.jev(prior, target);
        },
      }).catch(async (err: unknown) => {
        // 한 모델이 실패해도 다른 쪽 호출은 과금되므로 끝나기를 기다렸다가 사용량을 남긴다
        for (const p of inflight) await p.catch(() => {});
        console.error(`[${unitId}] 판정 실패. 이 단원에서 쓴 사용량: ${JSON.stringify(usage)}`);
        throw err;
      });
      // 판정 파일을 남기면 다시 실행해도 미정인 채로 재사용되므로 저장하지 않는다
      if (isJevDown(judgement)) {
        throw new Error(
          `\n!!! [${unitId}] JEV 판정이 모두 실패했습니다 (미정 ${judgement.undecided}쌍). JEV 를 확인하세요.\n` +
            `이 단원의 판정은 저장하지 않고 중단합니다. 이 단원에서 쓴 사용량: ${JSON.stringify(usage)}`
        );
      }
      saved = { unitId, criteria: CRITERIA_HASH, judgement, usage, jevCalls };
      // 쓰다 끊긴 파일을 재사용하지 않도록 다 쓴 뒤에 이름을 바꾼다
      fs.writeFileSync(`${file}.tmp`, JSON.stringify(saved, null, 2));
      fs.renameSync(`${file}.tmp`, file);
    }

    const { judgement } = saved;
    if (judgement.undecided > 0) {
      console.warn(
        `\n!!! [${unitId}] 경고: JEV 미정 ${judgement.undecided}쌍. 이 쌍들은 제안에서 빠집니다.\n` +
          `이 파일을 지우고 다시 실행하면 이 단원을 다시 판정합니다(비용이 다시 듭니다): ${file}\n`
      );
    }
    const plan = planCross({
      existing: [...existing, ...accepted],
      agreed: judgement.agreed,
      review: judgement.review.map((d) => d.edge),
      rejected: [],
    });
    accepted.push(...plan.insert);
    proposals.push(
      ...plan.insert.map((edge) => ({ edge, verdict: "합의" as const })),
      ...plan.pending.map((edge) => ({ edge, verdict: "JEV" as const }))
    );
    runs.push({
      unitId,
      hasPrior: priors.length > 0,
      reused,
      candidates: judgement.candidates,
      agreed: judgement.agreed.length,
      jevNone: judgement.jevNone,
      undecided: judgement.undecided,
      cycles: plan.cycles.length,
      redundant: plan.redundant.length,
      usage: saved.usage,
      jevCalls: saved.jevCalls,
      trace: judgement.trace,
    });
  }

  // 재사용한 판정의 개념이 그 사이 빠졌으면 제목 없이 id 만 남긴다
  const describe = (id: number) => {
    const c = concepts.get(id);
    return { title: c?.title ?? "", unit: c ? (paths.get(c.unitId) ?? c.unitId) : "" };
  };
  const rows: Proposal[] = proposals.map(({ edge: [src, dst], verdict }) => {
    const a = describe(src);
    const b = describe(dst);
    return { src, srcTitle: a.title, srcUnit: a.unit, dst, dstTitle: b.title, dstUnit: b.unit, verdict };
  });
  const summary = buildSummary({ dryRun, units: runs, proposals, gold, existing, unitsWithPrior, unitOf: new Map([...concepts.values()].map((c) => [c.id, c.unitId])) });
  if (!dryRun) checkScored(csvFile); // 판정하는 동안 채점했을 수 있다
  fs.writeFileSync(csvFile, buildProposalsCsv(rows));
  fs.writeFileSync(path.join(out, `summary${suffix}.json`), `${JSON.stringify(summary, null, 2)}\n`);

  const { baseline, recall, recallAgreedOnly } = summary;
  console.log(`기존 관계만으로 이미 이어진 정답 ${baseline.found}/${baseline.gold}`);
  console.log(
    `제안 ${rows.length}개 (합의 ${summary.proposals.agree}, JEV ${summary.proposals.jev}). ` +
      `재현율 ${recall.found}/${recall.gold} (합의만 ${recallAgreedOnly.found}/${recallAgreedOnly.gold}). 결과: ${path.resolve(out)}`
  );
}

await main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
