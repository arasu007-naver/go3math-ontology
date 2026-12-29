// 단원 간 선수관계 시험 적용(scripts/concept-cross-trial.ts): 인자 해석, CSV, 요약. 순수 함수.
import { isCrossUnit, scoreCross, sortCrossUnits } from "./conceptCross.ts";
import type { Edge } from "./conceptOrder.ts";
import type { CrossTrace } from "./server/conceptCross.ts";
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
  trace: CrossTrace[];
};

export type MissStage = "후보에 없음" | "두 모델 모두 제외" | "JEV 제외" | "JEV 미정" | "중복·순환으로 빠짐";

// 놓친 정답 쌍이 어느 단계에서 빠졌는지.
export function missedStage(trace: CrossTrace[], [src, dst]: Edge): MissStage {
  const t = trace.find((x) => x.edge[0] === src && x.edge[1] === dst);
  if (!t) return "후보에 없음";
  const { gemini, claude } = t.verified;
  if (!gemini && !claude) return "두 모델 모두 제외";
  if (gemini !== claude && t.jev !== true) return t.jev === false ? "JEV 제외" : "JEV 미정";
  return "중복·순환으로 빠짐";
}

// 저장해 둔 판정을 다시 써도 되는지. 단원과 판정 기준이 같고 단계 기록이 있어야 한다.
export function assertReusable(
  saved: { unitId?: string; criteria?: string; judgement?: { unitId?: string; trace?: unknown } },
  unitId: string,
  criteria: string,
  file: string
): void {
  if (saved.unitId !== unitId || saved.judgement?.unitId !== unitId) {
    throw new Error(`저장된 판정 파일의 단원이 다릅니다: ${file} (기대 ${unitId}, 파일 ${saved.unitId})`);
  }
  if (!Array.isArray(saved.judgement.trace)) throw new Error(`저장된 판정 파일에 단계 기록이 없습니다: ${file}. 다른 --out 폴더를 지정하세요.`);
  if (saved.criteria !== criteria) throw new Error(`저장된 판정 파일의 판정 기준이 지금과 다릅니다: ${file}. 다른 --out 폴더를 지정하세요.`);
}

const courseOf = (unitId: string) => /^L4-H([A-Z0-9]+)-/.exec(unitId)?.[1] ?? "?";

export const TRIAL_USAGE = `사용법: npm run concept-cross:trial -- --units <단원 id,...> --out <폴더> (--dry-run | --paid)
  --dry-run  모델을 부르지 않고 가짜 응답으로 전체 흐름을 확인합니다.
  --paid     유료 모델을 부릅니다. API 키가 필요합니다.
같은 --out 의 judgement 파일은 재사용합니다. 프롬프트를 고친 뒤에는 새 폴더를 지정하세요.`;

// 유료 실행에 필요한데 없거나 빈 환경 변수의 이름. 값은 돌려주지 않는다.
export function missingKeys(env: Record<string, string | undefined>): string[] {
  const has = (name: string) => Boolean(env[name]?.trim());
  const missing = ["GEMINI_API_KEY", "ANTHROPIC_API_KEY"].filter((name) => !has(name));
  // askJev 와 같은 식으로 고른다: JEV_API_KEY 가 공백이면 JEV_KEY 를 쓰지 않는다
  if (!(env.JEV_API_KEY || env.JEV_KEY)?.trim()) missing.push("JEV_API_KEY 또는 JEV_KEY");
  return missing;
}

// JEV 에 보낸 쌍(review + jevNone + undecided)이 있는데 모두 미정이면 JEV 가 멈춘 것으로 본다.
export function isJevDown(j: { review: { length: number }; jevNone: number; undecided: number }): boolean {
  return j.undecided > 0 && j.review.length === 0 && j.jevNone === 0;
}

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

type LoadedUnit = { unitId: string; priors: { id: number; title: string }[]; targets: { id: number; title: string }[] };

// 모델을 부르기 전에, 돌릴 단원의 정답이 DB 의 개념(앞 단원·대상 단원·제목)과 맞는지 확인한다.
export function assertGoldMatches(units: LoadedUnit[], gold: GoldPair[]): void {
  const problems = units.flatMap(({ unitId, priors, targets }) =>
    gold.filter((g) => g.unitId === unitId).flatMap((g) => {
      const check = (label: string, where: string, list: LoadedUnit["priors"], id: number, title: string) => {
        const found = list.find((c) => c.id === id);
        if (!found) return [`${label} ${id} 가 ${where}에 없음`];
        return found.title.trim() === title.trim() ? [] : [`${label} 제목이 다름 (정답 "${title}", DB "${found.title}")`];
      };
      const reasons = [...check("앞 개념", "앞 단원", priors, g.src, g.srcTitle), ...check("대상 개념", "대상 단원", targets, g.dst, g.dstTitle)];
      return reasons.length ? [`- ${unitId} ${g.src}>${g.dst}: ${reasons.join(", ")}`] : [];
    })
  );
  if (problems.length) throw new Error(`정답이 DB 와 맞지 않습니다. 모델을 부르지 않고 중단합니다.\n${problems.join("\n")}`);
}

// 따옴표·쉼표·줄바꿈이 있는 CSV 를 읽는다. 줄바꿈은 CRLF, LF, CR. 형식이 깨졌으면 null.
function parseCsv(text: string): string[][] | null {
  const cell = /("(?:[^"]|"")*"|[^",\r\n]*)(,|\r\n|\r|\n|$)/y;
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  while (cell.lastIndex < src.length || row.length) {
    const m = cell.exec(src);
    if (!m) return null;
    const [, raw, end] = m;
    row.push(raw.startsWith('"') ? raw.slice(1, -1).replaceAll('""', '"') : raw);
    if (end !== ",") {
      rows.push(row);
      row = [];
    }
  }
  return rows;
}

// 사람이 채점한 proposals.csv 는 덮어쓰지 않는다. 읽을 수 없어 확인하지 못해도 멈춘다.
export function assertNotScored(csv: string): void {
  const stop = (reason: string): never => {
    throw new Error(`${reason} 덮어쓰지 않도록 중단합니다. 파일을 옮기거나 다른 --out 폴더를 지정하세요.`);
  };
  const rows = parseCsv(csv) ?? stop("기존 proposals.csv 의 CSV 형식이 올바르지 않습니다.");
  const columns = (rows[0] ?? []).flatMap((name, i) => (name.trim() === "맞음" ? [i] : []));
  if (!columns.length) stop("기존 proposals.csv 에 맞음 열이 없습니다.");
  const scored = rows.slice(1).filter((r) => columns.some((i) => r[i]?.trim())).length;
  if (scored) stop(`기존 proposals.csv 에 채점한 줄이 ${scored}개 있습니다.`);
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
  unitOf: Map<number, string>; // 개념 id → 단원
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

  const baseline = recall([]); // 제안 없이 기존 관계만으로
  const total = recall(i.proposals.map((p) => p.edge));
  const trace = new Map(i.units.map((u) => [u.unitId, u.trace]));
  const missed = new Set(total.missed.map((g) => `${g.src},${g.dst}`));
  // 정답의 앞 개념이 속한 과목별. 과목 순
  const srcCourse = (g: GoldPair) => courseOf(i.unitOf.get(g.src) ?? "");
  const courses = sortCrossUnits(gold.map((g) => i.unitOf.get(g.src) ?? "")).map(courseOf);
  const recallByCourse = [...new Set([...courses, ...gold.map(srcCourse)])].map((course) => {
    const pairs = gold.filter((g) => srcCourse(g) === course);
    return { course, gold: pairs.length, found: pairs.filter((g) => !missed.has(`${g.src},${g.dst}`)).length };
  });

  return {
    dryRun: i.dryRun,
    undecided: i.units.reduce((n, u) => n + u.undecided, 0),
    units: i.units.map(({ unitId, reused, candidates, agreed, jevNone, undecided, cycles, redundant }) => ({
      unitId, reused, candidates, agreed, jevNone, undecided, cycles, redundant,
    })),
    proposals: {
      agree: i.proposals.filter((p) => p.verdict === "합의").length,
      jev: i.proposals.filter((p) => p.verdict === "JEV").length,
    },
    baseline: { gold: baseline.gold, found: baseline.found },
    recall: { ...total, missed: total.missed.map((g) => ({ ...g, stage: missedStage(trace.get(g.unitId) ?? [], [g.src, g.dst]) })) },
    recallByCourse,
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
