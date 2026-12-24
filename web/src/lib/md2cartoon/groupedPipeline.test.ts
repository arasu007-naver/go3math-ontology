import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  cancelGroupedPipeline,
  getGroupedPipeline,
  parseGroupedMd,
  resetGroupedPipelinesForTest,
  startGroupedPipeline,
  waitGroupedPipelineIdle,
  type GroupedPipelineDeps,
} from "./groupedPipeline.ts";
import type { M2cJobView } from "./jobRunner.ts";

const SAMPLE_GROUPED = `# 공통수학1 개념 Q&A — 만화 에피소드 묶음 (2편 · 3문항)

## 01~03 다항식의 연산

### EP01. 다항식 정리와 덧셈·뺄셈 (Q1~Q2, 2문항)
> 묶음 의도: 기준 문자 선정 → 동류항 정리

#### Q1. 다항식에서 특정한 문자란 무엇일까?

기준 문자 설명.

#### Q2. 다항식을 정리하는 두 가지 방법은?

내림차순과 오름차순.

---

### EP02. 다항식의 곱셈과 공식 변형 (Q3, 1문항)
> 묶음 의도: 분배법칙과 곱셈 공식 변형

#### Q3. 다항식의 곱셈은 어떻게 할까?

전개 후 동류항 정리.

---
`;

const WORKBENCH_EXPORTED = `# 공통수학1 개념 Q&A — 만화 에피소드 묶음

## 01~03 다항식의 연산

<!-- EP01 [confirmed] -->
# 다항식 정리와 덧셈·뺄셈
> 단원: 01~03 다항식의 연산
> 묶음 의도: 한 흐름

### Q1. 첫 번째 질문

답변 1

---
`;

function fakeDeps(opts: { failEpTitle?: string; onStep?: (step: string) => void } = {}): GroupedPipelineDeps {
  const jobs = new Map<string, M2cJobView>();
  let seq = 0;
  let cartoonSeq = 100;
  return {
    async writeScript(input) {
      opts.onStep?.(`script:${input.title}`);
      if (opts.failEpTitle && input.title?.includes(opts.failEpTitle)) {
        return { status: 502, body: { error: "임시 모델 오류" } };
      }
      return {
        status: 200,
        body: { script: `# ${input.title}\n콘티`, kind: input.kind, model: "mock", mode: "mock", costUsd: 0.01, recordId: 1 },
      };
    },
    async createJob(input) {
      const jobId = `job-${++seq}`;
      const view: M2cJobView = {
        jobId,
        title: input.title,
        status: "ready_to_render",
        c2wStatus: "script_approved",
        mode: "mock",
        running: false,
        plan: { allowed: true, reason: null, mode: "mock", panels: 4, toRender: 4, boards: 0, estimateUsd: 0.02, budgetUsd: 1, imageProvider: "mock", bibleVersion: 1 },
        result: null,
        costUsd: 0.01,
        error: null,
        createdAt: new Date().toISOString(),
        publishedCartoonId: null,
      };
      jobs.set(jobId, view);
      return { status: 202, body: { job: view } };
    },
    getJob(jobId) {
      const j = jobs.get(jobId);
      return j ? { status: 200, body: { job: j } } : { status: 404, body: { error: "없음" } };
    },
    async waitJobIdle() {},
    async startRender(jobId) {
      const j = jobs.get(jobId)!;
      j.status = "done";
      j.costUsd += 0.02;
      return { status: 202, body: { job: j, message: "ok" } };
    },
    async publishJob(jobId) {
      const cid = ++cartoonSeq;
      const j = jobs.get(jobId)!;
      j.publishedCartoonId = cid;
      return { status: 201, body: { cartoonId: cid, version: 1 } };
    },
  };
}

test("parseGroupedMd: workspace grouped.md 형식 파싱", () => {
  const p = parseGroupedMd(SAMPLE_GROUPED, "공통수학1-grouped.md");
  assert.equal(p.episodes.length, 2);
  assert.equal(p.episodes[0].id, "EP01");
  assert.equal(p.episodes[0].title, "다항식 정리와 덧셈·뺄셈");
  assert.equal(p.episodes[0].section, "01~03 다항식의 연산");
  assert.equal(p.episodes[0].questionCount, 2);
  assert.equal(p.episodes[1].id, "EP02");
  assert.equal(p.episodes[1].questionCount, 1);
  assert.ok(!p.episodes[0].md.endsWith("---"));
});

test("parseGroupedMd: workbench 내보내기 형식 파싱", () => {
  const p = parseGroupedMd(WORKBENCH_EXPORTED);
  assert.equal(p.episodes.length, 1);
  assert.equal(p.episodes[0].id, "EP01");
  assert.equal(p.episodes[0].title, "다항식 정리와 덧셈·뺄셈");
  assert.equal(p.episodes[0].questionCount, 1);
});

test("parseGroupedMd: 실제 공통수학1-grouped.md 55편 파싱", () => {
  const filePath = path.resolve(process.cwd(), "../docs/ontology/qa-groups/공통수학1-grouped.md");
  if (!fs.existsSync(filePath)) return;
  const p = parseGroupedMd(fs.readFileSync(filePath, "utf8"), "공통수학1-grouped.md");
  assert.equal(p.episodes.length, 55);
  assert.equal(p.episodes.reduce((acc, e) => acc + e.questionCount, 0), 130);
});

test("startGroupedPipeline: 전체 흐름(스크립트→스토리보드→렌더→게시) 완료", async () => {
  resetGroupedPipelinesForTest();
  const r = startGroupedPipeline(fakeDeps(), {
    fileName: "공통수학1-grouped.md",
    md: SAMPLE_GROUPED,
    autoPublish: true,
    actor: "tester",
  });
  assert.equal(r.status, 202);
  assert.ok("pipeline" in r.body);
  const pid = r.body.pipeline.pipelineId;
  await waitGroupedPipelineIdle(pid);
  const done = getGroupedPipeline(pid);
  assert.equal(done.status, 200);
  assert.ok("pipeline" in done.body);
  assert.equal(done.body.pipeline.status, "done");
  assert.equal(done.body.pipeline.completed, 2);
  assert.equal(done.body.pipeline.failed, 0);
  assert.deepEqual(done.body.pipeline.episodes.map((e) => e.cartoonId), [101, 102]);
});

test("startGroupedPipeline: 1편 실패해도 다음 편 계속 진행", async () => {
  resetGroupedPipelinesForTest();
  const r = startGroupedPipeline(fakeDeps({ failEpTitle: "EP01" }), {
    fileName: "공통수학1-grouped.md",
    md: SAMPLE_GROUPED,
    actor: "tester",
  });
  assert.ok("pipeline" in r.body);
  await waitGroupedPipelineIdle(r.body.pipeline.pipelineId);
  const done = getGroupedPipeline(r.body.pipeline.pipelineId);
  assert.ok("pipeline" in done.body);
  assert.equal(done.body.pipeline.completed, 1);
  assert.equal(done.body.pipeline.failed, 1);
  assert.equal(done.body.pipeline.episodes[0].status, "failed");
  assert.equal(done.body.pipeline.episodes[1].status, "done");
});

test("startGroupedPipeline: 중단 요청 시 남은 에피소드 skipped", async () => {
  resetGroupedPipelinesForTest();
  let pid = "";
  const r = startGroupedPipeline(
    fakeDeps({
      onStep: () => {
        if (pid) cancelGroupedPipeline(pid);
      },
    }),
    { fileName: "공통수학1-grouped.md", md: SAMPLE_GROUPED, actor: "tester" },
  );
  assert.ok("pipeline" in r.body);
  pid = r.body.pipeline.pipelineId;
  cancelGroupedPipeline(pid);
  await waitGroupedPipelineIdle(pid);
  const done = getGroupedPipeline(pid);
  assert.ok("pipeline" in done.body);
  assert.equal(done.body.pipeline.status, "cancelled");
});
