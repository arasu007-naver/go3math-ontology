import { randomUUID } from "node:crypto";
import type { ComicKind } from "../comicPrompts.ts";
import type { M2cJobView, M2cResp, PublishMeta } from "./jobRunner.ts";
import type { ScriptInput, ScriptOk, ScriptResp } from "./scriptWriter.ts";

// grouped.md 파서 + 에피소드별 [스크립트 작성 → 스토리보드 → 렌더·합성 → 게시] 자동화 파이프라인(순수 계층).
// DB·@/·server-only 를 쓰지 않고 의존성(GroupedPipelineDeps)만 주입받는다.

export interface GroupedEpisode {
  id: string;
  epNo: number;
  section: string;
  title: string;
  rationale: string;
  md: string;
  lineFrom: number;
  lineTo: number;
  questionCount: number;
  charCount: number;
}

export interface ParsedGroupedMd {
  docTitle: string;
  episodes: GroupedEpisode[];
}

/**
 * workspace `*-grouped.md` (`### EP01. 제목 (Q1~Q3, 3문항)`) 와
 * workbench 내보내기 형식 (`<!-- EP01 [confirmed] -->\n# 제목`) 모두 파싱한다.
 */
export function parseGroupedMd(md: string, fallbackTitle = "grouped"): ParsedGroupedMd {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let docTitle = fallbackTitle.replace(/\.md$/i, "");
  let currentSection = "미분류";

  type RawEp = {
    epNo: number;
    section: string;
    title: string;
    rationale: string;
    lineFrom: number;
    bodyLines: string[];
  };
  const raws: RawEp[] = [];
  let cur: RawEp | null = null;
  let pendingCommentEpNo: number | null = null;

  const epHeadingRe = /^###\s+EP0*(\d+)\.\s+(.+?)\s*$/;
  const epCommentRe = /^<!--\s*EP0*(\d+)\b.*?-->$/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    if (cur === null && i < 5 && line.startsWith("# ") && pendingCommentEpNo === null) {
      docTitle = line.slice(2).trim();
      continue;
    }

    const secMatch = /^##\s+(.+?)\s*$/.exec(line);
    if (secMatch) {
      currentSection = secMatch[1].trim();
      cur = null;
      pendingCommentEpNo = null;
      continue;
    }

    const cmMatch = epCommentRe.exec(line.trim());
    if (cmMatch) {
      pendingCommentEpNo = Number(cmMatch[1]);
      cur = null;
      continue;
    }

    if (pendingCommentEpNo !== null && line.startsWith("# ")) {
      const epNo = pendingCommentEpNo;
      pendingCommentEpNo = null;
      cur = {
        epNo,
        section: currentSection,
        title: line.slice(2).trim(),
        rationale: "",
        lineFrom: lineNo,
        bodyLines: [line],
      };
      raws.push(cur);
      continue;
    }

    const epMatch = epHeadingRe.exec(line);
    if (epMatch) {
      const epNo = Number(epMatch[1]);
      // 끝의 "(Q1~Q3, 3문항)" 메타 표기를 제목에서 정리
      const rawTitle = epMatch[2].replace(/\s*\(Q\d+(?:~Q\d+)?,\s*\d+문항\)\s*$/, "").trim();
      cur = {
        epNo,
        section: currentSection,
        title: rawTitle,
        rationale: "",
        lineFrom: lineNo,
        bodyLines: [`# ${rawTitle}`, `> 단원: ${currentSection}`],
      };
      raws.push(cur);
      continue;
    }

    if (cur) {
      const ratMatch = /^>\s*묶음 의도:\s*(.+?)\s*$/.exec(line);
      if (ratMatch && !cur.rationale) cur.rationale = ratMatch[1].trim();
      cur.bodyLines.push(line);
    }
  }

  const episodes: GroupedEpisode[] = raws.map((r, idx) => {
    // 끝부분의 빈 줄 및 구분선 `---` 제거
    const trimmed = [...r.bodyLines];
    while (trimmed.length && (trimmed[trimmed.length - 1].trim() === "" || trimmed[trimmed.length - 1].trim() === "---")) {
      trimmed.pop();
    }
    const lineTo = r.lineFrom + Math.max(0, trimmed.length - 1);
    const epMd = trimmed.join("\n").trim();
    const qMatches = epMd.match(/^#{3,4}\s+Q\d*\./gm) ?? [];
    const epNo = r.epNo || idx + 1;
    return {
      id: `EP${String(epNo).padStart(2, "0")}`,
      epNo,
      section: r.section,
      title: r.title,
      rationale: r.rationale,
      md: epMd,
      lineFrom: r.lineFrom,
      lineTo,
      questionCount: qMatches.length,
      charCount: epMd.length,
    };
  });

  return { docTitle, episodes };
}

export type EpisodeStepStatus =
  | "pending"
  | "scripting"
  | "storyboard"
  | "rendering"
  | "publishing"
  | "done"
  | "failed"
  | "skipped";

export interface EpisodeRunState {
  id: string;
  epNo: number;
  section: string;
  title: string;
  status: EpisodeStepStatus;
  jobId: string | null;
  cartoonId: number | null;
  costUsd: number;
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;
}

export type PipelineOverallStatus = "running" | "done" | "failed" | "cancelled";

export interface GroupedPipelineView {
  pipelineId: string;
  fileName: string;
  docTitle: string;
  kind: ComicKind;
  autoPublish: boolean;
  status: PipelineOverallStatus;
  running: boolean;
  cancelRequested: boolean;
  total: number;
  completed: number;
  failed: number;
  totalCostUsd: number;
  createdAt: string;
  finishedAt: string | null;
  episodes: EpisodeRunState[];
}

export interface GroupedPipelineDeps {
  writeScript: (input: ScriptInput) => Promise<ScriptResp>;
  createJob: (input: { title: string; md: string; script: string; actor: string }) => Promise<M2cResp<{ job: M2cJobView }>>;
  getJob: (jobId: string) => M2cResp<{ job: M2cJobView }>;
  waitJobIdle: (jobId: string) => Promise<void>;
  startRender: (jobId: string, opts: { confirmedUsd?: number }) => Promise<M2cResp<{ job: M2cJobView; message: string }>>;
  publishJob: (jobId: string, meta: PublishMeta) => Promise<M2cResp<{ cartoonId: number; version: number }>>;
  now?: () => Date;
  newId?: () => string;
}

export interface GroupedPipelineInput {
  fileName: string;
  md: string;
  episodeIds?: string[];
  autoPublish?: boolean;
  kind?: ComicKind;
  actor: string;
}

type PipelineRecord = GroupedPipelineView & { done: Promise<void> };

const MAX_PIPELINES = 20;
const g = globalThis as unknown as { __groupedPipelines?: Map<string, PipelineRecord> };
const pipelines = () => (g.__groupedPipelines ??= new Map<string, PipelineRecord>());
export const resetGroupedPipelinesForTest = () => {
  pipelines().clear();
};

const toView = (p: PipelineRecord): GroupedPipelineView => ({
  pipelineId: p.pipelineId,
  fileName: p.fileName,
  docTitle: p.docTitle,
  kind: p.kind,
  autoPublish: p.autoPublish,
  status: p.status,
  running: p.running,
  cancelRequested: p.cancelRequested,
  total: p.total,
  completed: p.completed,
  failed: p.failed,
  totalCostUsd: Number(p.totalCostUsd.toFixed(4)),
  createdAt: p.createdAt,
  finishedAt: p.finishedAt,
  episodes: p.episodes.map((e) => ({ ...e })),
});

const errText = (body: unknown, fallback: string) =>
  body && typeof body === "object" && "error" in body && typeof (body as { error?: unknown }).error === "string"
    ? (body as { error: string }).error
    : fallback;

export function startGroupedPipeline(
  deps: GroupedPipelineDeps,
  input: GroupedPipelineInput,
): { status: number; body: { pipeline: GroupedPipelineView } | { error: string } } {
  const parsed = parseGroupedMd(input.md, input.fileName);
  const selected =
    input.episodeIds && input.episodeIds.length > 0
      ? parsed.episodes.filter((e) => input.episodeIds!.includes(e.id))
      : parsed.episodes;

  if (selected.length === 0) {
    return { status: 400, body: { error: "실행할 에피소드(### EP01. ...)가 없습니다." } };
  }

  const now = deps.now ?? (() => new Date());
  const pipelineId = (deps.newId ?? randomUUID)();
  const kind: ComicKind = input.kind ?? "concept";
  const autoPublish = input.autoPublish ?? true;

  const rec: PipelineRecord = {
    pipelineId,
    fileName: input.fileName,
    docTitle: parsed.docTitle,
    kind,
    autoPublish,
    status: "running",
    running: true,
    cancelRequested: false,
    total: selected.length,
    completed: 0,
    failed: 0,
    totalCostUsd: 0,
    createdAt: now().toISOString(),
    finishedAt: null,
    episodes: selected.map((ep) => ({
      id: ep.id,
      epNo: ep.epNo,
      section: ep.section,
      title: ep.title,
      status: "pending",
      jobId: null,
      cartoonId: null,
      costUsd: 0,
      error: null,
      startedAt: null,
      finishedAt: null,
    })),
    done: Promise.resolve(),
  };

  const map = pipelines();
  map.set(pipelineId, rec);
  if (map.size > MAX_PIPELINES) {
    for (const [k, v] of map) {
      if (!v.running) {
        map.delete(k);
        if (map.size <= MAX_PIPELINES) break;
      }
    }
  }

  rec.done = (async () => {
    try {
      for (let idx = 0; idx < selected.length; idx++) {
        const ep = selected[idx];
        const st = rec.episodes[idx];
        if (rec.cancelRequested) {
          st.status = "skipped";
          continue;
        }
        st.startedAt = now().toISOString();
        const fullTitle = `[${ep.id}] ${ep.title}`;
        const rangeTitle = `${ep.section} · ${ep.id}`;
        const range = { from: ep.lineFrom, to: ep.lineTo };

        try {
          // 1. 개선된 개념 프롬프트로 콘티 스크립트 작성
          st.status = "scripting";
          const sr = await deps.writeScript({
            kind,
            fileName: input.fileName,
            md: ep.md,
            title: fullTitle,
            rangeTitle,
            range,
            actor: input.actor,
          });
          if (sr.status >= 400 || !("script" in sr.body)) {
            throw new Error(`스크립트 실패(${sr.status}): ${errText(sr.body, "알 수 없는 오류")}`);
          }
          const ok = sr.body as ScriptOk;
          st.costUsd += ok.costUsd;
          rec.totalCostUsd += ok.costUsd;

          if (rec.cancelRequested) {
            st.status = "skipped";
            st.finishedAt = now().toISOString();
            continue;
          }

          // 2. 스토리보드 생성 및 자동 승인
          st.status = "storyboard";
          const jr = await deps.createJob({ title: fullTitle, md: ep.md, script: ok.script, actor: input.actor });
          if (jr.status >= 400 || !("job" in jr.body)) {
            throw new Error(`스토리보드 생성 실패(${jr.status}): ${errText(jr.body, "알 수 없는 오류")}`);
          }
          const jobId = jr.body.job.jobId;
          st.jobId = jobId;
          await deps.waitJobIdle(jobId);

          const afterSb = deps.getJob(jobId);
          if (afterSb.status >= 400 || !("job" in afterSb.body)) {
            throw new Error("스토리보드 작업 상태를 조회하지 못했습니다.");
          }
          const sbJob = afterSb.body.job;
          st.costUsd += sbJob.costUsd;
          rec.totalCostUsd += sbJob.costUsd;
          if (sbJob.status !== "ready_to_render") {
            throw new Error(sbJob.error || `스토리보드 단계 실패(${sbJob.status})`);
          }

          if (rec.cancelRequested) {
            st.status = "skipped";
            st.finishedAt = now().toISOString();
            continue;
          }

          // 3. 패널 렌더 + 말풍선/수식 합성
          st.status = "rendering";
          const estimateUsd = sbJob.plan?.estimateUsd ?? 0;
          const rr = await deps.startRender(jobId, { confirmedUsd: estimateUsd });
          if (rr.status >= 400) {
            throw new Error(`렌더 시작 실패(${rr.status}): ${errText(rr.body, "알 수 없는 오류")}`);
          }
          await deps.waitJobIdle(jobId);

          const afterRender = deps.getJob(jobId);
          if (afterRender.status >= 400 || !("job" in afterRender.body)) {
            throw new Error("렌더 작업 상태를 조회하지 못했습니다.");
          }
          const rJob = afterRender.body.job;
          const renderDelta = Math.max(0, rJob.costUsd - sbJob.costUsd);
          st.costUsd += renderDelta;
          rec.totalCostUsd += renderDelta;
          if (rJob.status !== "done") {
            throw new Error(rJob.error || `렌더/합성 실패(${rJob.status})`);
          }

          // 4. 자동 게시
          if (autoPublish) {
            st.status = "publishing";
            const pr = await deps.publishJob(jobId, {
              title: fullTitle,
              fileName: input.fileName,
              rangeTitle,
              range,
              kind,
              sourceMd: ep.md,
              script: ok.script,
              actor: input.actor,
            });
            if (pr.status >= 400 || !("cartoonId" in pr.body)) {
              throw new Error(`게시 실패(${pr.status}): ${errText(pr.body, "알 수 없는 오류")}`);
            }
            st.cartoonId = pr.body.cartoonId;
          }

          st.status = "done";
          rec.completed += 1;
        } catch (e) {
          st.status = "failed";
          st.error = (e instanceof Error ? e.message : String(e)).slice(0, 300);
          rec.failed += 1;
        } finally {
          st.finishedAt = now().toISOString();
        }
      }
      rec.status = rec.cancelRequested ? "cancelled" : rec.failed > 0 && rec.completed === 0 ? "failed" : "done";
    } finally {
      rec.running = false;
      rec.finishedAt = now().toISOString();
    }
  })();

  return { status: 202, body: { pipeline: toView(rec) } };
}

export function getGroupedPipeline(id: string): { status: number; body: { pipeline: GroupedPipelineView } | { error: string } } {
  const p = pipelines().get(id);
  return p ? { status: 200, body: { pipeline: toView(p) } } : { status: 404, body: { error: "파이프라인 작업이 없습니다." } };
}

export function listGroupedPipelines(): GroupedPipelineView[] {
  return [...pipelines().values()].map(toView).reverse();
}

export function cancelGroupedPipeline(id: string): { status: number; body: { pipeline: GroupedPipelineView } | { error: string } } {
  const p = pipelines().get(id);
  if (!p) return { status: 404, body: { error: "파이프라인 작업이 없습니다." } };
  p.cancelRequested = true;
  return { status: 200, body: { pipeline: toView(p) } };
}

export const waitGroupedPipelineIdle = async (id: string): Promise<void> => {
  await pipelines().get(id)?.done;
};
