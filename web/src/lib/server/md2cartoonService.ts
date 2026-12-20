import { kgPool } from "@/lib/p2c/server/db";
import { loadBibleForRender } from "@/lib/c2w/bibleRunner";
import { sharpRasterizer } from "@/lib/c2w/raster";
import { pgBibleStore } from "@/lib/c2w/server/bibleStore";
import { imageModel, textDetector, textModels } from "@/lib/c2w/server/models";
import { s3Storage } from "@/lib/c2w/server/s3";
import { loadConfig } from "@/lib/c2w/server/store";
import { imageMode, perImageEstimate, webRenderBudget, webStorage } from "@/lib/server/c2wImageService";
import { runMode } from "@/lib/server/c2wService";
import { pgDirectMdCartoonRepo } from "@/lib/server/directMdCartoonRepo";
import * as runner from "@/lib/md2cartoon/jobRunner";
import { writeCartoonScript as writeScript, type ScriptInput } from "@/lib/md2cartoon/scriptWriter";

// 실제 의존성(env·모델·저장소·DB)을 조립하는 얇은 계층. 라우트는 이 함수들만 부른다.
type Env = Record<string, string | undefined>;

const UNUSED = new Proxy({}, { get: () => { throw new Error("사용하지 않는 모델입니다."); } }) as never;

// light: 모델이 필요 없는 호출(asset 읽기)은 모델 설정 없이도 동작한다
function jobDeps(env: Env, light = false): runner.M2cDeps {
  const { writer, verifier } = light ? { writer: UNUSED, verifier: UNUSED } : textModels(env);
  const bibleStore = () => pgBibleStore(kgPool("dev"));
  return {
    mode: runMode(env),
    imageMode: imageMode(env),
    writer, verifier,
    image: () => imageModel(env),
    detectText: light ? null : textDetector(env),
    rasterizer: sharpRasterizer(),
    storage: webStorage(env),
    pricing: {},
    scriptBudgetUsd: Number(env.C2W_BUDGET_USD) || null,
    renderBudgetUsd: webRenderBudget(env),
    perImageUsd: perImageEstimate(env),
    approvedBibleVersion: async () => (await bibleStore().approved())?.version ?? null,
    loadBible: async () => {
      const b = await loadBibleForRender(bibleStore(), s3Storage(env));
      return b ? { bible: b, version: b.version } : null;
    },
  };
}

// pricing 은 DB 설정이라 실제 실행이 필요한 호출에서만 읽는다
async function jobDepsWithPricing(env: Env): Promise<runner.M2cDeps> {
  const d = jobDeps(env);
  return { ...d, pricing: (await loadConfig(kgPool("dev"))).pricing };
}

export async function writeCartoonScript(input: ScriptInput, env: Env = process.env) {
  return writeScript(
    { mode: runMode(env), writer: () => textModels(env).writer, pricing: async () => (await loadConfig(kgPool("dev"))).pricing },
    pgDirectMdCartoonRepo(),
    input,
  );
}
export async function createM2cJob(input: { title: string; md: string; script: string; actor: string }, env: Env = process.env) {
  if (runMode(env) === "dry_run") return { status: 409, body: { error: runner.DRY_RUN_MSG } };
  return runner.createJob(await jobDepsWithPricing(env), input);
}
export const getM2cJob = (id: string) => runner.getJob(id);
export async function startM2cRender(id: string, opts: { confirmedUsd?: number }, env: Env = process.env) {
  return runner.startRender(await jobDepsWithPricing(env), id, opts);
}
export async function readM2cAsset(id: string, key: string, env: Env = process.env) {
  return runner.readAsset(jobDeps(env, true), id, key);
}
