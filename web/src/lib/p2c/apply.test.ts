import { test } from "node:test";
import assert from "node:assert/strict";
import { desiredEdges, problemRow, runApply, type ApplyBackend, type ApplySource, type ApplyState, type KgEdge, type KgProblemRow } from "./apply.ts";
import { parseCli } from "./cli.ts";
import type { ProblemResult } from "./types.ts";

const result = (problemId: number, over: Partial<ProblemResult> = {}): ProblemResult => ({
  problemId, status: "auto_confirmed", geminiConcepts: null, geminiPrimary: null, claudeConcepts: null, claudePrimary: null, primaryAgree: true,
  jevOptionMap: null, jevChoice: null, jevConfidence: null, jevProbabilities: null, decisionSource: "agreement", primaryConceptId: "10",
  secondaryConceptIds: ["11"], finalUnitId: "L4-HCAL1-02", reviewReasons: [], retryCount: 0, candidateSetHash: null, orderSnapshotId: null,
  inputHash: null, lastJobRunId: null, ...over,
});
const source = (id: number, over: Partial<ApplySource> = {}): ApplySource => ({
  id, statement: '<div>함수 `f(x)` 의 극댓값은?<img hwp-img-id="a1"></div>', note: "<div>x=-1 에서 극대.</div>", year: 2025, month: 11, subscriber: "한국교육과정평가원",
  subject: "COMMON", number: 22, points: 4, imgPath: "2025/11", answer: "3", answerHtml: null, ...over,
});

type StoredProblem = KgProblemRow & { id: number; isActive: boolean };
type StoredEdge = KgEdge & { problemId: number; isActive: boolean; supersededBy: number | null };

// 메모리 KG: 실제 테이블의 유니크 제약(문제 legacy id, 활성 주 개념 1개, 활성 쌍 1개)을 지킨다
function memoryKg(results: ProblemResult[], sources: ApplySource[], concepts = ["10", "11", "12", "20"], units = ["L4-HCAL1-02", "L4-HCAL1-03"]) {
  const problems: StoredProblem[] = [];
  const edges: StoredEdge[] = [];
  const unitEdges: { problemId: number; unitId: string; source: string; isActive: boolean }[] = [];
  const logs: { summary: string; count: number }[] = [];
  let next = 1;
  let transactions = 0;
  const addEdge = (problemId: number, conceptId: string, isPrimary: boolean, src: string) => {
    const act = edges.filter((e) => e.problemId === problemId && e.isActive);
    assert.ok(!act.some((e) => e.conceptId === conceptId), "활성 쌍 중복");
    assert.ok(!(isPrimary && act.some((e) => e.isPrimary)), "활성 주 개념 중복");
    const e: StoredEdge = { id: next++, problemId, conceptId, isPrimary, source: src, isActive: true, supersededBy: null };
    edges.push(e);
    return e.id;
  };
  const be: ApplyBackend = {
    async targetIds() { return results.filter((r) => ["auto_confirmed", "reviewed", "overridden"].includes(r.status)).map((r) => r.problemId); },
    async transaction(fn) { transactions++; return fn(); },
    async load(ids): Promise<ApplyState> {
      return {
        results: results.filter((r) => ids.includes(r.problemId) && ["auto_confirmed", "reviewed", "overridden"].includes(r.status)),
        sources: new Map(sources.filter((s) => ids.includes(s.id)).map((s) => [s.id, s])),
        problems: new Map(problems.filter((p) => ids.includes(p.legacyId)).map((p) => [p.legacyId, {
          id: p.id, externalId: p.externalId, isActive: p.isActive,
          conceptEdges: edges.filter((e) => e.problemId === p.id && e.isActive),
          handEdited: false,
          unitEdges: unitEdges.filter((e) => e.problemId === p.id && e.isActive).map((e, i) => ({ id: i, unitId: e.unitId, source: e.source })),
        }])),
        concepts: new Set(concepts), units: new Set(units),
      };
    },
    async saveProblem(row) {
      const cur = problems.find((p) => p.legacyId === row.legacyId);
      if (cur) return Object.assign(cur, row).id;
      problems.push({ ...row, id: next++, isActive: true });
      return problems.at(-1)!.id;
    },
    async replaceConceptEdges(problemId, old, want) {
      for (const e of edges) if (old.some((o) => o.id === e.id)) e.isActive = false;
      const ids = want.map((w) => addEdge(problemId, w.conceptId, w.isPrimary, "p2c"));
      for (const e of edges) if (old.some((o) => o.id === e.id)) e.supersededBy = ids[0];
    },
    async replaceUnitEdge(problemId, _old, unitId) {
      if (unitId == null) return;
      for (const e of unitEdges) if (e.problemId === problemId) e.isActive = false;
      unitEdges.push({ problemId, unitId, source: "p2c", isActive: true });
    },
    async markApplied(ids) { for (const r of results) if (ids.includes(r.problemId)) r.status = "applied"; },
    async workLog(summary, count) { logs.push({ summary, count }); },
  };
  const seed = (legacyId: number, externalId: string, isActive = true) => {
    problems.push({ ...problemRow(source(legacyId)), externalId, sourceBook: "수학독본", id: next++, isActive });
    return problems.at(-1)!;
  };
  return { be, problems, edges, unitEdges, logs, addEdge, seed, tx: () => transactions, active: (pid: number) => edges.filter((e) => e.problemId === pid && e.isActive) };
}

test("problemRow: 원본 문항을 기출(exam) 문제 행으로 바꾼다", () => {
  const p = problemRow(source(8533));
  assert.equal(p.externalId, "QU-8533");
  assert.equal(p.legacyId, 8533);
  assert.equal(p.examTag, "2025 수능 COMMON 22번");
  assert.equal(p.problemNum, 22);
  assert.equal(p.sourceBook, "한국교육과정평가원");
  assert.equal(p.problemMd, "함수 `f(x)` 의 극댓값은?");
  assert.match(p.problemHtml, /<img src="https:[^"]+\/2025\/11\/a1\.jpg"/);
  assert.equal(p.answerMd, "3");
  assert.equal(p.questionFormat, "서술형/단답형");
  assert.equal(problemRow(source(1, { statement: "<div>고르면? ① 1 ② 2 ③ 3</div>" })).questionFormat, "선택형");
});

test("problemRow: 정답이 없으면 비우지 않고 '정답 미등록'으로 남긴다(answer_md CHECK)", () => {
  const p = problemRow(source(1, { answer: " ", answerHtml: null }));
  assert.equal(p.answerMd, "정답 미등록");
  assert.equal(p.answerHtml, "");
  assert.equal(p.meta.answerMissing, true);
});

test("desiredEdges: 주 1 + 보조 최대 2, 중복 제거, JEV 확신도 기록", () => {
  const e = desiredEdges(result(1, { decisionSource: "jev", jevConfidence: 0.83, secondaryConceptIds: ["10", "11", "11", "12", "20"] }));
  assert.deepEqual(e.map((x) => [x.conceptId, x.isPrimary]), [["10", true], ["11", false], ["12", false]]);
  assert.deepEqual([e[0].judgedBy, e[0].confidence], ["p2c:jev", 0.83]);
  assert.equal(desiredEdges(result(1))[0].confidence, null);
  assert.deepEqual(desiredEdges(result(1, { primaryConceptId: null })), []);
});

test("apply dry-run: 요약만 내고 아무것도 쓰지 않는다", async () => {
  const kg = memoryKg([result(1)], [source(1)]);
  const s = await runApply(kg.be, { write: false });
  assert.deepEqual([s.dryRun, s.targets, s.created, s.edgesInserted, s.applied], [true, 1, 1, 2, 0]);
  assert.deepEqual([kg.problems.length, kg.edges.length, kg.unitEdges.length, kg.logs.length], [0, 0, 0, 0]);
});

test("apply 쓰기: 문제·개념·단원을 연결하고 applied 로 바꾼다", async () => {
  const rows = [result(1), result(2, { status: "human_review" }), result(3, { status: "overridden", decisionSource: "manual", primaryConceptId: "20", secondaryConceptIds: [], finalUnitId: null })];
  const kg = memoryKg(rows, [1, 2, 3].map((i) => source(i)));
  const s = await runApply(kg.be, { write: true });
  assert.deepEqual([s.targets, s.created, s.applied, s.edgesInserted], [2, 2, 2, 3]);
  assert.deepEqual(kg.problems.map((p) => p.externalId), ["QU-1", "QU-3"]);
  assert.deepEqual(kg.active(kg.problems[0].id).map((e) => [e.conceptId, e.isPrimary]), [["10", true], ["11", false]]);
  assert.deepEqual(kg.unitEdges.map((e) => e.unitId), ["L4-HCAL1-02"]); // 단원이 없으면 단원 연결만 뺀다
  assert.deepEqual(rows.map((r) => r.status), ["applied", "human_review", "applied"]);
  assert.equal(kg.logs[0].count, 2);
});

test("다시 실행해도, 상태를 되돌린 뒤 실행해도 문제·연결이 늘지 않는다", async () => {
  const rows = [result(1)];
  const kg = memoryKg(rows, [source(1)]);
  await runApply(kg.be, { write: true });
  const again = await runApply(kg.be, { write: true });
  assert.deepEqual([again.targets, again.applied], [0, 0]);
  rows[0].status = "reviewed";
  const back = await runApply(kg.be, { write: true });
  assert.deepEqual([back.created, back.edgesInserted, back.unchanged, back.applied], [0, 0, 1, 1]);
  assert.deepEqual([kg.problems.length, kg.edges.length, kg.unitEdges.length], [1, 2, 1]);
});

test("분류가 바뀌면 p2c 연결만 비활성화하고 새로 만든다(이력 보존)", async () => {
  const rows = [result(1)];
  const kg = memoryKg(rows, [source(1)]);
  await runApply(kg.be, { write: true });
  Object.assign(rows[0], { status: "overridden", decisionSource: "manual", primaryConceptId: "12", secondaryConceptIds: ["10"], finalUnitId: "L4-HCAL1-03" });
  const s = await runApply(kg.be, { write: true });
  assert.deepEqual([s.edgesDeactivated, s.edgesInserted], [2, 2]);
  assert.deepEqual(kg.active(kg.problems[0].id).map((e) => e.conceptId), ["12", "10"]);
  assert.ok(kg.edges.filter((e) => !e.isActive).every((e) => e.supersededBy != null));
  assert.deepEqual(kg.unitEdges.filter((e) => e.isActive).map((e) => e.unitId), ["L4-HCAL1-03"]);
});

test("이미 KG 에 있는 교재 문제는 본문을 덮어쓰지 않고 연결만 더한다", async () => {
  const kg = memoryKg([result(1)], [source(1)]);
  const p = kg.seed(1, "SD-0001");
  const s = await runApply(kg.be, { write: true });
  assert.deepEqual([s.created, s.applied], [0, 1]);
  assert.equal(kg.problems.length, 1);
  assert.deepEqual([p.externalId, p.sourceBook], ["SD-0001", "수학독본"]);
  assert.equal(kg.active(p.id).length, 2);
  assert.equal(kg.unitEdges.length, 0); // 교재 문제에 기출 단원 연결을 붙이지 않는다
});

test("사람·교재가 정한 다른 연결이 있으면 건드리지 않고 충돌로 남긴다", async () => {
  const rows = [result(1), result(2)];
  const kg = memoryKg(rows, [source(1), source(2)]);
  const a = kg.seed(1, "SD-0001"), b = kg.seed(2, "SD-0002");
  kg.addEdge(a.id, "20", true, "problem-transfer");
  kg.addEdge(b.id, "10", true, "seed");
  kg.addEdge(b.id, "11", false, "seed"); // 분류 결과와 같으면 충돌이 아니다
  const s = await runApply(kg.be, { write: true });
  assert.deepEqual(s.skipped, { conflict: [1] });
  assert.deepEqual(rows.map((r) => r.status), ["auto_confirmed", "applied"]);
  assert.deepEqual(kg.active(a.id).map((e) => e.conceptId), ["20"]);
  assert.equal(kg.edges.length, 3);
});

test("원본 없음·주 개념 없음·KG 에 없는 개념·비활성 문제는 건너뛰고 상태를 두고, 나머지는 반영한다", async () => {
  const rows = [result(1), result(2, { primaryConceptId: null }), result(3, { secondaryConceptIds: ["999"] }), result(4), result(5)];
  const kg = memoryKg(rows, [2, 3, 4, 5].map((i) => source(i)));
  kg.seed(4, "QU-4", false);
  const s = await runApply(kg.be, { write: true });
  assert.deepEqual(s.skipped, { no_source: [1], no_concept: [2], unknown_concept: [3], inactive: [4] });
  assert.deepEqual(rows.map((r) => r.status), ["auto_confirmed", "auto_confirmed", "auto_confirmed", "auto_confirmed", "applied"]);
});

test("ids 로 대상을 좁히고 묶음마다 트랜잭션을 나눈다", async () => {
  const rows = [1, 2, 3, 4, 5].map((i) => result(i));
  const kg = memoryKg(rows, rows.map((r) => source(r.problemId)));
  const s = await runApply(kg.be, { write: true, ids: [1, 2, 3, 99], chunk: 2 });
  assert.deepEqual([s.targets, s.applied, kg.tx()], [3, 3, 2]);
  assert.equal(rows[3].status, "auto_confirmed");
});

test("중간 묶음이 실패해도 앞에서 반영한 건수는 작업 이력에 남는다", async () => {
  const rows = [1, 2].map((i) => result(i));
  const kg = memoryKg(rows, rows.map((r) => source(r.problemId)));
  const save = kg.be.saveProblem;
  kg.be.saveProblem = async (r) => { if (r.legacyId === 2) throw new Error("db down"); return save(r); };
  await assert.rejects(runApply(kg.be, { write: true, chunk: 1 }), /db down/);
  assert.equal(kg.logs[0].count, 1);
});

test("CLI: apply 는 기본 dry-run, 운영은 --confirm-prod 가 필요하다", () => {
  const r = parseCli(["apply", "--ids", "1,2"], {});
  assert.ok(r.ok && !r.opts.write && r.opts.env === "dev");
  assert.equal(parseCli(["apply", "--env", "prod", "--write"], {}).ok, false);
});
