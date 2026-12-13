import { parseArgs } from "node:util";

// §15 CLI 인자·안전 규칙(순수 함수). DB·API 에 닿기 전에 여기서 거른다. p2c cli.ts 와 같은 규칙.
export type Command = "plan" | "bundle" | "script" | "verify" | "render" | "compose" | "qa" | "publish" | "bible" | "report";
export const COMMANDS: Command[] = ["plan", "bundle", "script", "verify", "render", "compose", "qa", "publish", "bible", "report"];
const WRITE_COMMANDS: Command[] = ["bundle", "script", "verify", "render", "compose", "qa", "publish", "bible"];

export type CliOpts = {
  command: Command;
  scope: "pilot" | "ids" | "unit" | "all" | null;
  ids: number[];
  unit?: string;
  callModels: boolean;
  write: boolean;
  env: "dev" | "prod";
  confirmProd: boolean;
  run?: string;
  budgetUsd: number | null;
  bibleFile?: string; // bible: 사람이 고친 바이블 JSON(없으면 코드 기본안 D4)
  regen: string[]; // bible: 다시 그릴 시트 키(seoyeon:front 등)
};
export type Parsed = { ok: true; opts: CliOpts } | { ok: false; exit: number; message: string };

export const USAGE = `사용: npm run c2w -- <명령> [옵션]
  plan    --scope <pilot|ids|unit|all>   호출·쓰기 없음. 대상 수, 묶음 구성, 예상 패널 수·비용
  bundle                                 단계 1 개념 묶음
  script                                 단계 2~3 개요·스크립트 (+ 단계 4 검증까지 이어서 script_review 로)
  verify                                 단계 4 교차 검증·수정(scripted·verify_failed 만)
  render                                 단계 6 패널 이미지. script_approved 만
  compose                                단계 7~8 합성·레이아웃
  qa                                     단계 9 자동 검사
  publish                                단계 10 게시. approved 만
  bible   [--bible-file x.json] [--regen seoyeon:front,..]  캐릭터 참조 시트 생성 → 검토 화면에서 승인
  report  --run <job id>                 리포트
공통: --ids 1,2,3  --unit <unitId>  --call-models  --write  --env dev|prod  --confirm-prod  --budget USD(기본 C2W_BUDGET_USD)
기본은 dry-run(프롬프트·요청 내용만 reports/ 에 저장, DB 쓰기·모델 호출 0). 승인은 검토 화면(/concept2webtoon)에서만 한다.`;

export function parseCli(argv: string[], env: Record<string, string | undefined> = process.env): Parsed {
  let v;
  try {
    v = parseArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        scope: { type: "string" }, ids: { type: "string" }, unit: { type: "string" }, "call-models": { type: "boolean" }, write: { type: "boolean" },
        env: { type: "string" }, "confirm-prod": { type: "boolean" }, run: { type: "string" }, budget: { type: "string" }, help: { type: "boolean" },
        "bible-file": { type: "string" }, regen: { type: "string" },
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
  if (envName !== "dev" && envName !== "prod") return { ok: false, exit: 2, message: "--env 는 dev 또는 prod 입니다." };
  // 운영 쓰기는 --env prod --write --confirm-prod 가 모두 있어야 한다. 없으면 DB 에 연결하지 않고 exit 2 (T17)
  if (envName === "prod" && !o["confirm-prod"]) return { ok: false, exit: 2, message: "운영(prod) 작업에는 --confirm-prod 가 필요합니다. DB 에 연결하지 않았습니다." };
  if (envName === "prod" && WRITE_COMMANDS.includes(command) && !o.write) return { ok: false, exit: 2, message: "운영(prod) 실행은 --write --confirm-prod 를 함께 줘야 합니다." };
  const modelCommand = ["script", "verify", "render", "bible"].includes(command);
  if (o.write && modelCommand && !o["call-models"]) return { ok: false, exit: 2, message: "--write 는 --call-models 와 함께 씁니다(모델 호출 없이 저장할 결과가 없음)." };
  const scope = (o.scope ?? null) as CliOpts["scope"];
  if (scope && !["pilot", "ids", "unit", "all"].includes(scope)) return { ok: false, exit: 2, message: "--scope 는 pilot, ids, unit, all 중 하나입니다." };
  const ids = (o.ids ?? "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
  if (ids.some((x) => !Number.isInteger(x) || x <= 0)) return { ok: false, exit: 2, message: "--ids 는 쉼표로 구분한 양의 정수입니다." };
  const effScope = scope ?? (ids.length ? "ids" : o.unit ? "unit" : null);
  if (command !== "bible" && (o["bible-file"] || o.regen)) return { ok: false, exit: 2, message: "--bible-file·--regen 은 bible 명령에서만 씁니다." };
  if (command !== "report" && command !== "bible" && !effScope) return { ok: false, exit: 2, message: `${command} 에는 --scope 또는 --ids / --unit 이 필요합니다.` };
  if (effScope === "ids" && !ids.length) return { ok: false, exit: 2, message: "--scope ids 에는 --ids 가 필요합니다." };
  if (effScope === "unit" && !o.unit) return { ok: false, exit: 2, message: "--scope unit 에는 --unit 이 필요합니다." };
  if (command === "report" && !o.run) return { ok: false, exit: 2, message: "report 에는 --run <job id> 가 필요합니다." };
  const budgetRaw = o.budget ?? env.C2W_BUDGET_USD;
  const budgetUsd = budgetRaw ? Number(budgetRaw) : null;
  if (budgetUsd != null && !(budgetUsd > 0)) return { ok: false, exit: 2, message: "예산(--budget / C2W_BUDGET_USD)은 양수여야 합니다." };
  return {
    ok: true,
    opts: { command, scope: effScope, ids, unit: o.unit, callModels: !!o["call-models"], write: !!o.write, env: envName, confirmProd: !!o["confirm-prod"], run: o.run, budgetUsd,
      bibleFile: o["bible-file"], regen: (o.regen ?? "").split(",").map((x) => x.trim()).filter(Boolean) },
  };
}

export const jobKind = (o: CliOpts): "plan" | "bundle" | "script" | "verify" | "render" | "compose" | "publish" | "pilot" =>
  o.scope === "pilot" && o.command !== "plan" ? "pilot" : o.command === "qa" ? "compose" : o.command === "bible" ? "render" : o.command === "report" ? "plan" : o.command;
