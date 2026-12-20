import type { ComicKind } from "../comicPrompts.ts";
import { needsCostConfirm } from "../md2cartoonJobs.ts";

// md2cartoon 화면의 판단 로직(순수 함수).
export const DEFAULT_KIND: ComicKind = "concept";

export const completeRange = (anchor: { start: number; end: number }, clicked: { start: number; end: number }) => ({
  from: Math.min(anchor.start, clicked.start),
  to: Math.max(anchor.end, clicked.end),
});

export function rangeTitle(md: string, from: number, to: number): string {
  const m = /^#{1,6}\s+(.*)$/m.exec(md);
  const t = m ? m[1].replace(/\$/g, "").replace(/#/g, "").trim() : "";
  return t || `L${from}-L${to}`;
}

export const canWriteScript = (s: { selectionMd: string | null | undefined; writing: boolean }) => !!s.selectionMd?.trim() && !s.writing;
export const canStartWebtoon = (s: { selectionMd: string | null | undefined; script: string; jobRunning: boolean }) => !!s.selectionMd?.trim() && !!s.script.trim() && !s.jobRunning;

export type UiPlan = { allowed: boolean; reason: string | null; mode: "mock" | "models" | "off"; panels: number; toRender: number; boards: number; estimateUsd: number; budgetUsd: number };
export type UiJob = { jobId: string; status: "scripting" | "ready_to_render" | "rendering" | "composing" | "done" | "failed"; plan: UiPlan | null; error?: string | null };
export type NextAction = "create" | "render" | "confirm_render" | "blocked" | "wait" | "show_result" | "show_error";

export function webtoonNextAction(s: { job: UiJob | null; lastMd: string | null; lastScript: string | null; md: string; script: string }): NextAction {
  const { job } = s;
  if (!job) return "create";
  if (job.status === "ready_to_render" && (s.lastMd !== s.md || s.lastScript !== s.script)) return "create";
  switch (job.status) {
    case "done": return "show_result";
    case "failed": return "show_error";
    case "ready_to_render": {
      const p = job.plan;
      if (!p || !p.allowed) return "blocked";
      return p.mode === "models" && p.estimateUsd > 0 ? "confirm_render" : "render";
    }
    default: return "wait";
  }
}

export const costConfirmMessage = (p: { toRender: number; boards: number; estimateUsd: number; budgetUsd: number }) =>
  `패널 ${p.toRender}장(판서 ${p.boards}장 제외 유료) 예상 비용 $${p.estimateUsd} (예산 $${p.budgetUsd}). 렌더할까요?`;

export { needsCostConfirm };
