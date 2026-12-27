// 단원 간 선수관계 시험 적용(scripts/concept-cross-trial.ts): 인자 해석, CSV, 요약. 순수 함수.
import { isCrossUnit, scoreCross, sortCrossUnits } from "./conceptCross.ts";
import type { Edge } from "./conceptOrder.ts";
import type { Usage } from "./server/conceptOrder.ts";

export type GoldPair = { unitId: string; src: number; dst: number; srcTitle: string; dstTitle: string };

export type Verdict = "합의" | "JEV";

export type Proposal = {
  src: number;
  srcTitle: string;
  srcUnit: string;
  dst: number;
  dstTitle: string;
  dstUnit: string;
  verdict: Verdict;
};

export type UnitRun = {
  unitId: string;
  hasPrior: boolean; // 앞 단원이 없으면 모델을 부르지 않는다
  reused: boolean; // 저장해 둔 판정을 다시 썼는지
  candidates: number;
  agreed: number;
  jevNone: number;
  undecided: number;
  cycles: number;
  redundant: number;
  usage: Usage[]; // 모델 호출 한 번에 한 항목
  jevCalls: number;
};

export const TRIAL_USAGE = `사용법: npm run concept-cross:trial -- --units <단원 id,...> --out <폴더> (--dry-run | --paid)
  --dry-run  모델을 부르지 않고 가짜 응답으로 전체 흐름을 확인합니다.
  --paid     유료 모델을 부릅니다.`;

export function parseTrialArgs(argv: string[]): { units: string[]; out: string; dryRun: boolean } {
  const fail = (reason: string): never => {
    throw new Error(`${reason}\n${TRIAL_USAGE}`);
  };
  let units: string[] = [];
  let out = "";
  const flags = new Set<string>();
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run" || arg === "--paid") flags.add(arg);
    else if (arg === "--units" || arg === "--out") {
      const value = argv[++i];
      if (!value || value.startsWith("--")) fail(`${arg} 값이 없습니다.`);
      if (arg === "--out") out = value;
      else units = value.split(",").map((s) => s.trim()).filter(Boolean);
    } else fail(`알 수 없는 인자: ${arg}`);
  }
  if (flags.size !== 1) fail("--dry-run 과 --paid 중 하나만 지정해야 합니다.");
  if (!units.length) fail("--units 가 필요합니다.");
  if (!out) fail("--out 이 필요합니다.");
  const bad = units.find((id) => !isCrossUnit(id));
  if (bad) fail(`대상 단원이 아닙니다: ${bad}`);
  return { units: sortCrossUnits([...new Set(units)]), out, dryRun: flags.has("--dry-run") };
}

// 스프레드시트가 수식으로 실행하지 않게 막고, 필요한 칸만 따옴표로 감싼다.
function csvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

// Excel 이 한글을 읽도록 BOM 을 붙인다. 맞음 칸은 사람이 채운다.
export function buildProposalsCsv(rows: Proposal[]): string {
  const lines = [
    ["앞 개념 id", "앞 개념", "앞 단원", "대상 개념 id", "대상 개념", "대상 단원", "판정", "맞음"],
    ...rows.map((r) => [String(r.src), r.srcTitle, r.srcUnit, String(r.dst), r.dstTitle, r.dstUnit, r.verdict, ""]),
  ];
  return `\uFEFF${lines.map((cells) => `${cells.map(csvCell).join(",")}\r\n`).join("")}`;
}

type ModelUsage = { model: string; calls: number; input: number; output: number };

function sumUsage(usage: Usage[]): ModelUsage[] {
  const models = new Map<string, ModelUsage>();
  for (const u of usage) {
    const m = models.get(u.model) ?? { model: u.model, calls: 0, input: 0, output: 0 };
    models.set(u.model, { model: u.model, calls: m.calls + 1, input: m.input + u.input, output: m.output + u.output });
  }
  return [...models.values()];
}

export function buildSummary(i: {
  dryRun: boolean;
  units: UnitRun[];
  proposals: { edge: Edge; verdict: Verdict }[];
  gold: GoldPair[];
  existing: Edge[]; // 실행 전 DB 의 관계
  unitsWithPrior: number; // 전체 실행에서 모델을 부를 단원 수
}) {
  const ran = new Set(i.units.map((u) => u.unitId));
  const gold = i.gold.filter((g) => ran.has(g.unitId));
  const recall = (edges: Edge[]) => {
    const score = scoreCross(edges, gold.map((g): Edge => [g.src, g.dst]), i.existing);
    const missed = new Set(score.missed.map((e) => e.join()));
    return { gold: gold.length, found: score.found, recall: score.recall, missed: gold.filter((g) => missed.has(`${g.src},${g.dst}`)) };
  };

  const measured = i.units.filter((u) => u.hasPrior);
  // 잰 단원의 단원당 평균 × 앞 단원이 있는 단원 수
  const scale = (n: number) => (measured.length ? Math.round((n / measured.length) * i.unitsWithPrior) : 0);

  return {
    dryRun: i.dryRun,
    units: i.units.map(({ unitId, reused, candidates, agreed, jevNone, undecided, cycles, redundant }) => ({
      unitId, reused, candidates, agreed, jevNone, undecided, cycles, redundant,
    })),
    proposals: {
      agree: i.proposals.filter((p) => p.verdict === "합의").length,
      jev: i.proposals.filter((p) => p.verdict === "JEV").length,
    },
    recall: recall(i.proposals.map((p) => p.edge)),
    recallAgreedOnly: recall(i.proposals.filter((p) => p.verdict === "합의").map((p) => p.edge)),
    usage: { models: sumUsage(i.units.flatMap((u) => u.usage)), jevCalls: i.units.reduce((n, u) => n + u.jevCalls, 0) },
    estimate: {
      units: i.unitsWithPrior,
      measuredUnits: measured.length,
      models: sumUsage(measured.flatMap((u) => u.usage)).map((m) => ({
        model: m.model, calls: scale(m.calls), input: scale(m.input), output: scale(m.output),
      })),
      jevCalls: scale(measured.reduce((n, u) => n + u.jevCalls, 0)),
    },
  };
}
