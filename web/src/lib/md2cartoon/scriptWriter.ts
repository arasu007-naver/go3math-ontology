import { callCost } from "../p2c/cost.ts";
import type { Pricing } from "../e2c/config.ts";
import type { TextModel } from "../c2w/types.ts";
import type { ComicKind } from "../comicPrompts.ts";
import { callScriptWriter, mockScript } from "../md2cartoonScript.ts";
import { rangeTitle as calcRangeTitle } from "./uiLogic.ts";

export type ScriptMode = "mock" | "models" | "dry_run";
export const DRY_RUN_MSG = "모델 호출이 꺼져 있습니다(C2W_WEB_CALL_MODELS=1).";

// kg.direct_md_cartoons 기록 저장소(PG 구현은 server/directMdCartoonRepo.ts)
export interface DirectMdCartoonRepo {
  insert(row: { fileName: string; rangeTitle: string; lineFrom: number | null; lineTo: number | null; kind: ComicKind; sourceMd: string; actor: string | null }): Promise<number>;
  complete(id: number, r: { script: string; model: string; costUsd: number }): Promise<void>;
  fail(id: number, error: string): Promise<void>;
}

export type DirectMdCartoonRow = {
  id: number; fileName: string; rangeTitle: string; lineFrom: number | null; lineTo: number | null; kind: ComicKind; sourceMd: string;
  script: string | null; model: string | null; costUsd: number | null; status: "writing" | "written" | "failed"; error: string | null; actor: string | null;
};

export function memoryDirectMdCartoonRepo(): DirectMdCartoonRepo & { rows: DirectMdCartoonRow[] } {
  const rows: DirectMdCartoonRow[] = [];
  return {
    rows,
    async insert(r) {
      const row: DirectMdCartoonRow = { id: rows.length + 1, ...r, script: null, model: null, costUsd: null, status: "writing", error: null };
      rows.push(row);
      return row.id;
    },
    async complete(id, r) {
      Object.assign(rows.find((x) => x.id === id)!, { ...r, status: "written" });
    },
    async fail(id, error) {
      Object.assign(rows.find((x) => x.id === id)!, { status: "failed", error });
    },
  };
}

export type ScriptDeps = { mode: ScriptMode; writer: () => TextModel; pricing: () => Promise<Record<string, Pricing>> | Record<string, Pricing> };
export type ScriptInput = { kind: ComicKind; fileName: string; md: string; range?: { from: number; to: number }; rangeTitle?: string; title?: string; actor?: string | null };
export type ScriptOk = { script: string; kind: ComicKind; model: string; mode: "mock" | "models"; costUsd: number; recordId: number | null };
export type ScriptResp = { status: number; body: ScriptOk | { error: string } };

async function safe<T>(f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch (e) {
    console.error("direct_md_cartoons 기록 실패:", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function writeCartoonScript(deps: ScriptDeps, repo: DirectMdCartoonRepo, input: ScriptInput): Promise<ScriptResp> {
  if (deps.mode === "dry_run") return { status: 409, body: { error: DRY_RUN_MSG } };
  const title = input.title ?? input.rangeTitle ?? (input.range ? calcRangeTitle(input.md, input.range.from, input.range.to) : input.fileName);
  const recordId = await safe(() =>
    repo.insert({ fileName: input.fileName, rangeTitle: title, lineFrom: input.range?.from ?? null, lineTo: input.range?.to ?? null, kind: input.kind, sourceMd: input.md, actor: input.actor ?? null }),
  );
  const done = async (r: { script: string; model: string; costUsd: number }) => {
    if (recordId != null) await safe(() => repo.complete(recordId, r));
  };
  if (deps.mode === "mock") {
    const script = mockScript(input.fileName, input.md, input.title);
    await done({ script, model: "mock", costUsd: 0 });
    return { status: 200, body: { script, kind: input.kind, model: "mock", mode: "mock", costUsd: 0, recordId } };
  }
  try {
    const writer = deps.writer();
    const called = await callScriptWriter(writer, input);
    const costUsd = callCost(writer.provider as "gemini" | "claude", called.out.usage, await deps.pricing());
    await done({ script: called.script, model: called.out.model, costUsd });
    return { status: 200, body: { script: called.script, kind: input.kind, model: called.out.model, mode: "models", costUsd, recordId } };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (recordId != null) await safe(() => repo.fail(recordId, msg.slice(0, 500)));
    return { status: 502, body: { error: msg } };
  }
}
