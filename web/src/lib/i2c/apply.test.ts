import { test } from "node:test";
import assert from "node:assert/strict";
import { runApply, type Edge, type EdgeBackend, type NewEdge } from "./apply.ts";
import { emptyResult, type IndexResult } from "./types.ts";
import { scorePilot, renderReport, renderBias } from "./report.ts";

function backend(rows: IndexResult[], active: Edge[]) {
  const edges = active.map((e) => ({ ...e, isActive: true, supersededBy: null as number | null }));
  let next = 100;
  const log: string[] = [];
  const work: { summary: string; count: number }[] = [];
  const be: EdgeBackend = {
    async targets() { return rows.filter((r) => ["auto_confirmed", "reviewed", "overridden"].includes(r.status)); },
    async activeEdges(i) { return edges.filter((e) => e.indexId === i && e.isActive); },
    async deactivate(ids) { log.push(`deactivate ${ids}`); for (const e of edges) if (ids.includes(e.id)) e.isActive = false; },
    async insertEdge(e: NewEdge) { log.push(`insert ${e.indexId}:${e.conceptId}:${e.isPrimary}`); edges.push({ id: ++next, indexId: e.indexId, conceptId: e.conceptId, isPrimary: e.isPrimary, isActive: true, supersededBy: null }); return next; },
    async supersede(ids, newId) { for (const e of edges) if (ids.includes(e.id)) e.supersededBy = newId; },
    async markApplied(i) { log.push(`applied ${i}`); rows.find((r) => r.indexId === i)!.status = "applied"; },
    async workLog(summary, count) { work.push({ summary, count }); },
    async transaction(fn) { return fn(); },
  };
  return { be, edges, log, work };
}
const row = (id: number, status: IndexResult["status"], primary: string | null, secondary: string[] = []): IndexResult =>
  ({ ...emptyResult(id), status, primaryConceptId: primary, secondaryConceptIds: secondary, unbound: !primary, decisionSource: "agreement" });

test("apply dry-run: 엣지·상태·work_log 를 만들지 않는다", async () => {
  const b = backend([row(1, "auto_confirmed", "10", ["11"])], []);
  const s = await runApply(b.be, { write: false });
  assert.equal(s.dryRun, true);
  assert.equal(s.inserted, 1 + 1);
  assert.equal(b.edges.length, 0);
  assert.deepEqual(b.log, []);
  assert.equal(b.work.length, 0);
});

test("apply 쓰기: 기존 활성 엣지를 비활성화한 뒤 새 엣지, unbound 는 비활성화만, work_log 기록", async () => {
  const rows = [row(1, "auto_confirmed", "10", ["11"]), row(2, "reviewed", null), row(3, "human_review", "99"), row(4, "overridden", "20")];
  rows[3].decisionSource = "manual";
  const b = backend(rows, [{ id: 1, indexId: 1, conceptId: "5", isPrimary: true }, { id: 2, indexId: 2, conceptId: "6", isPrimary: true }, { id: 3, indexId: 4, conceptId: "20", isPrimary: true }]);
  const s = await runApply(b.be, { write: true });
  assert.deepEqual([s.targets, s.applied, s.unbound, s.unchanged], [3, 3, 1, 1]);
  const e1 = b.edges.find((e) => e.id === 1)!;
  assert.equal(e1.isActive, false); // 지우지 않고 비활성화(이력 보존)
  const newPrimary = b.edges.find((e) => e.indexId === 1 && e.isPrimary && e.isActive)!;
  assert.equal(e1.supersededBy, newPrimary.id);
  assert.deepEqual(b.edges.filter((e) => e.indexId === 1 && e.isActive).map((e) => e.conceptId).sort(), ["10", "11"]);
  assert.equal(b.edges.filter((e) => e.indexId === 2 && e.isActive).length, 0); // unbound: 비활성화만
  assert.ok(b.log.indexOf("deactivate 1") < b.log.indexOf("insert 1:10:true"));
  assert.equal(b.edges.find((e) => e.id === 3)!.isActive, true); // 변경 없음
  assert.equal(rows[2].status, "human_review"); // 대상 아님
  assert.deepEqual(rows.filter((r) => r.status === "applied").map((r) => r.indexId), [1, 2, 4]);
  assert.equal(b.work[0].count, 3);
  // 활성 주 엣지는 색인당 1개
  assert.equal(b.edges.filter((e) => e.indexId === 1 && e.isActive && e.isPrimary).length, 1);
});

test("리포트·파일럿 채점·p2c-bias 렌더(키·민감값 없음)", () => {
  const p = scorePilot([
    { decisionSource: "agreement", primary: "1", secondary: ["2"], labelPrimary: "1", labelSecondary: ["2", "3"] },
    { decisionSource: "agreement", primary: null, secondary: [], labelPrimary: null, labelSecondary: [] },
    { decisionSource: "jev", primary: "5", secondary: [], labelPrimary: "6", labelSecondary: [] },
  ]);
  assert.deepEqual(p.byPath.agreement, { n: 2, correct: 2 });
  assert.deepEqual(p.byPath.jev, { n: 1, correct: 0 });
  assert.deepEqual(p.secondary, { tp: 1, fp: 0, fn: 1 });
  const md = renderReport({
    job: { id: "j", kind: "pilot", env: "dev", dryRun: false, scope: {}, promptVersions: {}, modelVersions: {}, status: "done", costUsd: 1 },
    statuses: { auto_confirmed: 8, reviewed: 1, human_review: 1 }, reasons: { jev_low_conf: 1 }, unbound: 2, groups: [{ book: "수학독본", domain: "math_internal", total: 10, agreed: 8 }],
    jevChoice: { gemini: 1, claude: 0, confidence: [0.9] }, models: [{ model: "gemini", calls: 10, failed: 1, avgLatencyMs: 100, inputTokens: 1, outputTokens: 1, costUsd: 0.5 }], pilot: p,
  }, "2026-12-05");
  assert.match(md, /일치율 80\.0%, 그중 unbound 2/);
  assert.match(md, /수학독본 \| math_internal \| 10 \| 8 \| 80\.0%/);
  assert.match(md, /Gemini 제안 1 \/ Claude 제안 0/);
  assert.match(md, /일치 경로 주 개념 정확도: 100\.0%/);
  assert.match(renderBias({ total: 100, agree: 76, disagree: 24, reviewed: { gemini: 6, claude: 4, meanConfidence: 0.75 }, lowConf: { gemini: 5, claude: 5, meanConfidence: 0.29 }, overridden: { kept: 10, changed: 1 } }), /Gemini 제안 6 \(60\.0%\)/);
});
