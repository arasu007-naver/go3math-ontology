import { parseArgs } from "node:util";

// §12 CLI 인자·안전 규칙(순수 함수). DB·API 에 닿기 전에 여기서 거른다. p2c cli.ts 와 같은 규칙.
export type Command = "plan" | "run" | "retry-pending" | "judge" | "apply" | "report" | "p2c-bias";
export const COMMANDS: Command[] = ["plan", "run", "retry-pending", "judge", "apply", "report", "p2c-bias"];
export const SCOPES = ["pilot", "ids", "all", "bundled"] as const;

export type CliOpts = {
  command: Command;
  scope: (typeof SCOPES)[number] | null;
  ids: number[];
  book?: string;
  domain?: "internal" | "external";
  limit?: number;
  callModels: boolean;
  write: boolean;
  env: "dev" | "prod";
  confirmProd: boolean;
  skipJev: boolean;
  batch: boolean;
  writeReport: boolean;
  run?: string;
  resume?: string;
  budgetUsd: number | null;
};

export type Parsed = { ok: true; opts: CliOpts } | { ok: false; exit: number; message: string };

export const USAGE = `사용: npm run i2c -- <명령> [옵션]
  plan    [--scope <pilot|ids|all|bundled>]    API 호출·DB 쓰기 없음. 대상 수, 묶음 완비 여부, 후보 크기, 예상 토큰·비용 (기본 scope: bundled)
  run     [--scope …] [--call-models] [--write] 기본 dry-run(프롬프트만 reports/ JSONL). --call-models 로 모델 호출, --write 로 dev 저장
          [--env prod --write --confirm-prod]  운영 쓰기(세 플래그 모두 필요)
          [--skip-jev] [--resume <job id>] [--batch(아직 realtime 으로 처리)]
  retry-pending [--call-models --write]        pending(재시도 대기)만 다시 실행
  judge         [--call-models --write]        needs_review 만 JEV 호출
  apply   [--write] [--env … --confirm-prod]   kg.book_index_concept_edges 반영. 기본 dry-run(엣지를 만들지 않음)
  report  --run <job id>                       리포트 생성
  p2c-bias [--write-report]                    p2c 불일치 결과로 모델 채택 성향 집계(p2c 테이블은 읽기만)
옵션: --ids 1,2,3  --book <book_stem>  --domain internal|external  --limit N  --budget USD(기본 I2C_BUDGET_USD)`;

export function parseCli(argv: string[], env: Record<string, string | undefined> = process.env): Parsed {
  let v;
  try {
    v = parseArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        scope: { type: "string" }, ids: { type: "string" }, book: { type: "string" }, domain: { type: "string" }, limit: { type: "string" },
        "call-models": { type: "boolean" }, write: { type: "boolean" }, env: { type: "string" }, "confirm-prod": { type: "boolean" },
        "skip-jev": { type: "boolean" }, batch: { type: "boolean" }, "write-report": { type: "boolean" }, run: { type: "string" }, resume: { type: "string" },
        budget: { type: "string" }, help: { type: "boolean" },
      },
    });
  } catch (e) {
    return { ok: false, exit: 2, message: `${(e as Error).message}\n${USAGE}` };
  }
  const o = v.values;
  const command = v.positionals[0] as Command;
  if (o.help || !command) return { ok: false, exit: o.help ? 0 : 2, message: USAGE };
  if (!COMMANDS.includes(command)) return { ok: false, exit: 2, message: `알 수 없는 명령: ${command}\n${USAGE}` };
  const envName = (o.env ?? "dev") as string;
  if (envName !== "dev" && envName !== "prod") return { ok: false, exit: 2, message: `--env 는 dev 또는 prod 입니다.` };
  // 운영 작업은 세 플래그가 모두 있어야 한다. 하나라도 빠지면 DB 에 연결하지 않고 종료(exit 2)
  if (envName === "prod" && !o["confirm-prod"]) return { ok: false, exit: 2, message: "운영(prod) 작업에는 --confirm-prod 가 필요합니다. DB 에 연결하지 않았습니다." };
  if (envName === "prod" && ["run", "retry-pending", "judge"].includes(command) && !o.write) return { ok: false, exit: 2, message: "운영(prod) 실행은 --write --confirm-prod 를 함께 줘야 합니다." };
  if (o.write && !o["call-models"] && command !== "apply") return { ok: false, exit: 2, message: "--write 는 --call-models 와 함께 씁니다(모델 호출 없이 저장할 결과가 없음)." };
  const scope = (o.scope ?? null) as CliOpts["scope"];
  if (scope && !SCOPES.includes(scope)) return { ok: false, exit: 2, message: `--scope 는 pilot, ids, all, bundled 중 하나입니다.` };
  const ids = (o.ids ?? "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
  if (ids.some((x) => !Number.isInteger(x) || x <= 0)) return { ok: false, exit: 2, message: "--ids 는 쉼표로 구분한 양의 정수입니다(kg.book_index.id)." };
  if (scope === "ids" && !ids.length) return { ok: false, exit: 2, message: "--scope ids 에는 --ids 가 필요합니다." };
  if (o.domain && o.domain !== "internal" && o.domain !== "external") return { ok: false, exit: 2, message: "--domain 은 internal 또는 external 입니다." };
  if (command === "report" && !o.run) return { ok: false, exit: 2, message: "report 에는 --run <job id> 가 필요합니다." };
  const budgetRaw = o.budget ?? env.I2C_BUDGET_USD;
  const budgetUsd = budgetRaw ? Number(budgetRaw) : null;
  if (budgetUsd != null && !(budgetUsd > 0)) return { ok: false, exit: 2, message: "예산(--budget / I2C_BUDGET_USD)은 양수여야 합니다." };
  return {
    ok: true,
    opts: {
      command, scope: scope ?? (command === "plan" || command === "run" ? "bundled" : null), ids, book: o.book, domain: o.domain as CliOpts["domain"],
      limit: o.limit ? Number(o.limit) : undefined, callModels: !!o["call-models"], write: !!o.write, env: envName, confirmProd: !!o["confirm-prod"],
      skipJev: !!o["skip-jev"], batch: !!o.batch, writeReport: !!o["write-report"], run: o.run, resume: o.resume, budgetUsd,
    },
  };
}

export const jobKind = (o: CliOpts) =>
  o.command === "retry-pending" ? "retry_pending" : o.command === "judge" ? "judge" : o.scope === "pilot" ? "pilot" : o.scope === "ids" ? "run_ids" : "run_all";
